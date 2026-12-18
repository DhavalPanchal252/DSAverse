/** Optional native C++ smoke test: all 13 Sliding Window reference implementations, independent of original-source review. */
import { registerHooks } from 'node:module'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn } from 'node:child_process'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=new Map(problems.filter(p=>editorials[p.id].module==='sliding-window').map(p=>[p.id,p]))
// Deterministic, independent BigInt and small exhaustive oracles.
const extra={}
function add(id,input,expected){
 if(!chosen.has(id))throw Error('Unknown sliding-window ID '+id)
 const entries=extra[id]??(extra[id]=[])
 if(![...chosen.get(id).samples,...entries].some(e=>e.input===input))entries.push({input,expected:String(expected)})
}
const arr=a=>a.length+'\n'+a.join(' ')+'\n'
let seed=0x53311
const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
const word=(n,alphabet)=>Array.from({length:n},()=>alphabet[rand(alphabet.length)]).join('')
// Independent brute-force interval enumeration. Deliberately not sliding-window based.
const intervals=a=>{const out=[];for(let i=0;i<a.length;i++)for(let j=i+1;j<=a.length;j++)out.push(a.slice(i,j));return out}
const maxLen=(a,ok)=>Math.max(0,...intervals(a).filter(ok).map(x=>x.length))
const count=(a,ok)=>intervals(a).filter(ok).length
const sum=a=>a.reduce((x,y)=>x+y,0)
const distinct=a=>new Set(a).size
function minMatch(s,t,match){
 let best=null
 for(const w of intervals(s))if(match(w,t)&&(best===null||w.length<best.length))best=w
 return best??'NONE'
}
const covers=(w,t)=>[...new Set(t)].every(c=>[...w].filter(x=>x===c).length>=[...t].filter(x=>x===c).length)
const subseq=(w,t)=>{let j=0;for(const c of w)if(c===t[j])j++;return j===t.length}
for(let i=0;i<60;i++){
 const n=i%13,k=rand(n+1),a=Array.from({length:n},()=>rand(7)-3),b=a.map(x=>Math.abs(x)%2),c=a.map(Math.abs),budget=rand(12)
 add('window-longest-at-most-sum',arr(c)+budget+'\n',maxLen(c,w=>sum(w)<=budget))
 const points=[];for(let l=0;l<=k;l++)points.push(sum(a.slice(0,l))+sum(a.slice(n-(k-l))))
 add('window-card-points',arr(a)+k+'\n',Math.max(...points))
 const s=word(n,'ab AcD'),z=word(n,'abcABC'),u=word(n,'ABCD'),v=word(n,'abc'),target=word(1+rand(5),'abcABC')
 add('window-unique-substring',s+'\n',maxLen(s,w=>distinct(w)===w.length))
 add('window-max-ones',arr(b)+k+'\n',maxLen(b,w=>w.filter(x=>x===0).length<=k))
 add('window-two-fruit-types',arr(a),maxLen(a,w=>distinct(w)<=2))
 add('window-k-distinct-substring',z+'\n'+k+'\n',maxLen(z,w=>distinct(w)<=k))
 add('window-character-replacement',u+'\n'+k+'\n',maxLen(u,w=>w.length-Math.max(...[...new Set(w)].map(c=>[...w].filter(x=>x===c).length))<=k))
 add('window-binary-sum',arr(b)+k+'\n',count(b,w=>sum(w)===k))
 add('window-nice-subarrays',arr(a)+k+'\n',count(a,w=>w.filter(x=>x%2!==0).length===k))
 add('window-all-three-characters',v+'\n',count(v,w=>distinct(w)===3))
 add('window-exact-k-distinct',arr(a)+k+'\n',count(a,w=>distinct(w)===k))
 add('window-minimum-substring',z+'\n'+target+'\n',minMatch(z,target,covers))
 add('window-minimum-subsequence',z+'\n'+target+'\n',minMatch(z,target,subseq))
}
const big=100000,total=big*(big+1)/2
add('window-longest-at-most-sum',arr(Array(big).fill(1000000000))+'1000000000000000\n',big)
add('window-card-points',arr(Array(big).fill(1000000000))+big+'\n',100000000000000)
add('window-card-points',arr(Array(big).fill(-1000000000))+big+'\n',-100000000000000)
add('window-binary-sum',arr(Array(big).fill(0))+'0\n',total)
add('window-nice-subarrays',arr(Array(big).fill(-2))+'0\n',total)
add('window-exact-k-distinct',arr(Array(big).fill(-7))+'1\n',total)
add('window-all-three-characters','abc'.repeat(Math.ceil(big/3)).slice(0,big)+'\n',(big-2)*(big-1)/2)
add('window-character-replacement','AB'.repeat(big/2)+'\n0\n',1)
add('window-minimum-substring','a'.repeat(big)+'\n'+'a'.repeat(big)+'\n','a'.repeat(big))
add('window-minimum-subsequence','a'.repeat(10000)+'\n'+'a'.repeat(100)+'\n','a'.repeat(100))
add('window-minimum-substring','\na\n','NONE')
add('window-minimum-subsequence','\na\n','NONE')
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
