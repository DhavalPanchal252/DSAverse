/** Optional native C++ smoke test: all 42 Arrays reference implementations, independent of original-source review. */
import { registerHooks } from 'node:module'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn } from 'node:child_process'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=new Map(problems.filter(p=>editorials[p.id].module==='arrays').map(p=>[p.id,p]))
const large=100000
const zeros=Array(large).fill(0).join(' ')
const descending=Array.from({length:large},(_,i)=>large-i).join(' ')
const negatives=Array(large).fill(-1).join(' ')
const increasing=Array.from({length:large-1},(_,i)=>i+1).join(' ')
const extra={
 'linear-search':[{input:'2\n1 2\n2\n',expected:'YES'}],
 'second-extrema':[{input:'4\n1 1 2 3\n',expected:'2 2'},{input:'3\n7 7 7\n',expected:'NONE'}],
 'move-zeroes':[{input:'3\n1 2 3\n',expected:'1 2 3'}],
 'arrays-rotate-left-d':[{input:'5\n1 2 3 4 5\n2\n',expected:'3 4 5 1 2'}],
 'arrays-consecutive-ones':[{input:'3\n0 0 0\n',expected:'0'}],
 'arrays-longest-subarray-sum':[{input:'2\n3 -2\n1\n',expected:'2'},{input:'3\n1000000000 1000000000 1000000000\n3000000000\n',expected:'3'}],
 'arrays-majority-half':[{input:'3\n1 2 3\n',expected:'NONE'},{input:'4\n1 1 2 2\n',expected:'NONE'}],
 'arrays-majority-third':[{input:'5\n3 3 2 2 1\n',expected:'2 3'}],
 'arrays-matrix-zeroes':[{input:'1 2\n-1 2\n',expected:'-1 2'}],
 'arrays-rotate-matrix':[{input:'2\n1 2\n3 4\n',expected:'3 1\n4 2'}],
 'arrays-longest-consecutive':[{input:'0\n',expected:'0'}],
 'arrays-three-sum':[{input:'3\n-1 0 1\n',expected:'-1 0 1'},{input:'3\n1000000000 1000000000 1000000000\n',expected:'NONE'}],
 'arrays-four-sum':[{input:'4\n1000000000 1000000000 1000000000 1000000000\n4000000000\n',expected:'1000000000 1000000000 1000000000 1000000000'}],
 'arrays-max-product-subarray':[{input:'10\n10 10 10 10 10 10 10 10 10 10\n',expected:'10000000000'}],
 'arrays-count-subarrays-sum':[{input:large+'\n'+zeros+'\n0\n',expected:'5000050000'}],
 'arrays-count-xor-k':[{input:large+'\n'+zeros+'\n0\n',expected:'5000050000'}],
 'arrays-count-inversions':[{input:large+'\n'+descending+'\n',expected:'4999950000'}],
 'arrays-reverse-pairs':[{input:large+'\n'+negatives+'\n',expected:'4999950000'}],
 'arrays-missing-number':[{input:large+'\n'+increasing+'\n',expected:'100000'}],
 'arrays-repeating-missing':[{input:large+'\n'+increasing+' 99999\n',expected:'99999 100000'}],
 'arrays-merge-sorted-buffer':[{input:'2 2\n1 3\n2 4\n',expected:'1 2 3 4'}],
}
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
try{
 await Promise.all(Array.from({length:4},async()=>{
   for(;;){
    const p=tasks.shift();if(!p)return
    const source=join(scratch,p.id+'.cpp'),bin=join(scratch,p.id+(process.platform==='win32'?'.exe':''))
    writeFileSync(source,formatSolution(editorials[p.id].solution))
    await run(process.env.CXX||'g++',['-std=c++20','-O0',source,'-o',bin],null,60000)
    compiled++
    for(const sample of [...p.samples,...(extra[p.id]??[])]){
      const actual=await run(bin,[],sample.input,5000)
      if(!matchesProblemOutput(actual,sample.expected,p.id))throw Error(p.id+' output mismatch: '+JSON.stringify(actual)+' vs '+JSON.stringify(sample.expected))
      cases++;if(!p.samples.includes(sample))edgeCases++
    }
    console.log('PASS '+p.id+' ('+editorials[p.id].module+')')
   }
 }))
 console.log('Compiled '+compiled+' formatted solutions; '+cases+' total cases passed, including '+edgeCases+' additional edge cases.')
}finally{rmSync(scratch,{recursive:true,force:true})}
