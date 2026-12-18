/** Optional native C++ smoke test: all 32 Linked Lists reference implementations, independent of original-source review. */
import { registerHooks } from 'node:module'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn } from 'node:child_process'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=new Map(problems.filter(p=>editorials[p.id].module==='linked-lists').map(p=>[p.id,p]))
const nines=Array(1000).fill(9).join(' '), zeros=Array(1000).fill(0).join(' ')
const additional={
 'll-delete':[['3\n1 2 3\nPOS -1\n','1 2 3'],['3\n1 2 3\nPOS 4\n','1 2 3'],['0\n\nBACK\n','NONE'],['3\n1 1 2\nVALUE 1\n','1 2']],
 'll-insert':[['3\n1 2 3\nPOS -1 9\n','1 2 3'],['3\n1 2 3\nPOS 3 9\n','1 2 3 9'],['3\n1 2 3\nPOS 8 9\n','1 2 3'],['0\n\nPOS 0 9\n','9']],
 'll-cycle':[['0\n\n-1\n','NO']],
 'll-cycle-entry':[['0\n\n-1\n','-1'],['3\n7 7 7\n0\n','0']],
 'll-cycle-length':[['0\n\n-1\n','0'],['4\n3 3 3 3\n0\n','4']],
 'll-palindrome':[['5\n1 2 3 2 1\n','YES'],['2\n8 9\n','NO']],
 'll-middle':[['2\n1 2\n','2']],
 'll-remove-nth':[['2\n2 3\n0\n','2 3'],['2\n2 3\n-1\n','2 3'],['2\n2 3\n2\n','3'],['0\n\n1\n','NONE']],
 'll-delete-middle':[['0\n\n','NONE'],['2\n1 2\n','1']],
 'll-sort':[['5\n1000000 -1000000 0 -1 1\n','-1000000 -1 0 1 1000000']],
 'll2-sort-012':[['5\n2 2 2 2 2\n','2 2 2 2 2'],['4\n1 0 1 0\n','0 0 1 1']],
 'll2-intersection':[['0\n\n2\n1 2\n-1\n','-1'],['2\n1 2\n0\n\n-1\n','-1']],
 'll2-add-one':[['1000\n'+nines+'\n','1 '+zeros]],
 'll2-add-two':[['1000\n'+nines+'\n1\n1\n','1 '+zeros]],
 'll2-reverse-k':[['0\n\n1\n','NONE'],['3\n1 2 3\n1000\n','1 2 3'],['4\n1 2 3 4\n4\n','4 3 2 1']],
 'll2-rotate':[['3\n1 2 3\n1000000000\n','3 1 2'],['3\n1 2 3\n6\n','1 2 3']],
 'll2-flatten':[['2\n1\n5\n1\n2\n','2 5']],
 'll2-clone-random':[['2\n7 7\n1 1\n','7:1 7:1']],
 'll2-dll-delete':[['3\n1 2 3\nPOS -1\n','1 2 3 | 3 2 1'],['3\n1 2 3\nPOS 3\n','1 2 3 | 3 2 1'],['0\n\nFRONT\n','NONE | NONE']],
 'll2-dll-insert':[['2\n1 2\nPOS 8 9\n','1 2 | 2 1'],['2\n1 2\nPOS -1 9\n','1 2 | 2 1'],['2\n1 2\nPOS 2 9\n','1 2 9 | 9 2 1'],['0\n\nPOS 1 9\n','NONE | NONE']],
 'll2-dll-delete-all':[['4\n2 2 2 2\n2\n','NONE | NONE']],
 'll2-dll-two-sum':[['4\n-2 -1 1 2\n0\n','-2 2 -1 1'],['4\n2 2 2 2\n4\n','2 2']],
 'll2-dll-dedup':[['4\n1 1 1 2\n','1 2 | 2 1']]
}
const extra={}
for(const [id,cases] of Object.entries(additional)){
 if(!chosen.has(id))throw Error('Unknown linked-list ID '+id)
 extra[id]=cases.map(([input,expected])=>({input,expected})).filter(c=>!chosen.get(id).samples.some(e=>e.input===c.input))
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
    await run(process.env.CXX||'g++',['-std=c++20','-Wall','-Wextra','-Werror','-pedantic-errors','-O2',source,'-o',bin],null,60000)
    compiled++
    for(const sample of [...p.samples,...(extra[p.id]??[])]){
      const actual=await run(bin,[],sample.input,5000)
      if(!matchesProblemOutput(actual,sample.expected,p.id))throw Error(p.id+' output mismatch for '+JSON.stringify(sample.input.slice(0,100))+': '+JSON.stringify(actual.slice(0,100))+' vs '+JSON.stringify(sample.expected.slice(0,100)))
      cases++;if(!p.samples.includes(sample))edgeCases++
    }
    console.log('PASS '+p.id+' ('+editorials[p.id].module+')')
   }
 }))
 console.log('Compiled '+compiled+' formatted solutions; '+cases+' total cases passed, including '+edgeCases+' additional edge cases.')
}finally{rmSync(scratch,{recursive:true,force:true})}
