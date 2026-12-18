/** Optional native C++ smoke test: all 15 Greedy reference implementations, independent of original-source review. */
import { registerHooks } from 'node:module'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn } from 'node:child_process'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=new Map(problems.filter(p=>editorials[p.id].module==='greedy').map(p=>[p.id,p]))
// Deterministic, independent BigInt and small exhaustive oracles.
const extra={}
function add(id,input,expected){
 if(!chosen.has(id))throw Error('Unknown greedy ID '+id)
 const entries=extra[id]??(extra[id]=[])
 if(![...chosen.get(id).samples,...entries].some(e=>e.input===input))entries.push({input,expected:String(expected)})
}
const arr=a=>a.length+'\n'+a.join(' ')+'\n'
const pairs=a=>a.length+'\n'+a.map(x=>x.join(' ')).join('\n')+(a.length?'\n':'')
const emit=a=>a.length?a.join(' '):'EMPTY'
const fmtIntervals=a=>emit(a.map(([l,r])=>'['+l+','+r+']'))
let seed=0x53313
const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
const vals=(n,k)=>Array.from({length:n},()=>rnd(k))
function cookieOracle(g,s){
 const memo=new Map()
 function go(i,mask){
  if(i===g.length)return 0
  const key=i+':'+mask;if(memo.has(key))return memo.get(key)
  let best=go(i+1,mask)
  for(let j=0;j<s.length;j++)if(!(mask&(1<<j))&&s[j]>=g[i])best=Math.max(best,1+go(i+1,mask|(1<<j)))
  memo.set(key,best);return best
 }
 return go(0,0)
}
// Enumerate every possible full-item subset and optional single fractional item.
// Compare exact rationals via BigInt, then apply canonical half-up rounding.
function fractional(v,w,cap){
 let bestN=0n,bestD=1n;const C=BigInt(cap)
 function observe(n,d){if(n*bestD>bestN*d){bestN=n;bestD=d}}
 for(let mask=0;mask<(1<<v.length);mask++){
  let used=0n,value=0n
  for(let i=0;i<v.length;i++)if(mask&(1<<i)){used+=BigInt(w[i]);value+=BigInt(v[i])}
  if(used>C)continue
  observe(value,1n)
  for(let i=0;i<v.length;i++)if(!(mask&(1<<i))){
   const wi=BigInt(w[i]),remain=C-used
   observe(value*wi+(remain<wi?remain:wi)*BigInt(v[i]),wi)
  }
 }
 const scale=1000000n,n=bestN*scale,scaled=n/bestD+(2n*(n%bestD)>=bestD?1n:0n)
 return (scaled/scale)+'.'+String(scaled%scale).padStart(6,'0')
}
function changeOracle(a){
 let states=new Set(['0,0'])
 for(const x of a){
  const next=new Set()
  for(const state of states){
   const [f,t]=state.split(',').map(Number)
   if(x===5)next.add([f+1,t].join(','))
   if(x===10&&f>0)next.add([f-1,t+1].join(','))
   if(x===20){if(f>0&&t>0)next.add([f-1,t-1].join(','));if(f>=3)next.add([f-3,t].join(','))}
  }
  states=next
 }
 return states.size>0
}
function wildcardOracle(s){
 let states=new Set([0])
 for(const c of s){
  const out=new Set()
  for(const a of states)for(const d of c==='('? [1]:c===')'?[-1]:[-1,0,1])if(a+d>=0)out.add(a+d)
  states=out
 }
 return states.has(0)
}
function jumpOracle(a){
 const d=Array(a.length).fill(Infinity);d[0]=0
 for(let i=0;i<a.length;i++)if(Number.isFinite(d[i]))for(let j=i+1;j<a.length&&j<=i+a[i];j++)d[j]=Math.min(d[j],d[i]+1)
 return Number.isFinite(d.at(-1))?d.at(-1):-1
}
const before=(a,b)=>{for(let i=0;i<a.length;i++){if(a[i]!==b[i])return a[i]<b[i]}return false}
function meetingOracle(a){
 const order=a.map((_,i)=>i).sort((i,j)=>a[i][1]-a[j][1]||i-j)
 let best=[]
 for(let mask=0;mask<(1<<a.length);mask++){
  const positions=order.map((_,i)=>i).filter(i=>mask&(1<<i))
  const selected=positions.map(p=>order[p])
  if(selected.every((x,j)=>j===0||a[x][0]>a[selected[j-1]][1])&&(positions.length>best.length||(positions.length===best.length&&before(positions,best))))best=positions
 }
 return best.map(p=>order[p]+1).sort((x,y)=>x-y)
}
function nonOverlapOracle(a){
 let best=0
 for(let mask=0;mask<(1<<a.length);mask++){
  const s=a.filter((_,i)=>mask&(1<<i)).sort((x,y)=>x[0]-y[0]||x[1]-y[1])
  if(s.every((x,i)=>!i||x[0]>=s[i-1][1]))best=Math.max(best,s.length)
 }
 return a.length-best
}
function jobOracle(d,p){
 let profit=0,count=0
 for(let mask=0;mask<(1<<d.length);mask++){
  const ids=d.map((_,i)=>i).filter(i=>mask&(1<<i)).sort((i,j)=>d[i]-d[j])
  if(!ids.every((i,j)=>d[i]>=j+1))continue
  const val=ids.reduce((s,j)=>s+p[j],0)
  if(val>profit||val===profit&&ids.length>count){profit=val;count=ids.length}
 }
 return count+' '+profit
}
function candyOracle(a){
 const c=a.map(()=>1)
 for(let changed=true;changed;){
  changed=false
  for(let i=0;i<a.length;i++)for(const j of [i-1,i+1])if(j>=0&&j<a.length&&a[i]>a[j]&&c[i]<=c[j]){c[i]=c[j]+1;changed=true}
 }
 return c.reduce((s,x)=>s+x,0)
}
function lruOracle(a,cap){
 let miss=0,order=[]
 for(const x of a){if(!order.includes(x))miss++;else order.splice(order.indexOf(x),1);order.push(x);while(order.length>cap)order.shift()}
 return miss
}
// Union closed intervals by overlap connectivity, irrespective of input ordering.
function mergeOracle(a){
 const visited=new Set(),res=[]
 for(let i=0;i<a.length;i++)if(!visited.has(i)){
  const q=[i];visited.add(i);let l=a[i][0],r=a[i][1]
  while(q.length){
   const k=q.pop();l=Math.min(l,a[k][0]);r=Math.max(r,a[k][1])
   for(let j=0;j<a.length;j++)if(!visited.has(j)&&a[j][0]<=a[k][1]&&a[j][1]>=a[k][0]){visited.add(j);q.push(j)}
  }
  res.push([l,r])
 }
 return res.sort((x,y)=>x[0]-y[0])
}
for(let i=0;i<65;i++){
 const n=i%9,g=vals(n,9),s=vals(i%8,9)
 add('greedy-assign-cookies',arr(g)+arr(s),cookieOracle(g,s))
 const v=vals(n,50),w=vals(n,11).map(x=>x+1),cap=rnd(40)
 add('greedy-fractional-knapsack',arr(v)+w.join(' ')+'\n'+cap+'\n',fractional(v,w,cap))
 const bills=vals(i%12,3).map(x=>[5,10,20][x])
 add('greedy-lemonade-change',arr(bills),changeOracle(bills)?'YES':'NO')
 const par=vals(i%14,3).map(x=>'()*'[x]).join('')
 add('greedy-wildcard-parentheses',par+'\n',wildcardOracle(par)?'YES':'NO')
 const meeting=Array.from({length:n},()=>{const l=rnd(13)-6;return [l,l+rnd(5)]})
 add('greedy-maximum-meetings',arr(meeting.map(x=>x[0]))+meeting.map(x=>x[1]).join(' ')+'\n',emit(meetingOracle(meeting)))
 const a=vals(1+i%14,5),jm=jumpOracle(a)
 add('greedy-jump-reachable',arr(a),jm>=0?'YES':'NO')
 add('greedy-jump-minimum',arr(a),jm)
 const starts=meeting.map(x=>x[0]),ends=meeting.map(x=>x[1])
 const platforms=Math.max(0,...starts.map(x=>meeting.filter(([l,r])=>l<=x&&x<=r).length))
 add('greedy-minimum-platforms',arr(starts)+ends.join(' ')+'\n',platforms)
 const deadline=vals(n,11),profits=vals(n,31)
 add('greedy-job-sequencing',arr(deadline)+profits.join(' ')+'\n',jobOracle(deadline,profits))
 const ratings=vals(i%13,9).map(x=>x-4)
 add('greedy-candy-allocation',arr(ratings),candyOracle(ratings))
 const burst=vals(n,20)
 let sum=0;for(let j=0;j<n;j++)for(let k=j+1;k<n;k++)sum+=Math.min(burst[j],burst[k])
 add('greedy-shortest-job-first',arr(burst),n?Math.floor(sum/n):0)
 const pages=vals(i%17,7).map(x=>x-3),capacity=rnd(7)
 add('greedy-lru-page-faults',pages.length+' '+capacity+'\n'+pages.join(' ')+'\n',lruOracle(pages,capacity))
 const intervals=Array.from({length:n},()=>{const l=rnd(19)-9;return [l,l+rnd(6)]}),disjoint=mergeOracle(intervals)
 const l=rnd(19)-9,x=[l,l+rnd(8)]
 add('greedy-insert-interval',pairs(disjoint)+x.join(' ')+'\n',fmtIntervals(mergeOracle([...disjoint,x])))
 add('greedy-merge-intervals',pairs(intervals),fmtIntervals(mergeOracle(intervals)))
 const positive=intervals.map(([l,r])=>[l,Math.max(l+1,r)])
 add('greedy-nonoverlapping-intervals',pairs(positive),nonOverlapOracle(positive))
}
const big=100000,lo=-2147483648,hi=2147483647
add('greedy-fractional-knapsack','3\n1000000 1000000 1000000\n1000000 1000000 1000000\n100000000000\n','3000000.000000')
add('greedy-fractional-knapsack','2\n1 1\n128 2\n3\n','1.007813')
add('greedy-fractional-knapsack',arr(Array(big).fill(1000000))+Array(big).fill(1000000).join(' ')+'\n100000000000\n','100000000000.000000')
add('greedy-candy-allocation',arr(Array.from({length:big},(_,i)=>i)),big*(big+1)/2)
add('greedy-shortest-job-first',arr(Array(big).fill(1000000000)),String(BigInt(big-1)*1000000000n/2n))
add('greedy-job-sequencing',arr(Array(big).fill(1000000000))+Array(big).fill(1000000000).join(' ')+'\n',big+' 100000000000000')
add('greedy-lru-page-faults',big+' 0\n'+Array(big).fill(7).join(' ')+'\n',big)
add('greedy-wildcard-parentheses','*'.repeat(big)+'\n','YES')
add('greedy-wildcard-parentheses','('.repeat(big)+'\n','NO')
add('greedy-jump-minimum',arr(Array(big).fill(1)),big-1)
add('greedy-jump-minimum',arr(Array(big).fill(0)),-1)
add('greedy-jump-reachable',arr([1000000000,0,0]),'YES')
add('greedy-maximum-meetings',arr([lo,0,hi])+[lo,0,hi].join(' ')+'\n','1 2 3')
add('greedy-minimum-platforms',arr([lo,hi])+[hi,hi].join(' ')+'\n',2)
add('greedy-insert-interval',pairs([[lo,-1],[1,hi]])+'-1 1\n','['+lo+','+hi+']')
add('greedy-merge-intervals',pairs([[lo,0],[0,hi]]),'['+lo+','+hi+']')
add('greedy-nonoverlapping-intervals',pairs([[lo,0],[0,hi]]),0)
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
