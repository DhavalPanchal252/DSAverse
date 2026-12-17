import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json')
test('Graphs Part 4: all fifteen shortest-path files map uniquely with prior lessons intact',()=>{
 assert.equal(data.problems.length,15);assert.equal(sources.length,15)
 assert.ok(sources.every(s=>/^[a-f0-9]{40}$/.test(s.sha)))
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 const all=Object.values(editorials).filter(e=>e.module==='graphs'&&e.sourcePath?.startsWith('18_Graphs/'))
 assert.ok(all.length>=44);assert.equal(new Set(all.map(e=>e.sourcePath)).size,all.length)
 for(const [prefix,count] of [['1_BFS_DFS',22],['2_Toplogical_sort',7],['3_Shortest_Path',15]])assert.equal(all.filter(e=>e.sourcePath.startsWith('18_Graphs/'+prefix+'/')).length,count)
 for(const p of data.problems){
  const e=editorials[p.id]
  assert.deepEqual(e,data.editorials[p.id]);assert.deepEqual(problems.find(x=>x.id===p.id),p)
  assert.equal(problemForSource(e.sourcePath)?.id,p.id)
  assert.equal(p.samples.length,3);assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.length>=2&&e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3&&p.starter.includes('TODO'))
 }
})
const INF=Infinity
const fmt=d=>d.map(x=>x===INF?'INF':String(x)).join(' ')
const int=s=>{assert.match(s,/^-?\d+$/);const n=Number(s);assert.ok(Number.isSafeInteger(n));return n}
function graph(n,edges,und=false){
 const adj=Array.from({length:n},()=>[])
 for(const [u,v,w] of edges){adj[u].push([v,w]);if(und)adj[v].push([u,w])}
 return adj
}
// Queue-based label correction; used only for nonnegative graphs or guaranteed DAGs.
function labels(adj,s){
 const d=Array(adj.length).fill(INF),queued=new Uint8Array(adj.length)
 const q=[s];d[s]=0;queued[s]=1
 for(let i=0;i<q.length;i++){
  const u=q[i];queued[u]=0
  for(const [v,w] of adj[u])if(d[u]+w<d[v]){
   d[v]=d[u]+w
   if(!queued[v]){queued[v]=1;q.push(v)}
  }
 }
 return d
}
function bounded(n,edges,s,steps){
 let d=Array(n).fill(INF);d[s]=0
 for(let i=0;i<steps;i++){
  const next=d.slice()
  for(const [u,v,w] of edges)if(d[u]!==INF)next[v]=Math.min(next[v],d[u]+w)
  if(next.every((x,j)=>x===d[j]))return d
  d=next
 }
 return d
}
function neighbors(u,r,c,eight=false){
 const x=Math.floor(u/c),y=u%c,out=[]
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if((a||b)&&(eight||Math.abs(a)+Math.abs(b)===1)){
  const i=x+a,j=y+b
  if(i>=0&&j>=0&&i<r&&j<c)out.push([i*c+j,a+b>0])
 }
 return out
}
function gridOracle(i,t){
 const r=int(t[0]),c=i===5?r:int(t[1]),a=t.slice(i===5?1:2).map(int),N=r*c
 assert.ok(r>=1&&c>=1&&r<=200&&c<=200&&a.length===N)
 assert.ok(a.every(v=>v>=0&&v<=(i===5?1:1e9)))
 if(i===5){
  if(a[0]||a[N-1])return '-1'
  const d=Array(N).fill(-1),q=[0];d[0]=1
  for(let j=0;j<q.length;j++)for(const [v] of neighbors(q[j],r,c,true))if(!a[v]&&d[v]<0){d[v]=d[q[j]]+1;q.push(v)}
  return String(d[N-1])
 }
 if(i===6){
  // Threshold reachability binary search avoids minimax priority queue.
  let lo=0,hi=1e9
  while(lo<hi){
   const mid=Math.floor((lo+hi)/2),q=[0],seen=new Uint8Array(N);seen[0]=1
   for(let j=0;j<q.length;j++)for(const [v] of neighbors(q[j],r,c))if(!seen[v]&&Math.abs(a[q[j]]-a[v])<=mid){seen[v]=1;q.push(v)}
   if(seen[N-1])hi=mid;else lo=mid+1
  }
  return String(lo)
 }
 // Explicit directed two-parity state graph, queue-based label correction.
 const adj=Array.from({length:N*2},()=>[])
 for(let u=0;u<N;u++)for(let p=0;p<2;p++){
  adj[2*u+p].push([2*u+(p^1),a[u]])
  for(const [v,forward] of neighbors(u,r,c)){
   const base=(Math.floor(v/c)+1)*(v%c+1)
   adj[2*u+p].push([2*v+(p^1),base+((p===1)===forward?0:a[u])])
  }
 }
 const d=labels(adj,1)
 return String(1+Math.min(d[2*N-2],d[2*N-1]))
}
function oracle(i,input){
 const t=input.trim().split(/\s+/)
 if([5,6,14].includes(i))return gridOracle(i,t)
 if(i===10){
  const [n,s,z]=t.slice(0,3).map(int),a=t.slice(3).map(int)
  assert.ok(n<=100&&n===a.length&&s>=0&&s<1000&&z>=0&&z<1000&&a.every(v=>v>=0&&v<=1e9))
  const seen=new Set([s]);let layer=[s],steps=0
  while(layer.length){
   if(layer.includes(z))return String(steps)
   const next=[]
   for(const u of layer)for(const x of a){const v=u*x%1000;if(!seen.has(v)){seen.add(v);next.push(v)}}
   layer=next;steps++
  }
  return '-1'
 }
 if(i===12){
  const n=int(t[0]);assert.ok(n>=1&&n<=150&&t.length===1+n*n)
  const ed=[]
  for(let u=0;u<n;u++)for(let v=0;v<n;v++){
   const w=t[1+u*n+v];if(u===v)assert.equal(w,'0')
   if(w!=='INF'){const wt=int(w);assert.ok(Math.abs(wt)<=1e9);ed.push([u,v,wt])}
  }
  // Independent repeated dynamic programming by maximum edge count.
  return Array.from({length:n},(_,s)=>fmt(bounded(n,ed,s,n-1))).join(' | ')
 }
 const n=int(t[0]),m=int(t[1]),start=[0,4,9].includes(i)?2:i===7?5:3
 const one=[4,8].includes(i),und=[1,2,3,4,9,13].includes(i)
 const s=start>=3&&i!==13?int(t[2])-(one?1:0):0
 assert.ok(n>=1&&n<=([7,11].includes(i)?500:i===13?150:20000)&&m>=0&&m<=([7,11].includes(i)?10000:50000))
 assert.ok(s>=0&&s<n)
 const width=i===1?2:3;assert.equal(t.length,start+m*width)
 const ed=[],seen=new Set()
 for(let j=0;j<m;j++){
  const u=int(t[start+j*width])-(one?1:0),v=int(t[start+j*width+1])-(one?1:0),w=i===1?1:int(t[start+j*width+2])
  assert.ok(u>=0&&u<n&&v>=0&&v<n&&(i===11||u!==v))
  assert.ok(w<=1e9&&w>=([0,11].includes(i)?-1e9:[4,9].includes(i)?1:0))
  const key=und?Math.min(u,v)*n+Math.max(u,v):u*n+v;assert.ok(!seen.has(key));seen.add(key);ed.push([u,v,w])
 }
 if(i===7){
  const z=int(t[3]),k=int(t[4]);assert.ok(z>=0&&z<n&&k>=0&&k<=500)
  const d=bounded(n,ed,s,k+1)
  return String(d[z]===INF?-1:d[z])
 }
 if(i===11){
  const d=bounded(n,ed,s,n-1)
  return ed.some(([u,v,w])=>d[u]!==INF&&d[u]+w<d[v])?'NEGATIVE CYCLE':fmt(d)
 }
 const adj=graph(n,ed,und)
 if(i===13){
  const threshold=int(t[2]);assert.ok(threshold>=0&&threshold<=1e12)
  let best=-1,min=n+1
  for(let u=0;u<n;u++){
   const count=labels(adj,u).filter((x,v)=>v!==u&&x<=threshold).length
   if(count<=min){min=count;best=u}
  }
  return String(best)
 }
 if(i===4){
  const d=labels(adj,n-1)
  if(d[0]===INF)return '-1'
  const path=[0]
  while(path.at(-1)!==n-1){
   const u=path.at(-1)
   const v=Math.min(...adj[u].filter(([v,w])=>d[u]===d[v]+w).map(([v])=>v))
   assert.ok(Number.isFinite(v)&&d[v]<d[u]);path.push(v)
  }
  return path.map(x=>x+1).join(' ')
 }
 const d=labels(adj,s)
 if(i===1)return d.map(x=>x===INF?-1:x).join(' ')
 if(i===8)return String(d.includes(INF)?-1:Math.max(...d))
 if(i===9){
  const ways=Array(n).fill(0n);ways[0]=1n
  // Count using shortest-path DAG after computing all distances.
  for(const u of Array.from({length:n},(_,i)=>i).sort((a,b)=>d[a]-d[b])){
   if(d[u]===INF)break
   for(const [v,w] of adj[u])if(d[u]+w===d[v])ways[v]+=ways[u]
  }
  return String(ways[n-1]%1000000007n)
 }
 return fmt(d)
}
test('All 2,458 samples and fixtures agree with independent shortest-path and grid oracles',()=>{
 let count=0
 for(let i=0;i<data.problems.length;i++){
  const p=data.problems[i],seen=new Set()
  for(const s of [...p.samples,...extra[p.id]]){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(oracle(i,s.input),s.expected,p.id),p.id+' fixture '+count)
   count++
  }
 }
 assert.equal(count,2458)
})
