import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json')
test('Graphs Part 5: eleven exact source mappings and 55 graph lessons',()=>{
 assert.equal(data.problems.length,11);assert.equal(sources.length,11)
 assert.ok(sources.every(s=>/^[a-f0-9]{40}$/.test(s.sha)))
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 const all=Object.values(editorials).filter(e=>e.module==='graphs'&&e.sourcePath?.startsWith('18_Graphs/'))
 assert.ok(all.length>=55);assert.equal(new Set(all.map(e=>e.sourcePath)).size,all.length)
 for(const [prefix,count] of [['1_BFS_DFS',22],['2_Toplogical_sort',7],['3_Shortest_Path',15],['4_MST_DSU',11]])assert.equal(all.filter(e=>e.sourcePath.startsWith('18_Graphs/'+prefix+'/')).length,count)
 for(const p of data.problems){
  const e=editorials[p.id]
  assert.deepEqual(e,data.editorials[p.id]);assert.deepEqual(problems.find(x=>x.id===p.id),p)
  assert.equal(problemForSource(e.sourcePath)?.id,p.id);assert.equal(p.samples.length,3)
  assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.length>=2&&e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3&&p.starter.includes('TODO'))
 }
})
const int=s=>{assert.match(s,/^-?\d+$/);const n=Number(s);assert.ok(Number.isSafeInteger(n));return n}
const fmt=a=>a.length?a.join(' '):'EMPTY'
function groups(n,edges){
 const adj=Array.from({length:n},()=>[]),seen=new Uint8Array(n),res=[]
 for(const [u,v] of edges){adj[u].push(v);adj[v].push(u)}
 for(let u=0;u<n;u++)if(!seen[u]){
  const q=[u];seen[u]=1
  for(let i=0;i<q.length;i++)for(const v of adj[q[i]])if(!seen[v]){seen[v]=1;q.push(v)}
  res.push(q)
 }
 return res
}
// Negative parent entries encode component size. Full iterative compression.
class UF{
 constructor(n){this.p=new Int32Array(n);this.p.fill(-1)}
 root(u){let r=u;while(this.p[r]>=0)r=this.p[r];while(u!==r){const v=this.p[u];this.p[u]=r;u=v}return r}
 unite(u,v){u=this.root(u);v=this.root(v);if(u===v)return false
  if(this.p[u]>this.p[v])[u,v]=[v,u]
  this.p[u]+=this.p[v];this.p[v]=u;return true
 }
 count(u){return -this.p[this.root(u)]}
}
function mst(n,ed){
 // Boruvka: independently find minimum outgoing edge for every remaining component.
 const uf=new UF(n);let components=n,total=0
 while(components>1){
  const best=new Map()
  for(const e of ed){
   const [u,v,w]=e,a=uf.root(u),b=uf.root(v)
   if(a===b)continue
   for(const r of [a,b])if(!best.has(r)||w<best.get(r)[2])best.set(r,e)
  }
  if(!best.size)return 'IMPOSSIBLE'
  let changed=false
  for(const [u,v,w] of best.values())if(uf.unite(u,v)){--components;total+=w;changed=true}
  assert.ok(changed)
 }
 return String(total)
}
function neighbors(u,r,c){
 const x=Math.floor(u/c),y=u%c,out=[]
 if(x>0)out.push(u-c);if(x+1<r)out.push(u+c)
 if(y>0)out.push(u-1);if(y+1<c)out.push(u+1)
 return out
}
function label(r,c,land){
 const n=r*c,id=new Int32Array(n);id.fill(-1);const size=[]
 for(let s=0;s<n;s++)if(land[s]&&id[s]<0){
  const q=[s],k=size.length;id[s]=k
  for(let i=0;i<q.length;i++)for(const v of neighbors(q[i],r,c))if(land[v]&&id[v]<0){id[v]=k;q.push(v)}
  size.push(q.length)
 }
 return {id,size}
}
function oracle(i,input){
 const t=input.trim().split(/\s+/)
 if(i===0||i===3||i===5){
  const [n,m]=t.slice(0,2).map(int),width=i===5?2:3,ed=[],keys=new Set()
  assert.ok(n>=1&&n<=(i===5?100000:20000)&&m>=0&&m<=(i===5?200000:50000))
  assert.equal(t.length,2+width*m)
  for(let j=0;j<m;j++){
   const u=int(t[2+j*width]),v=int(t[3+j*width]),w=i===5?0:int(t[4+j*width]);assert.ok(u>=0&&v>=0&&u<n&&v<n&&u!==v&&Math.abs(w)<=1e9)
   const key=Math.min(u,v)*n+Math.max(u,v);assert.ok(!keys.has(key));keys.add(key);ed.push([u,v,w])
  }
  if(i===5)return String(m<n-1?-1:groups(n,ed).length-1)
  return mst(n,ed)
 }
 if(i===1||i===2){
  const [n,q]=t.slice(0,2).map(int);assert.ok(n>=1&&n<=100000&&q>=0&&q<=200000)
  const uf=new UF(n),out=[];let p=2
  for(let j=0;j<q;j++){
   const op=t[p++],u=int(t[p++]);assert.ok(u>=0&&u<n)
   if(op==='S'){assert.equal(i,2);out.push(uf.count(u));continue}
   assert.ok(op==='Q'||op==='U');const v=int(t[p++]);assert.ok(v>=0&&v<n)
   if(op==='U')uf.unite(u,v);else out.push(uf.root(u)===uf.root(v)?'YES':'NO')
  }
  assert.equal(p,t.length);return fmt(out)
 }
 if(i===4){
  const n=int(t[0]);assert.ok(n>=0&&n<=500);assert.equal(t.length,1+n*n)
  const ed=[]
  for(let u=0;u<n;u++)for(let v=0;v<n;v++){
   const a=int(t[1+u*n+v]);assert.ok(a===0||a===1)
   if(u===v)assert.equal(a,1);assert.equal(t[1+v*n+u],t[1+u*n+v])
   if(v>u&&a)ed.push([u,v])
  }
  return String(groups(n,ed).length)
 }
 if(i===6){
  const n=int(t[0]);assert.ok(n>=0&&n<=10000)
  const names=[],emails=[],emailIndices=new Map(),ownerNames=new Map(),uf=new UF(n)
  let p=1,total=0
  for(let j=0;j<n;j++){
   const name=t[p++],k=int(t[p++]);assert.ok(/^[A-Za-z0-9._@+\-]{1,80}$/.test(name)&&k>=1&&k<=100)
   names.push(name);const row=[]
   for(let l=0;l<k;l++){
    const e=t[p++];assert.ok(/^[A-Za-z0-9._@+\-]{1,80}$/.test(e));row.push(e)
    if(emailIndices.has(e)){assert.equal(ownerNames.get(e),name);uf.unite(emailIndices.get(e),j)}
    else{emailIndices.set(e,j);ownerNames.set(e,name)}
   }
   total+=k;emails.push(row)
  }
  assert.equal(p,t.length);assert.ok(total<=50000)
  const merged=new Map()
  for(let j=0;j<n;j++){
   const r=uf.root(j);if(!merged.has(r))merged.set(r,new Set())
   assert.equal(names[j],names[r]);for(const e of emails[j])merged.get(r).add(e)
  }
  return [...merged].map(([r,es])=>[names[r],...[...es].sort()].join(' ')).sort().join(' | ')||'EMPTY'
 }
 if(i===7){
  const [r,c,q]=t.slice(0,3).map(int),land=new Uint8Array(r*c),out=[]
  assert.ok(r>=1&&c>=1&&r<=500&&c<=500&&q>=0&&q<=200000&&r*c<=250000)
  assert.equal(t.length,3+2*q)
  for(let j=0;j<q;j++){
   const x=int(t[3+2*j]),y=int(t[4+2*j]);assert.ok(x>=0&&y>=0&&x<r&&y<c)
   land[x*c+y]=1;out.push(label(r,c,land).size.length)
  }
  return fmt(out)
 }
 if(i===9){
  const n=int(t[0]),seen=new Set(),rows=new Map(),cols=new Map(),coords=[]
  assert.ok(n>=0&&n<=20000);assert.equal(t.length,1+2*n)
  // Traverse row-to-column bipartite graph using sparse maps and tagged labels.
  for(let j=0;j<n;j++){
   const r=int(t[1+2*j]),c=int(t[2+2*j]);assert.ok(r>=0&&c>=0&&r<=1e9&&c<=1e9)
   const key=r+','+c;assert.ok(!seen.has(key));seen.add(key)
   if(!rows.has(r))rows.set(r,[]);if(!cols.has(c))cols.set(c,[])
   rows.get(r).push(c);cols.get(c).push(r);coords.push([r,c])
  }
  const visitedRows=new Set(),visitedCols=new Set();let count=0
  for(const [r] of coords)if(!visitedRows.has(r)){
   count++;const q=[[0,r]];visitedRows.add(r)
   for(let j=0;j<q.length;j++){
    const [kind,u]=q[j]
    const next=kind?cols.get(u):rows.get(u),visited=kind?visitedRows:visitedCols
    for(const v of next)if(!visited.has(v)){visited.add(v);q.push([kind^1,v])}
   }
  }
  return String(n-count)
 }
 const n=int(t[0]),vals=t.slice(1).map(int);assert.ok(n>=1&&n<=200&&vals.length===n*n)
 if(i===8){
  assert.ok(vals.every(v=>v===0||v===1))
  const {id,size}=label(n,n,vals);let best=0
  for(const v of size)best=Math.max(best,v)
  for(let u=0;u<vals.length;u++)if(!vals[u]){
   const ids=new Set(neighbors(u,n,n).map(v=>id[v]).filter(v=>v>=0))
   best=Math.max(best,1+[...ids].reduce((s,v)=>s+size[v],0))
  }
  return String(best)
 }
 assert.equal(i,10);assert.ok(vals.every(v=>v>=0&&v<=1e9))
 // Binary search on unique elevations and BFS reachability rather than activation DSU.
 const levels=[...new Set(vals)].sort((a,b)=>a-b);let lo=0,hi=levels.length-1
 while(lo<hi){
  const mid=Math.floor((lo+hi)/2),level=levels[mid],land=vals.map(v=>v<=level),seen=new Uint8Array(vals.length),q=[]
  if(land[0]){q.push(0);seen[0]=1}
  for(let j=0;j<q.length;j++)for(const v of neighbors(q[j],n,n))if(!seen[v]&&land[v]){seen[v]=1;q.push(v)}
  if(seen.at(-1))hi=mid;else lo=mid+1
 }
 return String(levels[lo])
}
test('All 2,503 samples and fixtures agree with independent MST/connectivity/grid oracles',()=>{
 let count=0
 for(let i=0;i<data.problems.length;i++){
  const p=data.problems[i],seen=new Set()
  for(const s of [...p.samples,...extra[p.id]]){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(oracle(i,s.input),s.expected,p.id),p.id+' fixture '+count);count++
  }
 }
 assert.equal(count,2503)
})
