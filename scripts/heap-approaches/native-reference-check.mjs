/** Optional native C++ smoke test: all 12 Heap reference implementations, independent of original-source review. */
import { registerHooks } from 'node:module'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn } from 'node:child_process'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=new Map(problems.filter(p=>editorials[p.id].module==='heaps').map(p=>[p.id,p]))
// Deterministic, independent BigInt and small exhaustive oracles.
const extra={}
function add(id,input,expected){
 if(!chosen.has(id))throw Error('Unknown heaps ID '+id)
 const entries=extra[id]??(extra[id]=[])
 if(![...chosen.get(id).samples,...entries].some(e=>e.input===input))entries.push({input,expected:String(expected)})
}
const arr=a=>a.length+'\n'+a.join(' ')+'\n'
const sorted=a=>[...a].sort((x,y)=>x-y)
const emit=a=>a.length?a.join(' '):'EMPTY'
let seed=0x53312
const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
const pick=n=>Array.from({length:n},()=>[-2147483648,2147483647,-4,-1,0,1,3,8][rnd(8)])
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
// Brute-force scheduling states: explore every eligible label and useful idle step.
function schedule(counts,c){
 const memo=new Map()
 function dfs(rem,delay){
  if(!rem.some(Boolean))return 0
  const key=rem.join(',')+'|'+delay.join(',');if(memo.has(key))return memo.get(key)
  let best=Infinity
  const next=delay.map(x=>Math.max(0,x-1))
  for(let i=0;i<rem.length;i++)if(rem[i]&&delay[i]===0){
   const a=[...rem],b=[...next];a[i]--;b[i]=a[i]?c:0
   best=Math.min(best,1+dfs(a,b))
  }
  if(delay.some(Boolean))best=Math.min(best,1+dfs(rem,next))
  memo.set(key,best);return best
 }
 return dfs(counts,counts.map(()=>0))
}
// Check every possible rope pair on small inputs, independently of priority queues.
const ropeMemo=new Map()
function ropeCost(a){
 if(a.length<2)return 0
 const key=sorted(a).join(',');if(ropeMemo.has(key))return ropeMemo.get(key)
 let best=Infinity
 for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){
  const v=a[i]+a[j],b=a.filter((_,k)=>k!==i&&k!==j);b.push(v)
  best=Math.min(best,v+ropeCost(b))
 }
 ropeMemo.set(key,best);return best
}
// Match canonical heap layout by inserting the value into its ancestor path.
function inserted(a,cap){
 let overflow=0,h=[]
 for(const x of a){
  if(h.length===cap){overflow++;continue}
  let index=h.length;const original=index;h.push(x)
  // Move the larger ancestors down and write x once.
  while(index>0){const p=Math.floor((index-1)/2);if(h[p]<=x)break;h[index]=h[p];index=p}
  h[index]=x
  if(original<0)throw Error('invalid path')
 }
 return [...Array(overflow).fill('OVERFLOW'),emit(h)].join(' ')
}
function groups(a,k){
 if(a.length%k)return false
 const v=sorted(a)
 while(v.length){
  const start=v.shift()
  for(let off=1;off<k;off++){
   const i=v.indexOf(start+off);if(i<0)return false;v.splice(i,1)
  }
 }
 return true
}
for(let i=0;i<72;i++){
 const n=i%15,a=pick(n),b=sorted(a),cap=rnd(16),k=1+rnd(Math.max(1,n))
 add('heap-binary-heap-initialization',String(i*1370)+'\n',i*1370+' 0')
 add('heap-min-heap-insert',cap+' '+n+'\n'+a.join(' ')+'\n',inserted(a,cap))
 if(n){add('heap-kth-largest',arr(a)+k+'\n',b[n-k]);add('heap-kth-smallest',arr(a)+k+'\n',b[k-1])}
 const distance=rnd(n+1),nearly=[]
 for(let j=0;j<n;j+=distance+1)nearly.push(...shuffle(b.slice(j,j+distance+1)))
 add('heap-nearly-sorted',arr(nearly)+distance+'\n',emit(b))
 const lists=Array.from({length:i%7},()=>sorted(pick(rnd(7))))
 add('heap-merge-k-lists',lists.length+'\n'+lists.map(arr).join(''),emit(sorted(lists.flat())))
 const counts=Array.from({length:3},()=>rnd(4)),c=rnd(4)
 const tasks=shuffle(counts.flatMap((x,j)=>Array(x).fill('ABC'[j])))
 add('heap-task-scheduler',tasks.length+' '+c+'\n'+tasks.join(' ')+'\n',schedule(counts,c))
 const g=1+rnd(6),hand=i%2?Array.from({length:n},()=>rnd(9)-4):a
 add('heap-consecutive-groups',arr(hand)+g+'\n',groups(hand,g)?'YES':'NO')
 const ropes=Array.from({length:i%8},()=>rnd(8))
 add('heap-connect-ropes',arr(ropes),ropeCost(ropes))
 const freq=new Map();for(const x of a)freq.set(x,(freq.get(x)??0)+1)
 const tk=rnd(freq.size+1),rank=[...freq.keys()].sort((x,y)=>freq.get(y)-freq.get(x)||x-y)
 add('heap-top-k-frequent',arr(a)+tk+'\n',emit(rank.slice(0,tk)))
 const initial=pick(i%8),incoming=pick(i%10),rankK=1+rnd(12),observed=[...initial],out=[]
 for(const x of incoming){observed.push(x);out.push(observed.length>=rankK?sorted(observed).at(-rankK):'NONE')}
 add('heap-kth-largest-stream',rankK+' '+initial.length+' '+incoming.length+'\n'+initial.join(' ')+'\n'+incoming.join(' ')+'\n',emit(out))
 const ops=[],queries=[],seen=[]
 for(let j=0;j<n;j++){
  if(rnd(3)===0){ops.push('MEDIAN');const x=sorted(seen),m=x.length;queries.push(!m?'NONE':((x[Math.floor(m/2)]+x[Math.floor((m-1)/2)])/2).toFixed(1))}
  else{ops.push('ADD '+a[j]);seen.push(a[j])}
 }
 add('heap-median-stream',ops.length+'\n'+ops.join('\n')+'\n',emit(queries))
}
const big=100000,large=Array(big).fill(2147483647)
add('heap-task-scheduler',big+' 1000000000\n'+Array(big).fill('A').join(' ')+'\n',(big-1)*1000000001+1)
add('heap-connect-ropes',arr(Array(4).fill(1000000000)),8000000000)
// For 2^p equal weights every leaf has depth p.
add('heap-connect-ropes',arr(Array(65536).fill(1000000000)),65536*1000000000*16)
add('heap-kth-largest',arr(large)+'100000\n',2147483647)
add('heap-kth-smallest',arr(large)+'1\n',2147483647)
add('heap-min-heap-insert','0 0\n\n','EMPTY')
add('heap-top-k-frequent',arr([-2147483648,2147483647,0])+'2\n','-2147483648 0')
add('heap-consecutive-groups',arr([2147483646,2147483647])+'2\n','YES')
add('heap-consecutive-groups',arr([-2147483648,-2147483647])+'2\n','YES')
add('heap-median-stream','5\nMEDIAN\nADD 2147483647\nADD 2147483647\nMEDIAN\nMEDIAN\n','NONE 2147483647.0 2147483647.0')
add('heap-kth-largest-stream','100000 99999 1\n'+Array(99999).fill(0).join(' ')+'\n-1\n','-1')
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
