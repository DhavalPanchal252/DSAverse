import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json')
test('Graphs Part 3: all seven topological source files map exactly once and prior traversal lessons remain',()=>{
 assert.equal(data.problems.length,7);assert.equal(sources.length,7)
 assert.ok(sources.every(s=>/^[a-f0-9]{40}$/.test(s.sha)))
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 const all=Object.values(editorials).filter(e=>e.module==='graphs'&&e.sourcePath?.startsWith('18_Graphs/'))
 assert.ok(all.length>=29);assert.equal(new Set(all.map(e=>e.sourcePath)).size,all.length)
 assert.equal(all.filter(e=>e.sourcePath.startsWith('18_Graphs/1_BFS_DFS/')).length,22)
 assert.equal(all.filter(e=>e.sourcePath.startsWith('18_Graphs/2_Toplogical_sort/')).length,7)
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
const int=s=>{assert.match(s,/^\d+$/);const n=Number(s);assert.ok(Number.isSafeInteger(n));return n}
function parseGraph(tok,course){
 const [n,m]=tok.slice(0,2).map(int);assert.ok(n<=20000&&m<=50000);assert.equal(tok.length,2+2*m)
 const adj=Array.from({length:n},()=>[]),rev=Array.from({length:n},()=>[]),seen=new Set()
 for(let i=0;i<m;i++){
  let u=int(tok[2+2*i]),v=int(tok[3+2*i]);assert.ok(u<n&&v<n)
  if(course)[u,v]=[v,u]
  const key=u*n+v;assert.ok(!seen.has(key));seen.add(key);adj[u].push(v);rev[v].push(u)
 }
 return {n,adj,rev}
}
// Event stack: entering a gray vertex is a back edge; a negative event finishes a vertex.
function dfsOrder(adj){
 const state=new Uint8Array(adj.length),finish=[]
 for(let root=0;root<adj.length;root++)if(!state[root]){
  const stack=[root]
  while(stack.length){
   const event=stack.pop()
   if(event<0){const u=~event;state[u]=2;finish.push(u);continue}
   if(state[event]===2)continue
   if(state[event]===1)return null
   state[event]=1;stack.push(~event)
   for(let j=adj[event].length-1;j>=0;j--)stack.push(adj[event][j])
  }
 }
 return finish.reverse()
}
// Min-ready segment tree, different from the native priority queue.
function smallestOrder(adj,rev){
 const n=adj.length,degree=rev.map(v=>v.length),order=[]
 let base=1;while(base<n)base*=2
 const tree=new Int32Array(base*2);tree.fill(n)
 function update(u,value){
  let p=base+u;tree[p]=value
  while(p>1){p>>=1;tree[p]=Math.min(tree[p*2],tree[p*2+1])}
 }
 for(let u=0;u<n;u++)if(!degree[u])update(u,u)
 while(tree[1]<n){
  const u=tree[1];order.push(u);update(u,n)
  for(const v of adj[u])if(--degree[v]===0)update(v,v)
 }
 return order.length===n?order:null
}
function safeOrder(adj,rev){
 const n=adj.length
 if(n<=24){
  // Boolean transitive closure: a vertex is unsafe iff it can reach a cycle.
  const reach=adj.map(a=>{const r=Array(n).fill(false);for(const v of a)r[v]=true;return r})
  for(let k=0;k<n;k++)for(let i=0;i<n;i++)if(reach[i][k])for(let j=0;j<n;j++)reach[i][j]||=reach[k][j]
  return Array.from({length:n},(_,i)=>i).filter(u=>!reach[u].some((yes,v)=>yes&&reach[v][v]))
 }
 // Reverse fixed-point elimination for large stress graphs.
 const left=adj.map(x=>x.length),q=[]
 for(let u=0;u<n;u++)if(!left[u])q.push(u)
 for(let i=0;i<q.length;i++)for(const v of rev[q[i]])if(--left[v]===0)q.push(v)
 return q.sort((a,b)=>a-b)
}
function alienOracle(tok){
 const n=int(tok[0]),words=tok.slice(1)
 assert.ok(n<=10000&&n===words.length)
 assert.ok(words.every(w=>/^[a-z]{1,100}$/.test(w)))
 assert.ok(words.reduce((s,w)=>s+w.length,0)<=100000)
 const chars=[...new Set(words.join(''))].sort();if(!chars.length)return 'EMPTY'
 function valid(order){
  const rank=new Map([...order].map((c,i)=>[c,i]))
  for(let i=1;i<words.length;i++){
   const a=words[i-1],b=words[i];let j=0
   while(j<a.length&&j<b.length&&a[j]===b[j])j++
   if(j===b.length&&j<a.length)return false
   if(j<a.length&&j<b.length&&rank.get(a[j])>rank.get(b[j]))return false
  }
  return true
 }
 // Exhaustive order search for small alphabets, using complete dictionary comparisons.
 if(chars.length<=7){
  function find(prefix,remaining){
   if(!remaining.length)return valid(prefix)?prefix:null
   for(let i=0;i<remaining.length;i++){
    const r=find(prefix+remaining[i],remaining.filter((_,j)=>j!==i));if(r!==null)return r
   }
   return null
  }
  return find('',chars)??'IMPOSSIBLE'
 }
 // Infer dependency sets, then scan alphabet instead of using a heap.
 const dep=new Map(chars.map(c=>[c,new Set()]))
 for(let i=1;i<words.length;i++){
  const a=words[i-1],b=words[i];let j=0
  while(j<a.length&&j<b.length&&a[j]===b[j])j++
  if(j===b.length&&a.length>b.length)return 'IMPOSSIBLE'
  if(j<a.length&&j<b.length)dep.get(b[j]).add(a[j])
 }
 let result=''
 while(result.length<chars.length){
  const c=chars.find(x=>!result.includes(x)&&[...dep.get(x)].every(y=>result.includes(y)))
  if(!c)return 'IMPOSSIBLE'
  result+=c
 }
 assert.ok(valid(result));return result
}
function oracle(id,input){
 const tok=input.trim().split(/\s+/)
 if(id==='graph-alien-dictionary')return alienOracle(tok)
 const {adj,rev}=parseGraph(tok,id.startsWith('graph-course-schedule'))
 if(id==='graph-safe-states-bfs')return fmt(safeOrder(adj,rev))
 const dfs=dfsOrder(adj)
 if(id==='graph-directed-cycle-bfs')return dfs===null?'YES':'NO'
 if(id==='graph-course-schedule-bfs')return dfs===null?'NO':'YES'
 const result=id==='graph-topological-dfs'?dfs:smallestOrder(adj,rev)
 if(result===null)return 'IMPOSSIBLE'
 const pos=new Map(result.map((u,i)=>[u,i]));assert.equal(pos.size,adj.length)
 for(let u=0;u<adj.length;u++)for(const v of adj[u])assert.ok(pos.get(u)<pos.get(v))
 return fmt(result)
}
test('All 4,551 examples and extra cases match independent graph and dictionary oracles',()=>{
 let count=0
 for(const p of data.problems){
  const seen=new Set()
  for(const s of [...p.samples,...extra[p.id]]){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(oracle(p.id,s.input),s.expected,p.id),p.id+' fixture '+count)
   count++
  }
 }
 assert.equal(count,4551)
})
