/** GNU++17 syntax audit of all pinned, unedited files, including their drivers.
 * Only the two known non-compiling lines may fail. Then exercise selected
 * excerpts directly, without invoking the two invalid DFS implementations. */
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync,mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync,execFileSync} from 'node:child_process'
const files=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/graphs.json',import.meta.url),'utf8')).files
const dir=mkdtempSync(join(tmpdir(),'dsaverse-graphs-'))
const cxx=process.env.CXX||'g++'
const flags=['-std=gnu++17','-O0','-I',dir]
const broken=new Map([['graph-course-schedule-dfs',108],['graph-course-schedule-bfs',86]])
try{
 // Local precompiled standard header keeps the per-file syntax checks quick.
 mkdirSync(join(dir,'bits'))
 const header=join(dir,'bits','stdc++.h')
 writeFileSync(header,'#include_next <bits/stdc++.h>\n')
 execFileSync(cxx,['-std=gnu++17','-O0','-x','c++-header',header,'-o',header+'.gch'],{stdio:'inherit',timeout:90000})
 let pass=0,known=0
 for(const [id,file] of Object.entries(files)){
  const src=join(dir,id+'.cpp')
  writeFileSync(src,file.code)
  const r=spawnSync(cxx,[...flags,'-fsyntax-only',src],{encoding:'utf8',timeout:60000,env:{...process.env,LC_ALL:'C'}})
  if(r.error)throw r.error
  if(broken.has(id)){
   const line=broken.get(id)
   assert.match(file.code.split('\n')[line-1],/^\s*prereq -> course;?\s*$/)
   const errors=r.stderr.split('\n').filter(l=>l.includes('error:'))
   assert.ok(r.status===1 && errors.length && errors.every(x=>x.includes('.cpp:'+line+':')),id+' '+r.stderr)
   console.log('KNOWN compile error in '+id+' at line '+line)
   known++
  }else{
   assert.equal(r.status,0,id+' '+r.stderr)
   pass++
  }
 }
 assert.deepEqual([pass,known],[56,2])
 console.log(pass+' original files passed GNU++17 syntax checks. '+known+' known errors confirmed.')
 // Compile the original functions in isolated namespaces. The 2 faulty DFS
 // methods are omitted by complete declaration range, never patched. Drivers
 // are covered separately above, with no untrusted interactive input.
 let program='#include <bits/stdc++.h>\nusing namespace std;\n'
 let compiled=0
 for(const [id,f] of Object.entries(files)){
  if(!f.functions.length)continue
  const prefix=f.code.split(/\bint main\s*\(/)[0].split('\n')
  compiled+=f.functions.length
  if(broken.has(id)){
   const line=broken.get(id)
   const bad=f.functions.find(fn=>fn.start<=line&&line<=fn.end)
   assert.ok(['canFinish','canFinishDFS'].includes(bad.name))
   prefix.splice(bad.start-1,bad.end-bad.start+1)
   compiled--
  }
  program+='namespace '+id.replaceAll('-','_')+' {\n'+prefix.filter(s=>!s.startsWith('#include')).join('\n')+'\n}\n'
 }
 assert.equal(compiled,95)
 program+=[
  'using A=vector<int>; using M=vector<A>; using C=vector<vector<char>>;',
  'int main(){static_assert(sizeof(int)==4);'
 ].join('\n')+'\n'
 const probes=[
  ['bfs','M a{{2,1},{0,3},{0,3},{1,2},{}};assert((bfs(a)==A{0,2,1,3}));'],
  ['dfs','M a{{2,1},{0,3},{0,3},{1,2},{}};assert((dfs(a)==A{0,2,3,1}));'],
  ['connected-components','M a{{1},{0},{}};assert((getComponents(3,a)==M{{0,1},{2}}));'],
  ['provinces-dfs','M a{{1,1,0},{1,1,0},{0,0,1}};assert(findCircleNum(a)==2);'],
  ['islands-dfs',"C a{{'1','0'},{'0','1'}};auto old=a;assert(numIslands(a)==2 && old==a);"],
  ['islands-bfs',"C a{{'1','0'},{'0','1'}};auto old=a;assert(numIslands(a)==2 && old==a);"],
  ['flood-fill','M a{{3,3},{3,1}};auto old=a;assert(floodFill(a,0,0,3)==old);assert((floodFill(a,0,0,7)==M{{7,7},{7,1}}));assert(old==a);'],
  ['rotten-oranges','M a{{2,1,1,1,1,2}};assert(orangesRotting(a)==2);'],
  ['undirected-cycle-bfs','A a[4]={{},{2,3},{1,3},{1,2}};assert(isCycle(4,a));'],
  ['undirected-cycle-dfs','A a[4]={{},{2,3},{1,3},{1,2}};assert(isCycle(4,a));'],
  ['zero-one-matrix','M a{{1,1}};assert((updateMatrix(a)==M{{0,0}}));'],
  ['surrounded-regions',"C a{{'O','X','O'},{'X','O','X'},{'O','X','O'}};solve(a);assert(a[1][1]=='X' && a[0][0]=='O');"],
  ['enclaves','M a{{0,0,0,0},{0,1,1,0},{0,0,0,0}};assert(numEnclaves(a)==2);'],
  ['distinct-islands',"C a{{'L','L','W','L','L'}};assert(countDistinctIslands(a)==1);"],
  ['bipartite','M a{{},{2,3},{1,3},{1,2}};assert(!isBipartite(a));'],
  ['directed-cycle-dfs','M a{{0,1},{0,2},{2,1}};assert(!isCyclic(3,a));a.push_back({1,1});assert(isCyclic(3,a));'],
  ['course-schedule-dfs','M a{{1},{0}};A seen(2),path(2);assert(dfs(0,a,seen,path));'],
  ['safe-states-dfs','M a{{1,2},{1},{},{0}};assert((eventualSafeNodes(a)==A{2}));'],
  ['word-ladder-1','vector<string> w;assert(ladderLength("a","a",w)==1);'],
  ['word-ladder-2','vector<string> w{"ab","ba","bb","bb"};auto r=findLadders("aa","bb",w);assert(r.size()==2 && r[0].size()==3 && r[0][1]!=r[1][1]);'],
  ['topological-dfs','M e{{0,1},{1,0}};assert((topoSort(2,e)==A{0,1}));'],
  ['topological-kahn','M e{{0,1}};assert((topoSort(3,e)==A{0,2,1}));e.push_back({1,0});assert((topoSort(3,e)==A{2}));'],
  ['directed-cycle-bfs','M e{{0,0}};assert(isCyclic(2,e));'],
  ['course-schedule-bfs','M e{{1,0}};assert(canFinishBFS(3,e));e.push_back({0,1});assert(!canFinishBFS(3,e));'],
  ['course-schedule-2','M e{{1,0}};assert((findOrder(3,e)==A{0,2,1}));'],
  ['safe-states-bfs','M a{{1,2},{1},{},{0}};assert((eventualSafeNodes(a)==A{2}));'],
  ['alien-dictionary','vector<string> w{"ac","bc"};assert(findOrder(w)=="acb");w={"aa","a"};assert(findOrder(w).empty());'],
  ['dag-shortest','M e{{0,1,-1}};assert((shortestPath(3,1,e)==A{0,-1,-1}));'],
  ['unit-shortest','M e{{0,1},{2,1}};assert((shortestPath(4,e,0)==A{0,1,2,-1}));'],
  ['dijkstra-heap','M e{{0,1,1000000000},{1,2,1}};assert(dijkstra(3,e,0)[2]==1000000000);'],
  ['dijkstra-set','M e{{0,1,1000000000},{1,2,1}};assert(dijkstra(3,e,0)[2]==1000000000);'],
  ['print-shortest-path','M e{{1,3,1},{3,4,9},{1,2,9},{2,4,1}};assert((shortestPath(4,e)==A{1,3,4}));'],
  ['binary-maze','M a{{0,1},{1,0}};assert(shortestPathBinaryMatrix(a)==2);'],
  ['min-effort','M a{{0,1000000000}};assert(minimumEffortPath(a)==-1);'],
  ['cheapest-flights','M e{{0,1,1},{1,2,1},{0,2,7},{2,3,1}};assert(findCheapestPrice(4,e,0,3,1)==8);'],
  ['network-delay','M e{{1,2,1000000000}};assert(networkDelayTime(e,2,1)==-1);'],
  ['shortest-path-count','M e{{0,1,1},{1,3,1},{0,2,1},{2,3,1}};assert(countPaths(4,e)==2);'],
  ['min-multiplications','A a{3};assert(minSteps(a,999,997)==1);'],
  ['bellman-ford','M e{{0,1,4},{2,2,-1}};assert((bellmanFord(3,e,0)==A{0,4,100000000}));'],
  ['floyd-warshall','M d{{0,100000000,100000000},{100000000,0,7},{100000000,100000000,0}};floydWarshall(d);assert(d[0][2]==100000000);'],
  ['city-threshold','M e{{1,2,1},{2,3,1}};assert(findTheCity(4,e,100000000)==3);'],
  ['grid-parity-cost','M a{{9,1000000000,0}};assert(minCost(1,3,a)==24);'],
  ['mst-prim','M e{{0,1,1},{2,3,-3}};assert(spanningTree(4,e)==1);'],
  ['dsu-rank','DisjointSet d(4);d.unionByRank(0,2);d.unionByRank(2,1);assert(d.findUltimateParent(0)==d.findUltimateParent(1));'],
  ['dsu-size','DisjointSet d(4);d.unionBySize(0,2);d.unionBySize(2,1);assert(d.findUltimateParent(0)==d.findUltimateParent(1));'],
  ['mst-kruskal','M e{{0,1,1},{2,3,-3}};assert(kruskalsMST(4,e)==-2);'],
  ['provinces-dsu','M a{{1,1,0},{1,1,0},{0,0,1}};assert(findCircleNum(a)==2);'],
  ['network-connect-operations','M a{{0,1},{0,2},{1,2}};assert(makeConnected(4,a)==1);'],
  ['accounts-merge','vector<vector<string>> a{{"Z","z"},{"A","a"},{"A","b"},{"A","a","b"}};auto b=accountsMerge(a);assert(b.size()==2 && b[0][0]=="Z" && b[1].size()==3);'],
  ['islands-dynamic','M a{{0,1},{1,0},{1,2},{2,1},{1,1},{1,1}};assert((numOfIslands(3,3,a)==A{1,2,3,4,1,1}));'],
  ['largest-island','M a{{1,1,1},{1,0,1},{1,1,1}};assert(largestIsland(a)==9);'],
  ['remove-stones','M a{{0,1},{1,0}};assert(removeStones(a)==0);'],
  ['swim-rising-water','M a{{5,5},{5,5}};assert(swimInWater(a)==5);'],
  ['kosaraju','M e{{0,1},{1,0},{1,2}};assert(kosaraju(3,e)==2);'],
  ['bridges','M e{{0,1},{0,1},{2,3}};assert((criticalConnections(4,e)==M{{0,1}}));'],
  ['articulation-points','A a[4]={{},{2},{1,3},{2}};assert((articulationPoints(4,a)==A{2}));']
 ]
 assert.deepEqual(new Set(probes.map(([id])=>'graph-'+id)),new Set(Object.keys(files).filter(id=>files[id].functions.length)))
 for(const [id,body] of probes)program+='{using namespace graph_'+id.replaceAll('-','_')+';'+body+'}\n'
 program+='return 0;\n}\n'
 const src=join(dir,'probes.cpp'),bin=join(dir,process.platform==='win32'?'probes.exe':'probes')
 writeFileSync(src,program)
 execFileSync(cxx,[...flags,src,'-o',bin],{stdio:'inherit',timeout:90000})
 execFileSync(bin,[],{timeout:15000})
 console.log('Compiled '+compiled+' original functions. '+probes.length+' behavior probes matched the observations, including known incorrect results.')

}finally{rmSync(dir,{recursive:true,force:true})}
