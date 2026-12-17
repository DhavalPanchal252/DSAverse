import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
registerHooks({resolve(specifier,context,next){if(context.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(specifier))return next(specifier+'.ts',context);return next(specifier,context)}})
const {buildSheet,stats}=await import('../../apps/web/src/roadmap/model.ts')
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json'),allSources=read('./all-graph-source-map.json')
test('Graphs complete: all 58 original source paths map exactly once and appear as practice-ready roadmap rows',()=>{
 assert.equal(data.problems.length,3);assert.equal(sources.length,3);assert.equal(allSources.length,58)
 assert.equal(new Set(allSources.map(s=>s.path)).size,58)
 assert.ok(allSources.every(s=>/^[a-f0-9]{40}$/.test(s.sha)))
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 const all=Object.values(editorials).filter(e=>e.module==='graphs'&&e.sourcePath?.startsWith('18_Graphs/'))
 assert.equal(all.length,58);assert.deepEqual(all.map(e=>e.sourcePath).sort(),allSources.map(e=>e.path).sort())
 for(const [prefix,count] of [['1_BFS_DFS',22],['2_Toplogical_sort',7],['3_Shortest_Path',15],['4_MST_DSU',11],['5_Other_Algo',3]])assert.equal(all.filter(e=>e.sourcePath.startsWith('18_Graphs/'+prefix+'/')).length,count)
 for(const s of allSources)assert.ok(problemForSource(s.path)?.id)
 const rows=buildSheet(allSources.map((s,i)=>({module:'graphs',path:s.path,id:String(i+1).padStart(24,'0'),title:s.path.split('/').at(-1),bytes:100,lines:10}))).find(m=>m.module.slug==='graphs').rows
 assert.equal(rows.length,58);assert.equal(rows.filter(r=>r.source&&r.problemId).length,58)
 assert.deepEqual(stats(rows,{}),{total:58,done:0,ready:58,bookmarks:0})
 for(const p of data.problems){
  const e=editorials[p.id];assert.deepEqual(e,data.editorials[p.id]);assert.deepEqual(problems.find(x=>x.id===p.id),p)
  assert.equal(problemForSource(e.sourcePath)?.id,p.id);assert.equal(p.samples.length,3)
  assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.length>=2&&e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3&&p.starter.includes('TODO'))
 }
})
const int=s=>{assert.match(s,/^\d+$/);const n=Number(s);assert.ok(Number.isSafeInteger(n));return n}
function parse(input,directed){
 const t=input.trim().split(/\s+/),n=int(t[0]),m=int(t[1]),ed=[],keys=new Set()
 assert.ok(n<=20000&&m<=50000);assert.equal(t.length,2+2*m)
 for(let i=0;i<m;i++){
  const u=int(t[2+2*i]),v=int(t[3+2*i]);assert.ok(u<n&&v<n)
  if(directed){const k=u*n+v;assert.ok(!keys.has(k));keys.add(k)}
  ed.push([u,v])
 }
 return {n,ed}
}
function scc(n,ed){
 if(n<=25){
  // Warshall transitive closure, then count equivalence classes of mutual reachability.
  const reach=Array.from({length:n},(_,u)=>{const row=new Uint8Array(n);row[u]=1;return row})
  for(const [u,v] of ed)reach[u][v]=1
  for(let k=0;k<n;k++)for(let i=0;i<n;i++)if(reach[i][k])for(let j=0;j<n;j++)reach[i][j]|=reach[k][j]
  let count=0
  for(let u=0;u<n;u++)if(!reach[u].some((v,j)=>j<u&&v&&reach[j][u]))count++
  return String(count)
 }
 // Opposite-direction Kosaraju with independent enter/exit event stack.
 const adj=Array.from({length:n},()=>[]),rev=Array.from({length:n},()=>[])
 for(const [u,v] of ed){adj[u].push(v);rev[v].push(u)}
 let visited=new Uint8Array(n);const finish=[]
 for(let root=0;root<n;root++)if(!visited[root]){
  const stack=[root]
  while(stack.length){
   const u=stack.pop()
   if(u<0){finish.push(~u);continue}
   if(visited[u])continue
   visited[u]=1;stack.push(~u)
   for(let j=rev[u].length-1;j>=0;j--)if(!visited[rev[u][j]])stack.push(rev[u][j])
  }
 }
 visited=new Uint8Array(n);let count=0
 for(let j=finish.length-1;j>=0;j--){
  const u=finish[j];if(visited[u])continue
  count++;const queue=[u];visited[u]=1
  for(let i=0;i<queue.length;i++)for(const v of adj[queue[i]])if(!visited[v]){visited[v]=1;queue.push(v)}
 }
 return String(count)
}
function components(n,ed,skipEdge=-1,skipVertex=-1){
 const adj=Array.from({length:n},()=>[]),visited=new Uint8Array(n);let count=0
 for(let j=0;j<ed.length;j++){
  const [u,v]=ed[j];if(j===skipEdge||u===skipVertex||v===skipVertex)continue
  adj[u].push(v);adj[v].push(u)
 }
 if(skipVertex>=0)visited[skipVertex]=1
 for(let u=0;u<n;u++)if(!visited[u]){
  count++;const q=[u];visited[u]=1
  for(let i=0;i<q.length;i++)for(const v of adj[q[i]])if(!visited[v]){visited[v]=1;q.push(v)}
 }
 return count
}
function cuts(n,ed){
 if(n<=25){
  const original=components(n,ed)
  return {bridges:ed.filter((_,j)=>components(n,ed,j)>original),points:Array.from({length:n},(_,i)=>i).filter(u=>components(n,ed,-1,u)>original)}
 }
 // For large cases, use DFS postorder reduction with stack frames and back-edge tin.
 const adj=Array.from({length:n},()=>[])
 ed.forEach(([u,v],id)=>{adj[u].push([v,id]);adj[v].push([u,id])})
 const tin=new Int32Array(n);tin.fill(-1)
 const low=new Int32Array(n),cut=new Uint8Array(n),bridges=[];let timer=0
 for(let root=0;root<n;root++)if(tin[root]<0){
  const stack=[{u:root,parentEdge:-1,cursor:0,children:0}]
  tin[root]=low[root]=timer++
  while(stack.length){
   const f=stack.at(-1),u=f.u
   if(f.cursor===adj[u].length){
    stack.pop();const p=stack.at(-1)
    if(!p){if(f.children>1)cut[u]=1;continue}
    low[p.u]=Math.min(low[p.u],low[u])
    if(low[u]>tin[p.u])bridges.push([p.u,u])
    if(p.parentEdge>=0&&low[u]>=tin[p.u])cut[p.u]=1
   }else{
    const [v,id]=adj[u][f.cursor++]
    if(id===f.parentEdge)continue
    if(tin[v]<0){
     f.children++;tin[v]=low[v]=timer++;stack.push({u:v,parentEdge:id,cursor:0,children:0})
    }else low[u]=Math.min(low[u],tin[v])
   }
  }
 }
 return {bridges,points:Array.from({length:n},(_,i)=>i).filter(u=>cut[u])}
}
function oracle(i,input){
 const {n,ed}=parse(input,i===0)
 if(i===0)return scc(n,ed)
 const r=cuts(n,ed)
 if(i===1)return r.bridges.map(([u,v])=>[Math.min(u,v),Math.max(u,v)]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x.join(' ')).join(' | ')||'EMPTY'
 return r.points.join(' ')||'-1'
}
test('All 3,278 samples and extra fixtures agree with independent SCC/connectivity oracles',()=>{
 let count=0
 for(let i=0;i<data.problems.length;i++){
  const p=data.problems[i],seen=new Set()
  for(const s of [...p.samples,...extra[p.id]]){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(oracle(i,s.input),s.expected,p.id),p.id+' fixture '+count);count++
  }
 }
 assert.equal(count,3278)
})
