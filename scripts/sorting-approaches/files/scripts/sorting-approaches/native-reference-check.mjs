/** Optional native C++ smoke test: all 8 Sorting reference implementations, independent of original-source review. */
import { registerHooks } from 'node:module'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn } from 'node:child_process'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=new Map(problems.filter(p=>editorials[p.id].module==='sorting').map(p=>[p.id,p]))
import assert from 'node:assert/strict'
assert.equal(chosen.size,8)
const extra={}
function add(key,input,expected){
 const id=key
 const p=chosen.get(id)
 assert.ok(p,id)
 const entries=extra[id]??(extra[id]=[])
 const prev=[...p.samples,...entries].find(s=>s.input.trim()===input.trim())
 if(prev)assert.equal(prev.expected,String(expected),id)
 else entries.push({input,expected:String(expected)})
}
let seed=0x53319
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
for(const id of chosen.keys()){
 const test=a=>add(id,a.length+'\n'+a.join(' ')+'\n',[...a].sort((a,b)=>a-b).join(' '))
 for(let n=1;n<=4;n++)for(let k=0;k<3**n;k++)test(Array.from({length:n},(_,i)=>Math.floor(k/3**i)%3-1))
 for(let k=0;k<20;k++)test(Array.from({length:1+rnd(100)},()=>rnd(2000001)-1000000))
 const n=id==='sorting-merge'?100000:id==='sorting-quick'?10000:id.startsWith('sorting-recursive-')?500:1000
 const a=Array.from({length:n},(_,i)=>i-Math.floor(n/2))
 test(a);test([...a].reverse());test(Array(n).fill(7));test(Array.from({length:n},()=>rnd(13)-6))
 test(id==='bubble-sort'||id==='selection-sort'||id==='insertion-sort'?[1000000,-1000000,0,1000000]:[1000000000,-1000000000,0,1000000000])
}
for(const id of chosen.keys())assert.ok(extra[id]?.length,'No additional case for '+id)

const scratch=mkdtempSync(join(tmpdir(),'dsaverse-format-'))
function run(command,args,input,timeout){
 return new Promise((resolve,reject)=>{
  const child=spawn(command,args,{stdio:['pipe','pipe','pipe']})
  let stdout='',stderr=''
  const timer=setTimeout(()=>{child.kill();reject(Error('Timed out: '+command))},timeout)
  child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8')
  child.stdout.on('data',c=>{stdout+=c})
  child.stderr.on('data',c=>{stderr+=c})
  child.on('error',e=>{clearTimeout(timer);reject(e)})
  child.on('close',code=>{clearTimeout(timer);if(code===0)resolve(stdout);else reject(Error(command+' returned '+code+'\n'+stderr))})
  child.stdin.on('error',()=>{});child.stdin.end(input??'')
 })
}
let cases=0,compiled=0,edgeCases=0
const tasks=[...chosen.values()]
const failures=[]
try{
 await Promise.all(Array.from({length:4},async()=>{
   for(;;){
    const p=tasks.shift();if(!p)return
    try{
    const source=join(scratch,p.id+'.cpp'),bin=join(scratch,p.id+(process.platform==='win32'?'.exe':''))
    writeFileSync(source,formatSolution(editorials[p.id].solution))
    await run(process.env.CXX||'g++',['-std=c++20','-Wall','-Wextra','-Werror','-pedantic-errors','-O2',source,'-o',bin],null,60000)
    compiled++
    for(const sample of [...p.samples,...(extra[p.id]??[])]){
      const actual=await run(bin,[],sample.input,5000)
      if(!matchesProblemOutput(actual,sample.expected,p.id))throw Error(p.id+' output mismatch for '+JSON.stringify(sample.input.slice(0,100))+': '+JSON.stringify(actual.slice(0,100))+' vs '+JSON.stringify(sample.expected.slice(0,100)))
      cases++;if(!p.samples.includes(sample))edgeCases++
    }
    console.log('PASS '+p.id+' ('+editorials[p.id].module+')')
    }catch(error){failures.push(error);console.error(p.id,error.message)}
   }
 }))
 if(failures.length)throw new AggregateError(failures,"Sorting reference checks failed")
 console.log('Compiled '+compiled+' formatted solutions; '+cases+' total cases passed, including '+edgeCases+' additional edge cases.')
}finally{rmSync(scratch,{recursive:true,force:true})}
