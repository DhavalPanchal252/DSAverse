/** Optional native C++ smoke test: all 58 Graphs reference implementations, independent of original-source review. */
import { registerHooks } from 'node:module'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn } from 'node:child_process'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=new Map(problems.filter(p=>editorials[p.id].module==='graphs').map(p=>[p.id,p]))
import assert from 'node:assert/strict'
assert.equal(chosen.size,58)
const extra={}
function add(key,input,expected){
 const id='graph-'+key
 const p=chosen.get(id)
 assert.ok(p,id)
 const entries=extra[id]??(extra[id]=[])
 const prev=[...p.samples,...entries].find(s=>s.input.trim()===input.trim())
 if(prev)assert.equal(prev.expected,String(expected),id)
 else entries.push({input,expected:String(expected)})
}
const emit=(xs,empty='EMPTY')=>xs.length?xs.join(' '):empty
const pairs=xs=>xs.map(x=>x.join(' ')).join(' | ')||'EMPTY'
const rows=xs=>xs.map(x=>x.join(' ')).join('\n')+'\n'
const yes=v=>v?'YES':'NO'
const range=n=>Array.from({length:n},(_,i)=>i)
let seed=0x53316
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
function graph(n,edges,suffix=''){return n+' '+edges.length+suffix+'\n'+rows(edges)}
// Independent deletion and reachability checks on small graphs, including multigraphs.
function components(n,edges,skip=-1){
 const labels=range(n)
 for(const [a,b] of edges){
  if(a===skip||b===skip)continue
  const from=labels[b],to=labels[a]
  for(let i=0;i<n;i++)if(labels[i]===from)labels[i]=to
 }
 return new Set(labels).size-Number(skip>=0)
}
for(let trial=0;trial<32;trial++){
 const n=2+rnd(7),vs=range(n)
 const edges=vs.flatMap(i=>vs.filter(j=>j>i&&rnd(3)===0).map(j=>[i,j]))
 const text=graph(n,edges)
 const count=components(n,edges)
 for(const id of ['undirected-cycle-dfs','undirected-cycle-bfs'])add(id,text,yes(edges.length>n-count))
 add('bipartite',text,yes(range(1<<n).some(mask=>edges.every(([a,b])=>((mask>>a)^(mask>>b))&1))))
 add('network-connect-operations',text,edges.length<n-1?-1:count-1)
 const adj=vs.map(i=>edges.filter(e=>e.includes(i)).map(([a,b])=>a===i?b:a))
 const matrix=vs.map(i=>vs.map(j=>Number(adj[i].includes(j))))
 const oneBased=graph(n,edges.map(([a,b])=>[a+1,b+1]))
 add('adjacency-matrix',oneBased,pairs(matrix))
 add('adjacency-list',oneBased,adj.map((ns,i)=>(i+1)+' -> '+emit(ns.map(j=>j+1))).join(' | '))
 const provinces=n+'\n'+rows(matrix.map((row,i)=>row.map((v,j)=>i===j?1:v)))
 for(const id of ['provinces-dfs','provinces-dsu'])add(id,provinces,count)
 const seen=new Set(),groups=[]
 function visit(v,g){seen.add(v);g.push(v);for(const w of adj[v])if(!seen.has(w))visit(w,g)}
 for(const i of vs)if(!seen.has(i)){const g=[];visit(i,g);groups.push(g)}
 add('dfs',text,emit(groups[0]));add('connected-components',text,pairs(groups))
 const order=[0],dist=vs.map(()=>-1)
 dist[0]=0
 for(const v of order)for(const w of adj[v])if(dist[w]<0){order.push(w);dist[w]=dist[v]+1}
 add('bfs',text,emit(order));add('unit-shortest',graph(n,edges,' 0'),emit(dist))
 const multi=[...edges,...(edges.length&&trial%2?[edges[0]]:[]),[1,1]]
 const cuts=vs.filter(v=>components(n,multi,v)>count)
 const bridges=multi.filter((_,i)=>components(n,multi.filter((_,j)=>i!==j))>count)
 add('bridges',graph(n,multi),pairs(bridges))
 add('articulation-points',graph(n,multi),emit(cuts,'-1'))
 // Positive-length transitive closure. A reachable diagonal entry means a cycle.
 const arcs=vs.flatMap(i=>vs.filter(()=>rnd(5)===0).map(j=>[i,j]))
 const paths=vs.map(i=>vs.map(j=>arcs.some(([a,b])=>a===i&&b===j)))
 for(const k of vs)for(const i of vs)for(const j of vs)paths[i][j]||=paths[i][k]&&paths[k][j]
 const cyclic=vs.some(i=>paths[i][i])
 const safe=vs.filter(i=>!vs.some(j=>paths[i][j]&&paths[j][j]))
 const scc=vs.filter(i=>!vs.some(j=>i>j&&paths[i][j]&&paths[j][i])).length
 const directed=graph(n,arcs),prereq=graph(n,arcs.map(([a,b])=>[b,a]))
 add('kosaraju',directed,scc)
 for(const kind of ['dfs','bfs']){
  add('directed-cycle-'+kind,directed,yes(cyclic))
  add('course-schedule-'+kind,prereq,yes(!cyclic))
  add('safe-states-'+kind,directed,emit(safe))
 }
 const remaining=new Set(vs),topo=[]
 while(remaining.size){
  const v=vs.find(i=>remaining.has(i)&&!arcs.some(([a,b])=>b===i&&remaining.has(a)))
  if(v===undefined)break
  remaining.delete(v);topo.push(v)
 }
 const answer=cyclic?'IMPOSSIBLE':emit(topo)
 add('topological-kahn',directed,answer);add('course-schedule-2',prereq,answer)
 const post=[],visited=new Set()
 function finish(i){if(visited.has(i))return;visited.add(i);for(const [u,v] of arcs)if(u===i)finish(v);post.push(i)}
 vs.forEach(finish)
 add('topological-dfs',directed,cyclic?'IMPOSSIBLE':emit(post.reverse()))
 // Compare Dijkstra with repeated relaxation, using positive weights and a disconnected case.
 const weights=edges.map(([u,v])=>[u,v,1+rnd(1000000000)])
 const costs=vs.map(i=>i===0?0:Infinity)
 for(let pass=1;pass<n;pass++)for(const [u,v,w] of weights){
  costs[v]=Math.min(costs[v],costs[u]+w)
  costs[u]=Math.min(costs[u],costs[v]+w)
 }
 for(const id of ['dijkstra-set','dijkstra-heap'])add(id,graph(n,weights,' 0'),emit(costs.map(d=>Number.isFinite(d)?d:'INF')))
}
// Counterexamples to tempting shortcuts, wide sums, empty and duplicate inputs.
for(const id of ['islands-dfs','islands-bfs'])add(id,'2 5\n1 0 1 0 1\n0 1 0 1 0\n',5)
add('flood-fill','2 3\n2 2 7\n7 2 7\n0 1 7\n','7 7 7 | 7 7 7')
add('rotten-oranges','1 6\n2 1 1 1 1 2\n',2)
add('zero-one-matrix','2 2\n1 1\n1 1\n','-1 -1 | -1 -1')
add('surrounded-regions','3 3\nO X O\nX O X\nO X O\n','O X O | X X X | O X O')
add('enclaves','3 5\n1 0 0 0 0\n0 1 1 1 0\n0 0 0 0 0\n',3)
add('distinct-islands','2 7\nL L W L W L L\nW W W L W W W\n',2)
const ladder='aa bb\n5\nba ab bb bb aa\n'
add('word-ladder-1',ladder,3)
add('word-ladder-2',ladder,'aa ab bb | aa ba bb')
add('word-ladder-2','aaa bbb\n2\nabb bbb\n','EMPTY')
add('alien-dictionary','0\n','EMPTY')
add('alien-dictionary','2\nac\nbc\n','abc')
add('alien-dictionary','3\na\nb\na\n','IMPOSSIBLE')
add('dag-shortest','5 3\n0 1 -1\n1 2 -1000000000\n2 3 -1000000000\n','0 -1 -1000000001 -2000000001 INF')
add('print-shortest-path','4 4\n1 3 1\n3 4 9\n1 2 9\n2 4 1\n','1 2 4')
add('binary-maze','3\n0 1 1\n1 0 1\n1 1 0\n',3)
add('min-effort','1 2\n0 1000000000\n',1000000000)
add('cheapest-flights','4 4 0 3 1\n0 1 1\n1 2 1\n0 2 7\n2 3 1\n',8)
add('cheapest-flights','4 3 0 3 2\n0 1 1000000000\n1 2 1000000000\n2 3 1000000000\n',3000000000)
add('network-delay','3 2 1\n1 2 1000000000\n2 3 1000000000\n',2000000000)
const diamonds=range(36).flatMap(i=>{const x=i*3;return [[x,x+1,1],[x,x+2,1],[x+1,x+3,1],[x+2,x+3,1]]})
add('shortest-path-count',graph(109,diamonds),(2n**36n)%1000000007n)
add('min-multiplications','1 999 0\n1000000000\n',1)
add('bellman-ford','4 3 0\n0 1 -1\n1 2 1000000000\n3 3 -1\n','0 -1 999999999 INF')
add('bellman-ford','2 2 0\n0 1 1000000000\n1 1 -1\n','NEGATIVE CYCLE')
add('floyd-warshall','3\n0 100000000 INF\nINF 0 7\nINF INF 0\n','0 100000000 100000007 | INF 0 7 | INF INF 0')
add('city-threshold','4 2 1000000000000\n1 2 1\n2 3 1\n',0)
// Waiting at the start and paying the departure penalty again costs 1+9+2+9+3.
add('grid-parity-cost','1 3\n9 1000000000 0\n',24)
// Independent oracle: keep the cheapest exact-length walk to every cell.
// A simple shortest path in the two-layer graph has at most 2RC-1 edges.
for(let run=0;run<30;run++){
 const r=1+rnd(4),c=1+rnd(4),cells=range(r*c)
 const penalties=cells.map(()=>rnd(4)===0?1000000000:rnd(12))
 let costs=cells.map(i=>i===0?1:Infinity),best=costs.at(-1)
 for(let t=1;t<2*r*c;t++){
  const next=costs.map(()=>Infinity)
  for(const i of cells)for(const j of cells){
   const dr=Math.floor(j/c)-Math.floor(i/c),dc=j%c-i%c
   if(Math.abs(dr)+Math.abs(dc)>1)continue
   const entry=i===j?0:(Math.floor(j/c)+1)*(j%c+1)
   const penalty=dr+dc===(t%2?1:-1)?0:penalties[i]
   next[j]=Math.min(next[j],costs[i]+entry+penalty)
  }
  costs=next
  best=Math.min(best,costs.at(-1))
 }
 add('grid-parity-cost',r+' '+c+'\n'+rows(range(r).map(i=>penalties.slice(i*c,(i+1)*c))),best)
}
for(const id of ['mst-prim','mst-kruskal']){
 add(id,'4 2\n0 1 1\n2 3 -3\n','IMPOSSIBLE')
 add(id,'4 3\n0 1 -1000000000\n1 2 -1000000000\n2 3 -1000000000\n',-3000000000)
}
add('dsu-rank','3 5\nU 2 1\nU 1 2\nQ 2 2\nQ 0 2\nQ 1 2\n','YES NO YES')
add('dsu-size','4 6\nU 2 3\nU 1 0\nU 0 2\nS 3\nU 2 1\nS 0\n','4 4')
add('accounts-merge','4\nZ 1 z\nA 2 a a\nA 1 b\nA 2 a b\n','A a b | Z z')
add('islands-dynamic','3 3 6\n0 1\n1 0\n1 2\n2 1\n1 1\n1 1\n','1 2 3 4 1 1')
add('largest-island','3\n1 1 1\n1 0 1\n1 1 1\n',9)
add('remove-stones','3\n1000000000 1000000000\n1 1000000000\n0 0\n',1)
add('swim-rising-water','2\n5 5\n5 5\n',5)
const long=range(19999).map(i=>[i,i+1])
add('kosaraju',graph(20000,long),20000)
add('articulation-points',graph(20000,long),emit(range(19998).map(i=>i+1)))
add('bridges',graph(20000,long),pairs(long))
add('course-schedule-dfs',graph(20000,long),'YES')
for(const id of chosen.keys())assert.ok(extra[id]?.length,'No additional case for '+id)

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
const failures=[]
try{
 await Promise.all(Array.from({length:4},async()=>{
   for(;;){
    const p=tasks.shift();if(!p)return
    try{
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
    }catch(error){failures.push(error);console.error(p.id,error.message)}
   }
 }))
 if(failures.length)throw new AggregateError(failures,"Graph reference checks failed")
 console.log('Compiled '+compiled+' formatted solutions; '+cases+' total cases passed, including '+edgeCases+' additional edge cases.')
}finally{rmSync(scratch,{recursive:true,force:true})}
