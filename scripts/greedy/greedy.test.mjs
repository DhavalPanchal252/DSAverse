import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json')
test('Greedy Algorithms: all 15 source files uniquely map to complete installed lessons',()=>{
 assert.equal(data.problems.length,15)
 assert.equal(sources.length,15)
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 const all=Object.values(editorials).filter(e=>e.module==='greedy'&&e.sourcePath)
 assert.equal(all.length,15);assert.equal(new Set(all.map(e=>e.sourcePath)).size,15)
 for(const p of data.problems){
  const e=editorials[p.id]
  assert.deepEqual(e,data.editorials[p.id])
  assert.deepEqual(problems.find(x=>x.id===p.id),p)
  assert.equal(problemForSource(e.sourcePath)?.id,p.id)
  assert.equal(p.samples.length,3)
  assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3)
  assert.ok(p.starter.includes('TODO'))
 }
})
const fmt=a=>a.length?a.join(' '):'EMPTY'
const yes=x=>x?'YES':'NO'
const sum=a=>a.reduce((s,v)=>s+v,0)
const cmp=(a,b)=>a-b
function maxCompatible(intervals,strict){
 let best=0
 for(let mask=0;mask<2**intervals.length;mask++){
  const selected=intervals.filter((_,i)=>mask&(1<<i)).sort((a,b)=>a[1]-b[1])
  if(selected.length<=best)continue
  if(selected.every((x,i)=>i===0||(strict?x[0]>selected[i-1][1]:x[0]>=selected[i-1][1])))best=selected.length
 }
 return best
}
function optimumFraction(a,b,cap){
 const n=a.length,scale=1000000n
 // Exact rational arithmetic; small fixtures enumerate all extreme points
 // (full items plus at most one fractional item), not density sorting.
 let num=0n,den=1n
 const consider=(p,q)=>{if(p*den>num*q){num=p;den=q}}
 for(let mask=0;mask<2**n;mask++){
  let weight=0,value=0
  for(let j=0;j<n;j++)if(mask&(1<<j)){weight+=b[j];value+=a[j]}
  if(weight>cap)continue
  consider(BigInt(value),1n)
  for(let j=0;j<n;j++)if(!(mask&(1<<j))){
   const w=BigInt(b[j]),p=BigInt(value)*w+BigInt(Math.min(cap-weight,b[j]))*BigInt(a[j])
   consider(p,w)
  }
 }
 const scaled=num*scale,rounded=scaled/den+(2n*(scaled%den)>=den?1n:0n)
 return String(rounded/scale)+'.'+String(rounded%scale).padStart(6,'0')
}
function oracle(id,input){
 const name=id.replace(/^greedy-/,'')
 if(name==='wildcard-parentheses'){
  const s=input.trim()
  if(s.length>1000){assert.equal(s,'('.repeat(50000)+')'.repeat(50000));return 'YES'}
  let states=new Set([0])
  for(const c of s){
   const next=new Set()
   for(const x of states)for(const d of c==='('? [1]:c===')'?[-1]:[-1,0,1])if(x+d>=0)next.add(x+d)
   states=next
  }
  return yes(states.has(0))
 }
 const w=input.trim().split(/\s+/).map(Number),n=w[0],a=w.slice(1,1+n),b=w.slice(n+1,2*n+1)
 switch(name){
  case 'assign-cookies':{
   const m=w[n+1],cookies=w.slice(n+2)
   assert.equal(cookies.length,m)
   if(n>1000){assert.ok(a.every(x=>x===0)&&cookies.every(x=>x===0));return Math.min(n,m)}
   // Independent bipartite augmenting-path matching.
   const owner=Array(m).fill(-1)
   function augment(i,seen){
    for(let j=0;j<m;j++)if(!seen.has(j)&&cookies[j]>=a[i]){
     seen.add(j)
     if(owner[j]===-1||augment(owner[j],seen)){owner[j]=i;return true}
    }
    return false
   }
   let count=0
   for(let i=0;i<n;i++)if(augment(i,new Set()))count++
   return count
  }
  case 'fractional-knapsack':{
   const c=w[2*n+1]
   if(n>1000){assert.ok(a.every(x=>x===1000000)&&b.every(x=>x===1000000)&&c===100000000000);return '100000000000.000000'}
   return optimumFraction(a,b,c)
  }
  case 'lemonade-change':{
   if(n>1000){assert.ok(a.every(x=>x===5));return 'YES'}
   let states=[[0,0]]
   for(const x of a){
    const next=new Map()
    const add=(f,t)=>next.set(f+','+t,[f,t])
    for(const [f,t] of states){
     if(x===5)add(f+1,t)
     else if(x===10&&f>0)add(f-1,t+1)
     else if(x===20){if(f>0&&t>0)add(f-1,t-1);if(f>=3)add(f-3,t)}
    }
    states=[...next.values()]
   }
   return yes(states.length>0)
  }
  case 'maximum-meetings':{
   const result=[],order=Array.from({length:n},(_,i)=>i).sort((i,j)=>b[i]-b[j]||i-j)
   for(const i of order)if(!result.length||a[i]>b[result.at(-1)])result.push(i)
   assert.equal(result.length,maxCompatible(a.map((l,i)=>[l,b[i]]),true))
   return fmt(result.map(i=>i+1).sort(cmp))
  }
  case 'jump-reachable':
  case 'jump-minimum':{
   // Independent BFS shortest path for small inputs; large fixture has unit jumps.
   if(n>1000){assert.ok(a.every(x=>x===1));return name==='jump-reachable'?'YES':n-1}
   const dist=Array(n).fill(-1),queue=[0];dist[0]=0
   for(let k=0;k<queue.length;k++){
    const i=queue[k]
    for(let j=i+1;j<=Math.min(n-1,i+a[i]);j++)if(dist[j]<0){dist[j]=dist[i]+1;queue.push(j)}
   }
   return name==='jump-reachable'?yes(dist[n-1]>=0):dist[n-1]
  }
  case 'minimum-platforms':
   if(n>1000){assert.ok(a.every(x=>x===0)&&b.every(x=>x===0));return n}
   return Math.max(0,...a.map(t=>a.filter((l,j)=>l<=t&&t<=b[j]).length))
  case 'job-sequencing':{
   if(n>1000){assert.ok(a.every(x=>x>=n)&&b.every(x=>x===1000000000));return n+' '+String(BigInt(n)*1000000000n)}
   // Enumerate subsets and check earliest-deadline feasibility in each subset.
   let best=0,count=0
   for(let mask=0;mask<2**n;mask++){
    const ids=Array.from({length:n},(_,i)=>i).filter(i=>mask&(1<<i)).sort((i,j)=>a[i]-a[j])
    if(ids.some((i,k)=>a[i]<k+1))continue
    const profit=sum(ids.map(i=>b[i]))
    if(profit>best||(profit===best&&ids.length>count)){best=profit;count=ids.length}
   }
   return count+' '+best
  }
  case 'candy-allocation':{
   if(n>1000){assert.ok(a.every((v,i)=>v===i));return n*(n+1)/2}
   // Compute each position's lower bounds by extending its two decreasing paths.
   let total=0
   for(let i=0;i<n;i++){
    let l=i,r=i
    while(l>0&&a[l]>a[l-1])l--
    while(r+1<n&&a[r]>a[r+1])r++
    total+=1+Math.max(i-l,r-i)
   }
   return total
  }
  case 'shortest-job-first':{
   // The sum of pairwise minimum durations equals optimal total wait.
   if(n>1000){assert.ok(a.every(x=>x===1000000000));return String(BigInt(n-1)*1000000000n/2n)}
   let total=0n
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)total+=BigInt(Math.min(a[i],a[j]))
   return String(total/BigInt(n||1))
  }
  case 'lru-page-faults':{
   const c=w[1],pages=w.slice(2)
   assert.equal(pages.length,n)
   if(c===0)return n
   // Track last access timestamp; scan map for the oldest at eviction.
   let miss=0;const last=new Map()
   for(let i=0;i<n;i++){
    const page=pages[i]
    if(!last.has(page)){
     ++miss
     if(last.size===c){let victim=null,old=Infinity;for(const [x,t] of last)if(t<old){victim=x;old=t}last.delete(victim)}
    }
    last.set(page,i)
   }
   return miss
  }
  case 'insert-interval':
  case 'merge-intervals':
  case 'nonoverlapping-intervals':{
   let intervals=Array.from({length:n},(_,i)=>[w[2*i+1],w[2*i+2]])
   if(name==='nonoverlapping-intervals')return n-maxCompatible(intervals,false)
   if(name==='insert-interval')intervals.push(w.slice(-2))
   // Build connected components of the overlap graph, independently of sorting/merging.
   const used=new Set(),result=[]
   for(let i=0;i<intervals.length;i++){
    if(used.has(i))continue
    let lo=intervals[i][0],hi=intervals[i][1]
    const queue=[i];used.add(i)
    for(let k=0;k<queue.length;k++){
     const [l,r]=intervals[queue[k]];lo=Math.min(lo,l);hi=Math.max(hi,r)
     for(let j=0;j<intervals.length;j++)if(!used.has(j)&&intervals[j][0]<=r&&intervals[j][1]>=l){used.add(j);queue.push(j)}
    }
    result.push([lo,hi])
   }
   return fmt(result.sort((x,y)=>x[0]-y[0]).map(([l,r])=>'['+l+','+r+']'))
  }
 }
 throw Error(name)
}
test('Independent matching, exact rational, state, subset, BFS, and interval oracles agree with all 3,087 cases',()=>{
 let count=0
 for(const p of data.problems){
  const all=[...p.samples,...extra[p.id]],seen=new Set()
  for(const s of all){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(String(oracle(p.id,s.input)),s.expected,p.id),p.id+' fixture '+count)
   count++
  }
 }
 assert.equal(count,3087)
})
