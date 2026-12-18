/** Optional native C++ smoke test: all 14 Strings reference implementations, independent of original-source review. */
import { registerHooks } from 'node:module'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn } from 'node:child_process'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=new Map(problems.filter(p=>editorials[p.id].module==='strings').map(p=>[p.id,p]))
const large=100000
const repeat='a'.repeat(large)
const extra={
 'strings-remove-outer-parentheses':[{input:'\n',expected:'NONE'},{input:'('.repeat(50000)+')'.repeat(50000)+'\n',expected:'('.repeat(49999)+')'.repeat(49999)}],
 'strings-reverse-words':[{input:'\n',expected:'NONE'},{input:'  42    a  B  \n',expected:'B a 42'},{input:'a'.repeat(49999)+'  '+'b'.repeat(49999)+'\n',expected:'b'.repeat(49999)+' '+'a'.repeat(49999)}],
 'strings-largest-odd':[{input:'0\n',expected:'NONE'},{input:'1'+'2'.repeat(99999)+'\n',expected:'1'},{input:'2'.repeat(99999)+'9\n',expected:'2'.repeat(99999)+'9'}],
 'strings-common-prefix':[{input:'0\n',expected:'NONE'},{input:'2\naaab\nab\n',expected:'a'},{input:'1\nabc\n',expected:'abc'},{input:'2\n'+repeat.slice(0,50000)+'\n'+repeat.slice(0,50000)+'\n',expected:repeat.slice(0,50000)}],
 'strings-isomorphic':[{input:'a\nbc\n',expected:'NO'},{input:'abc\na\n',expected:'NO'},{input:'\n\n',expected:'YES'},{input:'A A\n1 1\n',expected:'YES'},{input:'A A\n1 2\n',expected:'NO'}],
 'strings-rotation':[{input:'ab c\n cab\n',expected:'YES'},{input:'a\n\n',expected:'NO'},{input:repeat+'\n'+repeat+'\n',expected:'YES'},{input:repeat+'\n'+repeat.slice(1)+'b\n',expected:'NO'},{input:'a'.repeat(99998)+'bc\n'+'a'.repeat(99998)+'cb\n',expected:'NO'}],
 'strings-anagram':[{input:'A 1\n1 A\n',expected:'YES'},{input:'A 1\n1 a\n',expected:'NO'},{input:'\n\n',expected:'YES'},{input:'a\n\n',expected:'NO'},{input:'A'.repeat(50000)+'1'.repeat(50000)+'\n'+'1'.repeat(50000)+'A'.repeat(50000)+'\n',expected:'YES'}],
 'strings-frequency-sort':[{input:'\n',expected:'NONE'},{input:'bBaA01\n',expected:'01ABab'},{input:'b'.repeat(50000)+'A'.repeat(50000)+'\n',expected:'A'.repeat(50000)+'b'.repeat(50000)}],
 'strings-parentheses-depth':[{input:'\n',expected:'0'},{input:'1 + (2 * (3 + 4))\n',expected:'2'},{input:'('.repeat(50000)+')'.repeat(50000)+'\n',expected:'50000'}],
 'strings-roman-to-int':[{input:'MMMCMXCIX\n',expected:'3999'},{input:'IV\n',expected:'4'},{input:'CDXLIX\n',expected:'449'}],
 'strings-atoi':[{input:'\n',expected:'0'},{input:'   +\n',expected:'0'},{input:'-2147483648\n',expected:'-2147483648'},{input:'-2147483649\n',expected:'-2147483648'},{input:'2147483647\n',expected:'2147483647'},{input:'+'.concat('9'.repeat(99999),'\n'),expected:'2147483647'},{input:'00000-42\n',expected:'0'},{input:'   +00123 xyz\n',expected:'123'}],
 'strings-exact-k-distinct':[{input:'\n1\n',expected:'0'},{input:'abc\n4\n',expected:'0'},{input:repeat+'\n1\n',expected:'5000050000'},{input:repeat+'\n0\n',expected:'0'},{input:'abcdefghijklmnopqrstuvwxyz\n26\n',expected:'1'}],
 'strings-beauty-sum':[{input:'\n',expected:'0'},{input:'a'.repeat(500)+'\n',expected:'0'},{input:'aabbaa\n',expected:'8'}],
 'strings-longest-palindrome':[{input:'a\n',expected:'a'},{input:'abacdfgdcaba\n',expected:'aba'},{input:'aaaa'.repeat(500)+'\n',expected:'aaaa'.repeat(500)},{input:'aabb\n',expected:'aa'}],
}
for(const key of Object.keys(extra))if(!chosen.has(key))throw Error('Unknown Strings ID: '+key)
// Independent direct enumeration for tiny strings checks the optimized counting
// and palindrome results against the definitions, rather than another fast method.
function words(n){return Array.from({length:2**n},(_,i)=>i.toString(2).padStart(n,'0').replaceAll('0','a').replaceAll('1','b'))}
function direct(s,k){
 let exact=0,beauty=0,pal=''
 for(let i=0;i<s.length;i++)for(let j=i+1;j<=s.length;j++){
  const sub=s.slice(i,j),counts=new Map()
  for(const c of sub)counts.set(c,(counts.get(c)??0)+1)
  if(counts.size===k)exact++
  const vals=[...counts.values()]
  beauty+=Math.max(...vals)-Math.min(...vals)
  if(sub.length>pal.length&&sub===[...sub].reverse().join(''))pal=sub
 }
 return {exact,beauty,pal}
}
for(const s of [...words(1),...words(2),...words(3),...words(4)]){
 const d=direct(s,2)
 extra['strings-exact-k-distinct'].push({input:s+'\n2\n',expected:String(d.exact)})
 extra['strings-beauty-sum'].push({input:s+'\n',expected:String(d.beauty)})
 extra['strings-longest-palindrome'].push({input:s+'\n',expected:d.pal})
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
      if(!matchesProblemOutput(actual,sample.expected,p.id))throw Error(p.id+' output mismatch for '+JSON.stringify(sample.input.slice(0,100))+': '+JSON.stringify(actual.slice(0,100))+' vs '+JSON.stringify(sample.expected.slice(0,100)))
      cases++;if(!p.samples.includes(sample))edgeCases++
    }
    console.log('PASS '+p.id+' ('+editorials[p.id].module+')')
   }
 }))
 console.log('Compiled '+compiled+' formatted solutions; '+cases+' total cases passed, including '+edgeCases+' additional edge cases.')
}finally{rmSync(scratch,{recursive:true,force:true})}
