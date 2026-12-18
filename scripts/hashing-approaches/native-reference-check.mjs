/** Optional native C++ verification: independent oracles for all six Hashing Arena references. */
import {registerHooks} from 'node:module'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=problems.filter(p=>editorials[p.id].module==='hashing');assert.equal(chosen.length,6)
let seed=53321;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
const counts=xs=>{const m=new Map;for(const x of xs)m.set(x,(m.get(x)??0)+1);return m}
function intCase(a,q){const f=counts(a);return {input:a.length+'\n'+a.join(' ')+'\n'+q.length+'\n'+q.join(' ')+'\n',expected:q.map(x=>f.get(x)??0).join('\n')}}
function charCase(s,q){const f=counts(s);return {input:s+'\n'+q.length+'\n'+q.join(' ')+'\n',expected:q.map(x=>f.get(x)??0).join('\n')}}
function extremaCase(a){const v=[...counts(a)],hi=[...v].sort((x,y)=>y[1]-x[1]||x[0]-y[0])[0],lo=[...v].sort((x,y)=>x[1]-y[1]||x[0]-y[0])[0];return {input:a.length+'\n'+a.join(' ')+'\n',expected:hi.join(' ')+'\n'+lo.join(' ')}}
const printable=Array.from({length:95},(_,i)=>String.fromCharCode(32+i)).join(''),queryChars=printable.slice(1)
const repeat=(n,gen)=>Array.from({length:n},(_,i)=>gen(i))
function extras(id){
 if(id==='hashing-frequency-extrema')return [[-1],[-1,-1,-2,-2],[-1000000000,1000000000,0],[3,3,2,2,1,1,0],...repeat(35,()=>repeat(1+rnd(100),()=>rnd(21)-10)),repeat(100000,i=>(i%17)-8),repeat(100000,i=>i-50000)].map(extremaCase)
 if(id.includes('character')){
  const max=id.endsWith('table')?100000:1000
  return [charCase('', ['a','!','Z']),charCase('   ', ['a','!']),charCase('Aa!aA  ~', ['a','A','!','~','z','a']),charCase(printable,[...queryChars]),...repeat(35,()=>charCase(repeat(rnd(80),()=>printable[rnd(95)]).join(''),repeat(1+rnd(30),()=>queryChars[rnd(94)]))),charCase(repeat(max,i=>printable[i%95]).join(''),repeat(max,i=>queryChars[i%94]))]
 }
 const table=id.endsWith('table'),max=id==='hashing-linear-frequency'?1000:100000;
 const value=()=>table?rnd(13):rnd(31)-15
 const missing=table?[0,12,1,12]:[-1000000000,1000000000,1,-1,1]
 const ans=[intCase([table?0:-1000000000],missing),intCase(table?[0,12,0,12]:[-1000000000,1000000000,-1,-1],missing),...repeat(35,()=>intCase(repeat(1+rnd(100),value),repeat(1+rnd(40),value))),intCase(repeat(max,i=>table?i%13:i-50000),repeat(max,i=>table?i%13:i-50000+max/2))]
 if(id==='hashing-map-frequency')ans.push(intCase(repeat(100000,()=>0),repeat(100000,i=>i+1)))
 return ans
}
const dir=mkdtempSync(join(tmpdir(),'dsaverse-hash-reference-'))
function run(cmd,args,input,timeout=60000){
 return new Promise((resolve,reject)=>{
  const child=spawn(cmd,args,{stdio:['pipe','pipe','pipe']});let out='',err=''
  const timer=setTimeout(()=>{child.kill();reject(Error('Timed out: '+cmd))},timeout)
  child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8')
  child.stdout.on('data',c=>{out+=c;if(out.length>4*1024*1024){child.kill();reject(Error('Output limit exceeded: '+cmd))}})
  child.stderr.on('data',c=>{err+=c;if(err.length>4*1024*1024){child.kill();reject(Error('Diagnostic limit exceeded: '+cmd))}})
  child.on('error',e=>{clearTimeout(timer);reject(e)})
  child.on('close',code=>{clearTimeout(timer);if(code===0)resolve(out);else reject(Error(cmd+' returned '+code+'\n'+err))})
  child.stdin.on('error',()=>{});child.stdin.end(input??'')
 })
}
try{
 let cases=0,additional=0
 for(const p of chosen){const src=join(dir,p.id+'.cpp'),bin=join(dir,p.id+(process.platform==='win32'?'.exe':''));writeFileSync(src,formatSolution(editorials[p.id].solution));await run(process.env.CXX||'g++',['-std=c++20','-Wall','-Wextra','-Werror','-pedantic-errors','-O2',src,'-o',bin]);const seen=new Set
  for(const s of [...p.samples,...extras(p.id)]){if(seen.has(s.input))continue;seen.add(s.input);const actual=await run(bin,[],s.input,10000);assert.ok(matchesProblemOutput(actual,s.expected,p.id),p.id+' input '+s.input.slice(0,100));cases++;if(!p.samples.includes(s))additional++}
  console.log('PASS '+p.id+' ('+seen.size+' cases)')
 }
 console.log('Compiled '+chosen.length+' formatted solutions; '+cases+' cases passed ('+additional+' additional).')
}finally{rmSync(dir,{recursive:true,force:true})}
