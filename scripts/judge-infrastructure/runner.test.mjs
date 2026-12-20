import test from 'node:test'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {mkdtemp,writeFile,rm,readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {loadPilot,manifest} from '../../apps/judge/suites.mjs'
import {makeExecutor,containerArgs,grade} from '../../apps/judge/executor.mjs'
import {runnerConfig,transport,runRunner} from '../../apps/judge/runner.mjs'
import {releases} from '../../apps/api/src/judge/releases.ts'
import {hostInfo,sandboxInspect} from '../judge-live/docker-fixture.mjs'
const dir=fileURLToPath(new URL('../../apps/judge/fixtures/',import.meta.url)),suite=await loadPilot(dir),image='sha256:'+'a'.repeat(64),name='dsa-judge-12345678-1234-1234-1234-123456789012'
const job={...manifest(suite),language:'cpp20',source:'trusted test fixture'}
const ok=(output='')=>({status:'ok',output:Buffer.from(output),timeMs:3})
test('release metadata matches exact suite bytes and every expected answer',async()=>{
 assert.deepEqual(manifest(suite),releases[0])
 const temp=await mkdtemp(join(tmpdir(),'judge-suite-'))
 try{
  const raw=await readFile(join(dir,'array-sum.v1.json'),'utf8')
  await writeFile(join(temp,'array-sum.v1.json'),raw.replaceAll('\n','\r\n'))
  assert.equal((await loadPilot(temp)).digest,suite.digest)
  await writeFile(join(temp,'array-sum.v1.json'),raw.replace('"-1000000"','"0"'))
  await assert.rejects(loadPilot(temp))
 }finally{await rm(temp,{recursive:true,force:true})}
})
test('grade checks actual output, no expected or input exposed in result, classification',async()=>{
 const correct={compile:async()=>ok('binary'),run:async(_binary,input)=>ok(String(input.trim().split(/\s+/).slice(1).map(Number).reduce((a,b)=>a+b,0))+'\n')}
 assert.deepEqual(await grade(correct,job,suite),{verdict:'accepted',passedCases:7,totalCases:7,timeMs:21})
 assert.equal((await grade({...correct,run:async()=>ok('wrong')},job,suite)).verdict,'wrong-answer')
 for(const status of ['compile-error','time-limit','memory-limit','output-limit','judge-error'])assert.equal((await grade({...correct,compile:async()=>({status,timeMs:1})},job,suite)).verdict,status)
 for(const status of ['runtime-error','time-limit','memory-limit','output-limit','judge-error'])assert.equal((await grade({...correct,run:async()=>({status,timeMs:1})},job,suite)).verdict,status)
 assert.equal((await grade(correct,{...job,digest:'wrong'},suite)).verdict,'judge-error')
 assert.equal((await grade({...correct,run:async()=>{throw Error('engine')}},job,suite)).verdict,'judge-error')
})
test('sandbox argv enforces runtime, limits, no mounts/network/capabilities and pinned image',()=>{
 for(const phase of ['compile','run']){
  const a=containerArgs(name,image,phase)
  for(const [key,value] of [['--runtime','runsc'],['--network','none'],['--user','65532:65532'],['--cap-drop','ALL'],['--security-opt','no-new-privileges'],['--pids-limit','64'],['--log-driver','none']])assert.equal(a[a.indexOf(key)+1],value)
  assert.ok(a.includes('--read-only'));assert.ok(a.includes('--pull=never'));assert.ok(!a.includes('--privileged'));assert.ok(!a.includes('-v'));assert.equal(a.at(-1),image)
  assert.equal(a[a.indexOf('--memory')+1],a[a.indexOf('--memory-swap')+1])
 }
 assert.throws(()=>containerArgs(name,'latest','run'))
 assert.throws(()=>makeExecutor({docker:'docker',image}))
})
const success=(s='')=>({code:0,reason:null,stdout:Buffer.from(s),stderr:Buffer.alloc(0),timeMs:2})
function mock({runtime='runsc',start=success('binary'),state={Status:'exited',ExitCode:0,OOMKilled:false,Error:''},removeFails=false,missingRuntime=false}={}){
 const calls=[]
 let kind='compile'
 const command=async(_docker,args,input)=>{
  calls.push({args,input})
  switch(args[0]){
  case 'info':return success(JSON.stringify(missingRuntime?{...hostInfo,Runtimes:{}}:hostInfo))
  case 'image':return success(image)
  case 'create':kind=args.includes('/usr/local/bin/dsa-run')?'run':'compile';return success('id')
  case 'inspect':{if(args[2].includes('.State'))return success(JSON.stringify(state));const inspected=sandboxInspect(image,kind);inspected.HostConfig.Runtime=runtime;return success(JSON.stringify(inspected))}
  case 'start':return start
  case 'rm':return removeFails?{...success(),code:1}:success()
  case 'ps':return success(removeFails?'leftover':'')
  default:throw Error('unexpected')
  }
 }
 return {calls,executor:makeExecutor({image,command})}
}
test('executor removes sandbox on exit, timeout, output cap, OOM and wrong runtime without execution',async()=>{
 for(const [config,expected] of [[{},'ok'],[{start:{...success(),reason:'time-limit'}},'time-limit'],[{start:{...success(),reason:'output-limit'}},'output-limit'],[{state:{Status:'exited',ExitCode:137,OOMKilled:true}},'memory-limit'],[{state:{Status:'exited',ExitCode:1,OOMKilled:false}},'compile-error'],[{runtime:'runc'},'judge-error']]){
  const m=mock(config)
  assert.equal((await m.executor.compile('int main(){}')).status,expected)
  assert.ok(m.calls.some(c=>c.args[0]==='rm'))
  if(config.runtime)assert.ok(!m.calls.some(c=>c.args[0]==='start'))
 }
 const m=mock({removeFails:true})
 await assert.rejects(m.executor.compile('code'));assert.equal(m.executor.healthy(),false)
 await assert.rejects(mock({missingRuntime:true}).executor.preflight())
})
test('executor sends only binary and case input, not expected output; unsafe configuration rejected',async()=>{
 const m=mock()
 await m.executor.run(Buffer.from('abc'),'test input')
 const input=m.calls.find(c=>c.args[0]==='start').input
 assert.equal(input.readUInt32BE(0),3);assert.equal(input.subarray(4).toString(),'abctest input')
 const env={DSAVERSE_JUDGE_URL:'https://judge.example',JUDGE_RUNNER_TOKEN:'a'.repeat(43),JUDGE_RUNNER_ID:'runner',JUDGE_PILOT_ACK:'development-only',JUDGE_IMAGE_ID:image}
 assert.throws(()=>runnerConfig({...env,DSAVERSE_JUDGE_URL:'http://judge.example'}))
 assert.throws(()=>runnerConfig({...env,JUDGE_PILOT_ACK:'no'}))
 assert.throws(()=>runnerConfig({...env,JUDGE_RUNNER_TOKEN:'short'}))
 const cfg=runnerConfig(env)
 let called=false
 const send=transport(cfg,async(url,init)=>{called=true;assert.equal(url,'https://judge.example/api/judge/runner/claim');assert.equal(init.redirect,'error');assert.equal(init.headers.Authorization,'Bearer '+env.JUDGE_RUNNER_TOKEN);return new Response(JSON.stringify({job:null}))})
 assert.deepEqual(await send('claim',{runnerId:'runner'}),{job:null});assert.ok(called)
})
test('runner announces suite only after sandbox preflight and sends bounded verdict',async()=>{
 let stopped=false,preflight=false
 const cfg={runnerId:'runner',directory:dir}
 const executor={healthy:()=>true,preflight:async()=>{preflight=true},compile:async()=>ok('binary'),run:async(_bin,input)=>ok(String(input.trim().split(/\s+/).slice(1).map(Number).reduce((a,b)=>a+b,0)))}
 const sent=[]
 await runRunner(cfg,{executor,stop:()=>stopped,send:async(path,payload)=>{
  assert.ok(preflight);sent.push(path)
  if(path==='heartbeat'){assert.deepEqual(payload.suites,releases);return {ok:true}}
  if(path==='claim')return {job:{...job,submissionId:'s',leaseId:'l',leaseUntil:Date.now()+300000}}
  assert.equal(path,'finish');assert.equal(payload.verdict,'accepted');assert.equal(payload.passedCases,7);assert.equal('source' in payload,false);stopped=true;return {ok:true}
 }})
 assert.deepEqual(sent,['heartbeat','claim','finish'])
})
