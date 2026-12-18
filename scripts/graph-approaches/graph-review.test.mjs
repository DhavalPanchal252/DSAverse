import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
registerHooks({resolve(specifier,context,next){
 if(context.parentURL?.endsWith('/approach-model.ts')&&specifier==='./reviewed-approaches')return next(specifier+'.ts',context)
 return next(specifier,context)
}})
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const {lessonApproaches,selectedApproach,defaultCodeMode,sharedHelperSelections,memberOperationSelections,sourceLines,sourceUrl,sourceCommit,parseOriginal}=await import('../../apps/web/src/roadmap/approach-model.ts')
const {reviewedApproaches}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
const bundle=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/graphs.json',import.meta.url),'utf8'))
const lessons=problems.filter(p=>editorials[p.id].module==='graphs')
const option=(slug,i=0)=>reviewedApproaches['graph-'+slug][i]
const options=slug=>lessonApproaches('graph-'+slug,editorials['graph-'+slug])

test('58 graph lessons cover 59 options and all 97 detected non-driver functions exactly once',()=>{
 const ids=lessons.map(p=>p.id)
 assert.equal(ids.length,58)
 assert.deepEqual(Object.keys(bundle.files).sort(),ids.sort())
 assert.deepEqual(Object.keys(reviewedApproaches).filter(k=>k.startsWith('graph-')).sort(),ids)
 let functions=0,helpers=0,classes=0,members=0,drivers=0,total=0
 for(const id of ids){
  const original=parseOriginal(bundle,id,editorials[id].sourcePath)
  const covered=[]
  assert.equal(reviewedApproaches[id].length,id==='graph-course-schedule-bfs'?2:1)
  for(const o of reviewedApproaches[id]){
   total++
   for(const key of ['idea','timeWhy','spaceWhy','note'])assert.ok(o[key].length>=25,id+' '+key)
   assert.equal(o.steps.length,3)
   assert.equal(new Set(o.steps).size,3)
   assert.ok(o.steps.every(s=>s.trim().length>12))
   const excerpt=sourceLines(original.code,o.start,o.end)
   const link=sourceUrl(original.path,o)
   assert.ok(link.includes('/blob/'+sourceCommit+'/')&&link.endsWith('#L'+o.start+'-L'+o.end))
   if(o.sourceName==='main'){
    drivers++
    assert.match(id,/^graph-adjacency-(?:list|matrix)$/)
    assert.match(excerpt,/^int main\(\) \{[\s\S]*cin >> n >> m;[\s\S]*\}\s*$/)
    assert.notEqual(o.sourceKind,'demo','The adjacency programs actually read standard input')
   }else if(o.sourceKind==='structure'){
    classes++
    assert.match(excerpt,/^class DisjointSet[\s\S]*DisjointSet\(int n\)[\s\S]*\};\s*$/)
    assert.deepEqual(o.memberOperations,original.functions)
   }else{
    functions++
    covered.push({name:o.sourceName,start:o.start,end:o.end})
   }
   for(const [key,select] of [['helpers',sharedHelperSelections],['memberOperations',memberOperationSelections]]){
    const list=o[key]??[]
    assert.deepEqual(select(original,o).map(x=>x.fn),list,id)
    covered.push(...list)
    if(key==='helpers')helpers+=list.length
    else members+=list.length
   }
  }
  assert.deepEqual(covered.sort((a,b)=>a.start-b.start),original.functions,id)
 }
 assert.deepEqual({functions,helpers,classes,members,drivers,total},{functions:55,helpers:38,classes:2,members:4,drivers:2,total:59})
})
test('source and editorial links select the intended option and code mode on all graph lessons',()=>{
 for(const {id} of lessons){
  const e=editorials[id],ops=lessonApproaches(id,e),review=reviewedApproaches[id]
  assert.equal(selectedApproach(ops,null),ops[0])
  assert.equal(selectedApproach(ops,'unknown'),ops[0])
  assert.ok(!ops[0].source?.relatedOnly)
  for(const [index] of e.approaches.entries()){
   const mapped=review.filter(o=>o.editorialIndex===index)
   assert.ok(mapped.length<=1)
   const old='editorial-'+(index+1)
   const current=selectedApproach(ops,old)
   assert.equal(current.id,mapped[0]?.id??old)
   assert.equal(defaultCodeMode(e.sourcePath,current,ops),mapped.length?'source':'reference')
  }
  for(const o of review){
   const current=selectedApproach(ops,o.id)
   assert.equal(current.source,o)
   assert.equal(defaultCodeMode(e.sourcePath,current,ops),'source')
   assert.equal(current.steps,o.steps)
   assert.equal(current.time,o.time)
   assert.equal(current.space,o.space)
  }
 }
})
test('Course Schedule uses the working reference or BFS first and isolates the two unbuildable DFS excerpts',()=>{
 const dfs=options('course-schedule-dfs'),bfs=options('course-schedule-bfs')
 assert.equal(dfs[0].id,'editorial-2')
 assert.equal(defaultCodeMode(editorials['graph-course-schedule-dfs'].sourcePath,dfs[0],dfs),'reference')
 assert.equal(bfs[0].source.sourceName,'canFinishBFS')
 assert.equal(bfs[0].source.helpers,undefined)
 assert.equal(selectedApproach(bfs,'editorial-2'),bfs[0])
 assert.equal(selectedApproach(bfs,'editorial-1').source,undefined)
 for(const [id,ops,line] of [['graph-course-schedule-dfs',dfs,108],['graph-course-schedule-bfs',bfs,86]]){
  const bad=ops.at(-1).source
  assert.equal(bad.relatedOnly,true)
  assert.equal(bad.editorialIndex,undefined)
  assert.match(bad.name,/fails to compile/)
  assert.deepEqual(bad.helpers.map(fn=>fn.name),['dfs'])
  assert.ok(bad.start<=line && bad.end>=line)
  assert.match(sourceLines(bundle.files[id].code,line,line),/prereq -> course/)
 }
})
test('graph notes distinguish input contracts, path copies, tie rules and safety checks',()=>{
 assert.match(option('zero-one-matrix').note,/−1/)
 assert.match(option('word-ladder-2').timeWhy,/exponential/)
 assert.match(option('word-ladder-2').spaceWhy,/peak queue/)
 assert.match(option('safe-states-bfs').time,/S log/)
 assert.match(option('topological-kahn').note,/0 2 1/)
 assert.match(option('alien-dictionary').note,/unsigned/)
 assert.match(option('print-shortest-path').note,/9\+1/)
 assert.match(option('cheapest-flights').timeWhy,/expanded many times/)
 assert.match(option('shortest-path-count').note,/1,000,000,007/)
 assert.match(option('min-effort').note,/10⁹/)
 assert.match(option('grid-parity-cost').note,/24/)
 assert.match(option('min-multiplications').note,/overflows/)
 assert.match(option('floyd-warshall').space,/O\(1\)/)
 assert.match(option('mst-prim').note,/disconnected/)
 assert.match(option('mst-kruskal').note,/forest/)
 assert.match(option('dsu-size').note,/no public size query/)
 assert.match(option('remove-stones').note,/16 GB/)
 assert.match(option('bridges').note,/parallel edges/)
 assert.match(option('articulation-points').steps[1],/≥/)
})
test('implementations with different contracts retain the independent practice explanation',()=>{
 for(const slug of ['bridges','dsu-size','word-ladder-2','accounts-merge','course-schedule-2','topological-kahn','print-shortest-path','alien-dictionary','mst-prim','mst-kruskal','zero-one-matrix','shortest-path-count','remove-stones','safe-states-bfs']){
  const ops=options(slug)
  assert.ok(ops.some(o=>o.source),slug)
  assert.ok(ops.some(o=>o.id==='editorial-2'&&!o.source),slug)
 }
})
