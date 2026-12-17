import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json')
test('Graphs Part 1: exact 11 source paths and complete installed lessons',()=>{
 assert.equal(data.problems.length,11);assert.equal(sources.length,11)
 assert.ok(sources.every(s=>/^[a-f0-9]{40}$/.test(s.sha)))
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 // Other graph subgroups and BFS/DFS files 12+ are added later.
 const known=Object.values(editorials).filter(e=>e.module==='graphs'&&/^18_Graphs\/1_BFS_DFS\/(?:[1-9]|10|11)_/.test(e.sourcePath??''))
 assert.equal(known.length,11);assert.equal(new Set(known.map(e=>e.sourcePath)).size,11)
 for(const p of data.problems){
  const e=editorials[p.id]
  assert.deepEqual(e,data.editorials[p.id]);assert.deepEqual(problems.find(x=>x.id===p.id),p)
  assert.equal(problemForSource(e.sourcePath)?.id,p.id)
  assert.equal(p.samples.length,3)
  assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.length>=2&&e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3)
  assert.ok(p.starter.includes('TODO'))
 }
})
const fmt=a=>a.length?a.join(' '):'EMPTY'
const group=a=>a.length?a.map(fmt).join(' | '):'EMPTY'
const ints=input=>input.trim().split(/\s+/).map(s=>{assert.match(s,/^-?\d+$/);const n=Number(s);assert.ok(Number.isSafeInteger(n));return n})
function parseGraph(a,base,maxN){
 const [n,m]=a;assert.ok(n>=0&&n<=maxN&&m>=0&&m<=50000&&m<=n*(n-1)/2)
 assert.equal(a.length,2+2*m)
 const adj=Array.from({length:n},()=>[]),keys=new Set()
 for(let i=0;i<m;i++){
  const u=a[2+2*i]-base,v=a[3+2*i]-base
  assert.ok(u>=0&&u<n&&v>=0&&v<n&&u!==v)
  const k=Math.min(u,v)*n+Math.max(u,v);assert.ok(!keys.has(k));keys.add(k)
  adj[u].push(v);adj[v].push(u)
 }
 return {n,m,adj}
}
// Independent traversal: recursive-preorder-equivalent work stack with marking at pop.
function components(adj,all){
 const seen=new Set(),groups=[]
 for(let root=0;root<(all?adj.length:Math.min(adj.length,1));root++){
  if(seen.has(root))continue
  const work=[root],result=[]
  while(work.length){
   const u=work.pop()
   if(seen.has(u))continue
   seen.add(u);result.push(u)
   for(let j=adj[u].length-1;j>=0;j--)if(!seen.has(adj[u][j]))work.push(adj[u][j])
  }
  groups.push(result)
 }
 return groups
}
function dsu(n){
 const parent=Array.from({length:n},(_,i)=>i),size=Array(n).fill(1)
 function find(x){while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x]}return x}
 function merge(x,y){
  x=find(x);y=find(y);if(x===y)return false
  if(size[x]<size[y])[x,y]=[y,x]
  parent[y]=x;size[x]+=size[y];return true
 }
 return {find,merge}
}
function grid(a,extra=0){
 const [r,c]=a,n=r*c
 assert.ok(r>=0&&c>=0&&r<=20000&&c<=20000&&n<=40000)
 assert.equal(a.length,2+n+extra)
 return {r,c,n,cells:a.slice(2,2+n),tail:a.slice(2+n)}
}
function neighbors(p,r,c){
 const i=Math.floor(p/c),j=p%c,out=[]
 if(i>0)out.push(p-c);if(j+1<c)out.push(p+1);if(i+1<r)out.push(p+c);if(j>0)out.push(p-1)
 return out
}
function oracle(id,input){
 const a=ints(input)
 if(['graph-adjacency-matrix','graph-adjacency-list','graph-bfs','graph-dfs','graph-connected-components','graph-undirected-cycle-bfs'].includes(id)){
  const base=id.startsWith('graph-adjacency')?1:0
  const {n,m,adj}=parseGraph(a,base,id==='graph-adjacency-matrix'?100:20000)
  if(id==='graph-adjacency-matrix')return group(adj.map(row=>{const set=new Set(row);return Array.from({length:n},(_,v)=>+set.has(v))}))
  if(id==='graph-adjacency-list')return adj.map((row,u)=>(u+1)+' -> '+fmt(row.map(v=>v+1))).join(' | ')||'EMPTY'
  if(id==='graph-dfs')return fmt(components(adj,false)[0]??[])
  if(id==='graph-connected-components')return group(components(adj,true))
  if(id==='graph-undirected-cycle-bfs')return m>n-components(adj,true).length?'YES':'NO'
  const seen=new Set(),out=[];let frontier=n?[0]:[]
  if(n)seen.add(0)
  while(frontier.length){
   const next=[]
   for(const u of frontier){
    out.push(u)
    for(const v of adj[u])if(!seen.has(v)){seen.add(v);next.push(v)}
   }
   frontier=next
  }
  return fmt(out)
 }
 if(id==='graph-provinces-dfs'){
  const n=a[0];assert.ok(n>=0&&n<=500);assert.equal(a.length,1+n*n)
  const uf=dsu(n);let count=n
  for(let i=0;i<n;i++){
   assert.equal(a[1+i*n+i],1)
   for(let j=i+1;j<n;j++){
    const x=a[1+i*n+j];assert.ok(x===0||x===1);assert.equal(x,a[1+j*n+i])
    if(x&&uf.merge(i,j))count--
   }
  }
  return String(count)
 }
 const {r,c,n,cells,tail}=grid(a,id==='graph-flood-fill'?3:0)
 if(id.startsWith('graph-islands-')){
  assert.ok(cells.every(v=>v===0||v===1))
  const uf=dsu(n);let count=cells.reduce((s,v)=>s+v,0)
  for(let p=0;p<n;p++)if(cells[p])for(const q of neighbors(p,r,c))if(q>p&&cells[q]&&uf.merge(p,q))count--
  return String(count)
 }
 if(id==='graph-flood-fill'){
  const [sr,sc,color]=tail;assert.ok(r>0&&c>0&&sr>=0&&sr<r&&sc>=0&&sc<c)
  assert.ok([...cells,color].every(v=>v>=-2147483648&&v<=2147483647))
  // Keep the original grid immutable; build connected component using BFS.
  const start=sr*c+sc,old=cells[start],vis=new Set([start]),q=[start]
  for(let j=0;j<q.length;j++)for(const v of neighbors(q[j],r,c))if(!vis.has(v)&&cells[v]===old){vis.add(v);q.push(v)}
  const rows=Array.from({length:r},(_,i)=>Array.from({length:c},(_,j)=>vis.has(i*c+j)?color:cells[i*c+j]))
  return group(rows)
 }
 if(id==='graph-rotten-oranges'){
  assert.ok(cells.every(v=>v===0||v===1||v===2))
  // A shortest arrival time from any initial rotten cell. Empty cells are blocked.
  const d=Array(n).fill(-1),q=[]
  for(let i=0;i<n;i++)if(cells[i]===2){d[i]=0;q.push(i)}
  for(let i=0;i<q.length;i++){
   const p=q[i]
   for(const v of neighbors(p,r,c))if(cells[v]&&d[v]===-1){d[v]=d[p]+1;q.push(v)}
  }
  let best=0
  for(let i=0;i<n;i++)if(cells[i]===1){if(d[i]<0)return '-1';best=Math.max(best,d[i])}
  return String(best)
 }
 throw Error(id)
}
test('Independent component, DSU, BFS frontier and grid-distance oracles agree with all 4,241 cases',()=>{
 let count=0
 for(const p of data.problems){
  const seen=new Set()
  for(const s of [...p.samples,...extra[p.id]]){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(oracle(p.id,s.input),s.expected,p.id),p.id+' fixture '+count)
   count++
  }
 }
 assert.equal(count,4241)
})
