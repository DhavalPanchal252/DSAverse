/** Optional native C++ smoke test: all 32 Binary Search reference implementations, independent of original-source review. */
import { registerHooks } from 'node:module'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn } from 'node:child_process'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=new Map(problems.filter(p=>editorials[p.id].module==='binary-search').map(p=>[p.id,p]))
const large=100000
const piles=Array(large).fill(1000000000).join(' ')
const extra={
 'bs-rotated-duplicates':[{input:'3\n2 2 2\n1\n',expected:'NO'}],
 'bs-rotated-min':[{input:'6\n2 0 2 2 2 2\n',expected:'0'}],
 'bs-rotation-count':[{input:'5\n4 5 1 2 3\n',expected:'2'}],
 'bs-single-sorted':[{input:'9\n1 1 2 2 3 3 4 5 5\n',expected:'4'},{input:'1\n-5\n',expected:'-5'}],
 'bs-peak':[{input:'1\n-9\n',expected:'0'},{input:'3\n1 2 3\n',expected:'2'}],
 'bs-integer-sqrt':[{input:'0\n',expected:'0'},{input:'1000000000000000000\n',expected:'1000000000'},{input:'999999999999999999\n',expected:'999999999'}],
 'bs-nth-root':[{input:'27 3\n',expected:'3'},{input:'0 60\n',expected:'0'},{input:'1000000000000000000 2\n',expected:'1000000000'},{input:'999999999999999999 2\n',expected:'-1'}],
 'bs-koko':[{input:'4\n3 6 7 11\n2\n',expected:'-1'},{input:'2\n1000000000 1000000000\n100000000000000\n',expected:'1'}],
 'bs-smallest-divisor':[{input:large+' '+large+'\n'+piles+'\n',expected:'1000000000'}],
 'bs-ship-capacity':[{input:large+' 1\n'+piles+'\n',expected:'100000000000000'}],
 'bs-book-allocation':[{input:large+' 1\n'+piles+'\n',expected:'100000000000000'},{input:'4 3\n1 1 1 1\n',expected:'2'}],
 'bs-split-largest-sum':[{input:large+' 1\n'+piles+'\n',expected:'100000000000000'},{input:'4 3\n1 1 1 1\n',expected:'2'}],
 'bs-painters-partition':[{input:large+' 1\n'+piles+'\n',expected:'100000000000000'},{input:'4 3\n1 1 1 1\n',expected:'2'}],
 'bs-aggressive-cows':[{input:'2 1\n-1000000000 1000000000\n',expected:'-1'},{input:'2 2\n-1000000000 1000000000\n',expected:'2000000000'}],
 'bs-gas-stations':[{input:'2 2\n0 1\n',expected:'0.333334'},{input:'2 0\n0 1000000000\n',expected:'1000000000.000000'}],
 'bs-median-two-sorted':[{input:'0 2\n\n2 4\n',expected:'3.0'}],
 'bs-kth-two-sorted':[{input:'2 2\n1 3\n2 4\n0\n',expected:'NONE'},{input:'2 2\n1 3\n2 4\n5\n',expected:'NONE'}],
 'bs-row-max-ones':[{input:'2 2\n0 0\n0 0\n',expected:'-1'}],
 'bs-matrix-search':[{input:'2 3\n1 2 3\n4 5 6\n3\n',expected:'YES'},{input:'3 1\n1\n2\n3\n2\n',expected:'YES'}],
 'bs-matrix-peak':[{input:'2 2\n-4 -3\n-2 -1\n',expected:'1 1'},{input:'1 1\n-10\n',expected:'0 0'}],
}
for(const key of Object.keys(extra))if(!chosen.has(key))throw Error('Unknown binary-search ID: '+key)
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
