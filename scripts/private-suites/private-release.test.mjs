import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,writeFile,rm,chmod,symlink} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {problems,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
import {privateIds,initialPrivateIds,expandedPrivateIds,registryKey,validatePrivateRegistry,parsePrivateRegistry,sameRegistry} from '../../apps/api/src/judge/registry.ts'
import {checkerFor,checkOutput,expectedFor,generateCases,canonicalInput} from '../../apps/judge/contracts.mjs'
import {buildPrivateRelease,loadPrivateRelease,validateSuite,suiteFile} from '../../apps/judge/private-release.mjs'
import {grade} from '../../apps/judge/executor.mjs'
import {runRunner,runnerConfig} from '../../apps/judge/runner.mjs'
const byId=new Map(problems.map(p=>[p.id,p]))
const digest=s=>createHash('sha256').update(s).digest('hex')
const fake=(output='')=>({status:'ok',output:Buffer.from(output),timeMs:1})
async function temporary(fn){const root=await mkdtemp(join(tmpdir(),'dsa-private-test-'));try{return await fn(root)}finally{await rm(root,{recursive:true,force:true})}}
test('all 106 supported problem IDs are stable and all reference outputs match the public Arena samples',()=>{
 assert.equal(privateIds.length,106);assert.equal(new Set(privateIds).size,106);assert.equal(initialPrivateIds.length,36);assert.equal(expandedPrivateIds.length,70)
 let samples=0
 for(const id of privateIds){const p=byId.get(id);assert.ok(p,id);for(const s of p.samples){samples++;assert.ok(matchesProblemOutput(expectedFor(id,s.input),s.expected,id),id);assert.ok(checkOutput(id,expectedFor(id,s.input),s.expected),id)}}
 assert.ok(samples>=318)
})
test('complete local generation covers enrolled contracts, validates every case and never overwrites a release',async()=>temporary(async root=>{
 const dir=join(root,'release'),report=await buildPrivateRelease(dir,problems)
 assert.equal(report.problemCount,106);assert.ok(report.totalCases>=1200&&report.totalCases<=1272)
 const {registry,suites}=await loadPrivateRelease(dir)
 assert.equal(suites.length,106);assert.equal(registry.length,106)
 assert.equal(suites.reduce((x,s)=>x+s.cases.length,0),report.totalCases)
 for(const s of suites){
  assert.equal(s.checker,checkerFor(s.problemId));assert.equal(new Set(s.cases.map(c=>canonicalInput(c.input,s.problemId))).size,s.cases.length)
  for(const c of s.cases)assert.equal(c.expected,expectedFor(s.problemId,c.input))
 }
 const original=await readFile(join(dir,'registry.json'),'utf8')
 await assert.rejects(buildPrivateRelease(dir,problems))
 assert.equal(await readFile(join(dir,'registry.json'),'utf8'),original)
 const second=join(root,'second');await buildPrivateRelease(second,problems,['array-sum','binary-search'])
 const other=await loadPrivateRelease(second)
 assert.notEqual(await registryKey(other.registry),await registryKey(registry))
 const firstArray=suites.find(s=>s.problemId==='array-sum')
 const secondArray=other.suites.find(s=>s.problemId==='array-sum')
 assert.notDeepEqual(new Set(firstArray.cases.map(c=>canonicalInput(c.input))),new Set(secondArray.cases.map(c=>canonicalInput(c.input))))
 assert.ok(firstArray.cases.some(c=>c.input.trim().split(/\s+/)[0]==='1000'))
 assert.ok(suites.find(s=>s.problemId==='recursion-factorial').cases.some(c=>c.expected==='2432902008176640000'))
}))
test('digest pinning, corrupted expected answers, out-of-domain inputs, duplicate cases and wrong checker all fail closed',async()=>temporary(async root=>{
 const dir=join(root,'r');await buildPrivateRelease(dir,problems,['array-sum'])
 const {registry}=await loadPrivateRelease(dir),r=registry[0],path=join(dir,suiteFile(r)),raw=await readFile(path,'utf8'),value=JSON.parse(raw)
 assert.equal(validateSuite(raw.replaceAll('\n','\r\n'),r).digest,r.digest)
 assert.throws(()=>validateSuite(raw+' ',r))
 const changed=x=>{const b=JSON.stringify(x);return ()=>validateSuite(b,{...r,digest:digest(b)})}
 for(const mutate of [
  s=>s.cases[0].expected='wrong',
  s=>s.cases[0].input='0\n',
  s=>s.cases[0].input='2\n1000001 0\n',
  s=>s.cases[1]={...s.cases[0]},
  s=>s.checker='pattern',
  s=>s.problemId='binary-search',
  s=>s.cases[0].hidden='secret',
  s=>s.version='pilot-v1'
 ]){const clone=structuredClone(value);mutate(clone);assert.throws(changed(clone))}
 await writeFile(path,raw+' ')
 await assert.rejects(loadPrivateRelease(dir))
}))
test('strict registry schema and deterministic canonical key, metadata contains no input/output',async()=>temporary(async root=>{
 const dir=join(root,'r');await buildPrivateRelease(dir,problems,['array-sum','binary-search'])
 const {registry}=await loadPrivateRelease(dir)
 assert.equal(await registryKey(registry),await registryKey([...registry].reverse()))
 assert.equal(sameRegistry([...registry].reverse(),registry),true)
 assert.equal(sameRegistry([registry[0],registry[0]],registry),false)
 const base=registry[0]
 for(const invalid of [[],[base,base],[{...base,totalCases:3}],[{...base,totalCases:13}],[{...base,problemId:'../array-sum'}],[{...base,version:'pilot-v1'}],[{...base,digest:'a'}],[{...base,input:'test'}]])assert.equal(validatePrivateRegistry(invalid),null)
 assert.equal(parsePrivateRegistry('{bad'),null)
 assert.equal(parsePrivateRegistry('x'.repeat(24001)),null)
 const text=await readFile(join(dir,'registry.json'),'utf8')
 assert.equal(text.includes('expected'),false);assert.equal(text.includes('input'),false)
 await assert.rejects(loadPrivateRelease(dir,[{...base,digest:'b'.repeat(64)}]))
}))
test('private path and permissions protect against accidental repository inclusion, unexpected files and symlinks',async()=>temporary(async root=>{
 const inside=resolve('apps/judge/never-create-private-release')
 await assert.rejects(buildPrivateRelease(inside,problems,['array-sum']))
 await assert.rejects(buildPrivateRelease('relative-path',problems,['array-sum']))
 const dir=join(root,'r');await buildPrivateRelease(dir,problems,['array-sum'])
 const {registry}=await loadPrivateRelease(dir),p=join(dir,suiteFile(registry[0]))
 await writeFile(join(dir,'unexpected.json'),'{}',{mode:0o600})
 await assert.rejects(loadPrivateRelease(dir));await rm(join(dir,'unexpected.json'))
 if(process.platform!=='win32'){
  await chmod(p,0o644);await assert.rejects(loadPrivateRelease(dir));await chmod(p,0o600)
  const actual=join(root,'suite-copy'),data=await readFile(p);await writeFile(actual,data,{mode:0o600});await rm(p);await symlink(actual,p)
  await assert.rejects(loadPrivateRelease(dir))
 }
}))
test('generation rejects disagreed samples and unknown IDs without writing a release',async()=>temporary(async root=>{
 const corrupt=problems.map(p=>p.id==='array-sum'?{...p,samples:[{input:'1\n2\n',expected:'999'}]}:p)
 const dir=join(root,'bad');await assert.rejects(buildPrivateRelease(dir,corrupt,['array-sum']))
 await assert.rejects(loadPrivateRelease(dir))
 await assert.rejects(buildPrivateRelease(dir,problems,['unknown']))
}))
test('checker parity with Arena whitespace, case sensitivity and significant pattern indentation',()=>{
 for(const [id,a,b] of [['array-sum',' 12\r\n','12'],['two-sum','yes','YES'],['bubble-sort','2\n 3 4','2 3 4'],['bubble-sort','2 3 4 5','2 3 4'],['cpp-basics-15','  *  \r\n ***\r\n*****\r\n','  *\n ***\n*****'],['cpp-basics-15','*\n ***\n*****','  *\n ***\n*****'],['cpp-basics-09','*  *\n* *','* *\n* *']])assert.equal(checkOutput(id,a,b),matchesProblemOutput(a,b,id))
 assert.equal(checkOutput('array-sum','1\0','1'),false)
 assert.equal(checkOutput('array-sum','1\ufffd','1'),false)
})
test('boundary oracles: signed limits, distinct two-sum, all-negative subarray, factorial/fibonacci precision',()=>{
 const table=[['maths-count-digits','-2147483648','10'],['maths-reverse-number','-2147483648','0'],['maths-reverse-number','-1463847412','-2147483641'],['maths-palindrome','-121','NO'],['maths-gcd','0 0','0'],['maths-prime','2147483647','YES'],['maths-armstrong','0','YES'],['maths-divisors','49','1 7 49'],['maths-sieve','1000000','78498'],['maths-prime-factorization','1000000000','2 5'],['two-sum','1 5 10','NO'],['two-sum','2 5 5 10','YES'],['max-subarray','4 -4 -2 -9 -3','-2'],['second-extrema','2 -5 2','2 -5'],['recursion-factorial','20','2432902008176640000'],['recursion-fibonacci','90','2880067194370816120']]
 for(const [id,input,out] of table)assert.equal(expectedFor(id,input),out,id)
 for(const [id,input] of [['binary-search','3 1 1 2 2'],['remove-duplicates','3 2 1 3'],['recursion-factorial','21'],['stl-popcount','1 -1'],['maths-sieve','1000001'],['cpp-basics-15','11']])assert.throws(()=>expectedFor(id,input))
})
test('independent exhaustive reference checks for tiny arrays and binary search',()=>{
 const brute=(a,t)=>{for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(a[i]+a[j]===t)return 'YES';return 'NO'}
 const sub=a=>{let best=-Infinity;for(let i=0;i<a.length;i++){let sum=0;for(let j=i;j<a.length;j++){sum+=a[j];best=Math.max(best,sum)}}return String(best)}
 const visit=a=>{if(a.length){
  const input=a.length+' '+a.join(' ')
  for(let t=-5;t<=5;t++)assert.equal(expectedFor('two-sum',input+' '+t),brute(a,t))
  assert.equal(expectedFor('max-subarray',input),sub(a))
 }if(a.length<4)for(let x=-2;x<=2;x++)visit([...a,x])}
 visit([])
 for(let n=1;n<=20;n++){const a=Array.from({length:n},(_,i)=>i*2-10);for(let target=-12;target<40;target++){const pos=(target+10)/2;const want=Number.isInteger(pos)&&pos>=0&&pos<n?pos:-1;assert.equal(expectedFor('binary-search',n+' '+a.join(' ')+' '+target),String(want))}}
})
test('generated cases reject common incorrect algorithms across representative problems',()=>{
 const mutants={
  'array-sum':input=>String(Number(input.trim().split(/\s+/)[1])),
  'binary-search':input=>String(Number(input.trim().split(/\s+/).at(-1))),
  'two-sum':input=>{const [n,...a]=input.trim().split(/\s+/).map(Number),t=a.pop();return a.some(x=>a.includes(t-x))?'YES':'NO'},
  'max-subarray':input=>String(Math.max(0,Number(expectedFor('max-subarray',input)))),
  'second-extrema':input=>{const a=input.trim().split(/\s+/).slice(1).map(Number).sort((x,y)=>x-y);return a.length<2?'NONE':a[1]+' '+a.at(-2)},
  'cpp-basics-15':input=>expectedFor('cpp-basics-15',input).replace(/^ +/gm,''),
  'maths-sieve':input=>expectedFor('maths-sieve',String(Math.min(1000000,Number(input)+1))),
  'recursion-factorial':input=>String(Number(expectedFor('recursion-factorial',input))|0)
 }
 for(const [id,mutant] of Object.entries(mutants)){const cases=generateCases(id,byId.get(id).samples);assert.ok(cases.some(c=>!checkOutput(id,mutant(c.input),c.expected)),id)}
})
test('private grade dispatches contract checker, refuses mismatched release and short lease; never includes input/expected',async()=>temporary(async root=>{
 const dir=join(root,'r');await buildPrivateRelease(dir,problems,['cpp-basics-15','binary-search'])
 const loaded=await loadPrivateRelease(dir)
 for(const suite of loaded.suites){
  const job={...loaded.registry.find(r=>r.problemId===suite.problemId),language:'cpp20',source:'test fixture',leaseUntil:Date.now()+300000}
  const executor={compile:async()=>fake('binary'),run:async(_,input)=>fake(expectedFor(suite.problemId,input)+'\n')}
  assert.equal((await grade(executor,job,suite)).verdict,'accepted')
  assert.equal((await grade({...executor,run:async()=>fake('wrong')},job,suite)).verdict,'wrong-answer')
  assert.equal((await grade(executor,{...job,digest:'bad'},suite)).verdict,'judge-error')
  assert.equal((await grade(executor,{...job,leaseUntil:Date.now()+5000},suite)).verdict,'judge-error')
  const r=await grade(executor,job,suite);assert.deepEqual(Object.keys(r).sort(),['passedCases','timeMs','totalCases','verdict'])
 }
}))
test('runner preflight validates private corpus/key before heartbeat and selects exact suite for each job',async()=>temporary(async root=>{
 const directory=join(root,'r');await buildPrivateRelease(directory,problems,['array-sum','binary-search'])
 const {registry}=await loadPrivateRelease(directory),key=await registryKey(registry)
 let preflight=0,stopped=false,claimed=0,finish=0
 const cfg={mode:'private-preview',key,directory,runnerId:'test'}
 const executor={healthy:()=>true,preflight:async()=>{preflight++},compile:async()=>fake('binary'),run:async(_,input)=>fake(expectedFor(registry[claimed-1].problemId,input))}
 await assert.rejects(runRunner({...cfg,key:'0'.repeat(64)},{executor,send:async()=>{throw Error('must not contact API')}}))
 assert.equal(preflight,0)
 await runRunner(cfg,{executor,stop:()=>stopped,send:async(path,payload)=>{
  assert.equal(preflight,1)
  if(path==='heartbeat'){assert.deepEqual(payload.suites,registry);return {ok:true}}
  if(path==='claim'){const r=registry[claimed++];return {job:{...r,language:'cpp20',source:'fixture',submissionId:'s'+claimed,leaseId:'l'+claimed,leaseUntil:Date.now()+300000}}}
  assert.equal(path,'finish');assert.equal(payload.verdict,'accepted');assert.equal('expected' in payload,false);finish++;if(finish===2)stopped=true;return {ok:true}
 }})
 assert.equal(finish,2)
 const env={DSAVERSE_JUDGE_URL:'https://judge.example',JUDGE_RUNNER_TOKEN:'a'.repeat(43),JUDGE_RUNNER_ID:'runner',JUDGE_MODE:'private-preview',JUDGE_PRIVATE_ACK:'development-only',JUDGE_PRIVATE_REGISTRY_KEY:key,JUDGE_SUITE_DIR:directory}
 assert.equal(runnerConfig(env).mode,'private-preview')
 assert.throws(()=>runnerConfig({...env,JUDGE_PRIVATE_ACK:'yes'}))
 assert.throws(()=>runnerConfig({...env,JUDGE_MODE:'pilot',JUDGE_PILOT_ACK:'development-only'}))
}))
