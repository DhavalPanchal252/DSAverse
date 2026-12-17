import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json')
test('Graphs Part 2: all 22 BFS/DFS source files mapped exactly once, 11 complete new lessons',()=>{
 assert.equal(data.problems.length,11);assert.equal(sources.length,11)
 assert.ok(sources.every(s=>/^[a-f0-9]{40}$/.test(s.sha)))
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 const all=Object.values(editorials).filter(e=>e.module==='graphs'&&e.sourcePath?.startsWith('18_Graphs/1_BFS_DFS/'))
 assert.equal(all.length,22);assert.equal(new Set(all.map(e=>e.sourcePath)).size,22)
 assert.equal(all.filter(e=>/^18_Graphs\/1_BFS_DFS\/(?:1[2-9]|2[0-2])_/.test(e.sourcePath)).length,11)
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
const rows=(a,r,c)=>r*c?Array.from({length:r},(_,i)=>fmt(a.slice(i*c,(i+1)*c))).join(' | '):'EMPTY'
function int(s){assert.match(s,/^-?\d+$/);const n=Number(s);assert.ok(Number.isSafeInteger(n));return n}
function graph(tokens,directed,reverse=false){
 const [n,m]=tokens.slice(0,2).map(int);assert.ok(n>=0&&n<=20000&&m>=0&&m<=50000)
 assert.equal(tokens.length,2+2*m)
 const adj=Array.from({length:n},()=>[]),rev=Array.from({length:n},()=>[]),seen=new Set()
 for(let i=0;i<m;i++){
  let u=int(tokens[2+2*i]),v=int(tokens[3+2*i]);assert.ok(u>=0&&u<n&&v>=0&&v<n&&(directed||u!==v))
  if(reverse)[u,v]=[v,u]
  const k=directed?u*n+v:Math.min(u,v)*n+Math.max(u,v);assert.ok(!seen.has(k));seen.add(k)
  adj[u].push(v);rev[v].push(u);if(!directed){adj[v].push(u);rev[u].push(v)}
 }
 return {n,m,adj,rev}
}
function countComponents(adj){
 let count=0;const seen=new Set()
 for(let u=0;u<adj.length;u++)if(!seen.has(u)){
  count++;const queue=[u];seen.add(u)
  for(let i=0;i<queue.length;i++)for(const v of adj[queue[i]])if(!seen.has(v)){seen.add(v);queue.push(v)}
 }
 return count
}
function topologicalCount(adj,rev){
 const inDegree=rev.map(a=>a.length),q=[]
 for(let u=0;u<adj.length;u++)if(!inDegree[u])q.push(u)
 for(let i=0;i<q.length;i++)for(const v of adj[q[i]])if(--inDegree[v]===0)q.push(v)
 return q.length
}
function neighbors(p,r,c){
 const x=Math.floor(p/c),y=p%c,out=[]
 if(x)out.push(p-c);if(y)out.push(p-1);if(x+1<r)out.push(p+c);if(y+1<c)out.push(p+1)
 return out
}
function wordOracle(tokens,all){
 const [start,end,ns,...words]=tokens,n=int(ns)
 assert.equal(words.length,n);assert.ok(n>=0&&n<=(all?200:2000))
 assert.ok(start.length>=1&&start.length<=(all?8:10))
 assert.ok([start,end,...words].every(w=>w.length===start.length&&/^[a-z]+$/.test(w)))
 if(start===end)return all?start:'1'
 if(!words.includes(end))return all?'EMPTY':'0'
 const a=[...new Set([start,...words])].sort(),ids=new Map(a.map((w,i)=>[w,i])),s=ids.get(start),t=ids.get(end)
 // Explicit pairwise Hamming adjacency (as opposed to mutation-generated neighbors).
 const adj=Array.from({length:a.length},()=>[])
 for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){
  let diff=0
  for(let k=0;k<start.length;k++)if(a[i][k]!==a[j][k])diff++
  if(diff===1){adj[i].push(j);adj[j].push(i)}
 }
 function distance(root){
  const d=Array(a.length).fill(-1),q=[root];d[root]=0
  for(let j=0;j<q.length;j++)for(const v of adj[q[j]])if(d[v]===-1){d[v]=d[q[j]]+1;q.push(v)}
  return d
 }
 const d=distance(s);if(d[t]<0)return all?'EMPTY':'0'
 if(!all)return String(d[t]+1)
 const back=distance(t),paths=[],work=[[s]]
 while(work.length){
  const p=work.pop(),u=p.at(-1)
  if(u===t){paths.push(p.map(i=>a[i]).join(' '));continue}
  for(const v of adj[u])if(d[v]===d[u]+1&&back[v]>=0&&d[v]+back[v]===d[t])work.push([...p,v])
 }
 paths.sort();assert.ok(paths.reduce((n,p)=>n+p.split(' ').length,0)<=50000)
 assert.equal(new Set(paths).size,paths.length)
 return paths.join(' | ')||'EMPTY'
}
function oracle(id,input){
 const tok=input.trim().split(/\s+/)
 if(id.startsWith('graph-word-ladder-'))return wordOracle(tok,id.endsWith('-2'))
 if(['graph-undirected-cycle-dfs','graph-bipartite','graph-directed-cycle-dfs','graph-course-schedule-dfs','graph-safe-states-dfs'].includes(id)){
  const directed=!['graph-undirected-cycle-dfs','graph-bipartite'].includes(id)
  const {n,m,adj,rev}=graph(tok,directed,id==='graph-course-schedule-dfs')
  if(id==='graph-undirected-cycle-dfs')return m>n-countComponents(adj)?'YES':'NO'
  if(id==='graph-bipartite'){
   const color=Array(n).fill(-1)
   for(let u=0;u<n;u++)if(color[u]<0){
    const q=[u];color[u]=0
    for(let i=0;i<q.length;i++)for(const v of adj[q[i]]){
     if(color[v]<0){color[v]=1-color[q[i]];q.push(v)}
     else if(color[v]===color[q[i]])return 'NO'
    }
   }
   return 'YES'
  }
  if(id==='graph-directed-cycle-dfs')return topologicalCount(adj,rev)<n?'YES':'NO'
  if(id==='graph-course-schedule-dfs')return topologicalCount(adj,rev)===n?'YES':'NO'
  // Reverse terminal elimination, independent of four-state cursor DFS.
  const deg=adj.map(a=>a.length),q=[]
  for(let i=0;i<n;i++)if(!deg[i])q.push(i)
  for(let i=0;i<q.length;i++)for(const v of rev[q[i]])if(--deg[v]===0)q.push(v)
  return fmt(q.sort((a,b)=>a-b))
 }
 const [r,c]=tok.slice(0,2).map(int),n=r*c
 assert.ok(r>=0&&c>=0&&r<=20000&&c<=20000&&n<=40000);assert.equal(tok.length,n+2)
 let land=id==='graph-surrounded-regions'?'O':id==='graph-distinct-islands'?'L':'1'
 const valid=id==='graph-surrounded-regions'?['O','X']:id==='graph-distinct-islands'?['L','W']:['0','1']
 const cells=tok.slice(2);assert.ok(cells.every(x=>valid.includes(x)))
 if(id==='graph-zero-one-matrix'){
  // Brute Manhattan distances on small grids; directional DP on stress grids.
  if(n<=256){
   const zeros=[];for(let i=0;i<n;i++)if(cells[i]==='0')zeros.push(i)
   const d=cells.map((_,p)=>zeros.length?Math.min(...zeros.map(q=>Math.abs(Math.floor(p/c)-Math.floor(q/c))+Math.abs(p%c-q%c))):-1)
   return rows(d,r,c)
  }
  const inf=r+c+1,d=cells.map(x=>x==='0'?0:inf)
  for(let i=0;i<n;i++){
   if(i>=c)d[i]=Math.min(d[i],d[i-c]+1)
   if(i%c)d[i]=Math.min(d[i],d[i-1]+1)
  }
  for(let i=n-1;i>=0;i--){
   if(i+c<n)d[i]=Math.min(d[i],d[i+c]+1)
   if(i%c<c-1)d[i]=Math.min(d[i],d[i+1]+1)
  }
  return rows(d.map(x=>x<inf?x:-1),r,c)
 }
 // Discover each component separately via a queue, test boundary contact and normalize its bounding-box origin.
 const seen=new Set(),signatures=new Set(),out=[...cells];let enclaves=0
 for(let p=0;p<n;p++)if(cells[p]===land&&!seen.has(p)){
  const q=[p];seen.add(p);let border=false,minx=r,miny=c
  for(let i=0;i<q.length;i++){
   const u=q[i],x=Math.floor(u/c),y=u%c
   minx=Math.min(minx,x);miny=Math.min(miny,y)
   border||=x===0||x===r-1||y===0||y===c-1
   for(const v of neighbors(u,r,c))if(cells[v]===land&&!seen.has(v)){seen.add(v);q.push(v)}
  }
  if(!border){enclaves+=q.length;for(const u of q)out[u]='X'}
  signatures.add(q.map(u=>[Math.floor(u/c)-minx,u%c-miny]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(v=>v.join(',')).join(';'))
 }
 if(id==='graph-surrounded-regions')return rows(out,r,c)
 if(id==='graph-enclaves')return String(enclaves)
 if(id==='graph-distinct-islands')return String(signatures.size)
 throw Error(id)
}
test('Independent component, topological, distance and explicit word-graph oracles match all 5,890 fixtures',()=>{
 let count=0
 for(const p of data.problems){
  const seen=new Set()
  for(const s of [...p.samples,...extra[p.id]]){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(oracle(p.id,s.input),s.expected,p.id),p.id+' fixture '+count)
   count++
  }
 }
 assert.equal(count,5890)
})
