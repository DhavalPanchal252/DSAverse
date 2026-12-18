import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildTrace,specs} from '../../apps/web/src/visual/engine.ts'
import {binaryInterval,clampStep,compareSorting,filterStudioSpecs,initialStudioState,makeSortingInput,operationLabel,selectStudioSpec,studioPresets,studioSpeeds,validStudioState} from '../../apps/web/src/visual/studio-model.ts'
import {studioLessonLinks,studioAlgorithmsForLesson} from '../../apps/web/src/visual/studio-links.ts'
import {problems,editorials} from '../../apps/web/src/arena/problems.ts'
const read=p=>readFileSync(new URL('../../apps/web/src/'+p,import.meta.url),'utf8')
test('all curated examples and presets are valid, complete and have independent typed variable snapshots',()=>{
 let count=0
 for(const spec of specs)for(const preset of studioPresets(spec)){
  const trace=buildTrace(spec.id,preset.value)
  assert.notEqual(trace.frames.at(-1).result,undefined,spec.id)
  for(let i=0;i<trace.frames.length;i++){
   const frame=trace.frames[i]
   assert.ok(Object.keys(frame.variables).length>0,spec.id)
   assert.ok(Object.values(frame.variables).every(v=>v===null||typeof v==='string'||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v)),spec.id)
   if(i)assert.notEqual(frame.variables,trace.frames[i-1].variables)
  }
  count++
 }
 assert.equal(count,89)
})
test('sorting snapshots hold actual loop values across comparisons, swaps and shifts',()=>{
 const bubble=buildTrace('bubble','3,1,2').frames
 assert.deepEqual(bubble[1].variables,{end:2,j:0,changed:false})
 assert.deepEqual(bubble[2].variables,{end:2,j:0,changed:true})
 assert.deepEqual(bubble[2].cells,[1,3,2])
 const selection=buildTrace('selection','3,1,2').frames
 assert.ok(selection.some(f=>f.variables.i===0&&f.variables.j===1&&f.variables.min===1))
 const insertion=buildTrace('insertion','4,1,3').frames
 const shift=insertion.find(f=>f.line===4)
 assert.equal(shift.variables.j,-1);assert.equal(shift.variables.key,1);assert.deepEqual(shift.cells,[4,4,3])
})
test('binary search exposes the real window and excludes only out-of-range cells',()=>{
 const frames=buildTrace('binary','1,3,5,7,9;9').frames
 assert.deepEqual(frames[1].variables,{low:0,mid:2,high:4,target:9,'A[mid]':5})
 const narrowed=frames.find(f=>f.line===5)
 assert.deepEqual(narrowed.variables,{low:3,high:4,target:9})
 assert.equal(binaryInterval(narrowed,2),'excluded');assert.equal(binaryInterval(narrowed,3),'candidate')
 const absent=buildTrace('binary','1,3;2').frames.at(-1)
 for(let i=0;i<2;i++)assert.equal(binaryInterval(absent,i),'excluded')
})
test('structure, traversal, recursion, graph, DP snapshots reflect actual data',()=>{
 const stack=buildTrace('stack','+4,+7,-').frames.at(-1)
 assert.deepEqual(stack.variables,{size:1,top:4})
 const queue=buildTrace('queue','+4,+7,-').frames.at(-1)
 assert.deepEqual(queue.variables,{size:1,front:7,back:7})
 const list=buildTrace('list','+4,+7,-4').frames.at(-1)
 assert.deepEqual(list.variables,{size:1,head:7})
 const factorial=buildTrace('factorial','5').frames
 assert.ok(factorial.some(f=>f.variables.n===5&&f.variables.result===120))
 assert.equal(factorial.at(-1).variables.depth,0)
 const bfs=buildTrace('bfs','3;0-1,0-2;0').frames
 assert.ok(bfs.some(f=>f.variables.queue==='1, 2'&&f.variables.discovered===3))
 const dijkstra=buildTrace('dijkstra','3;0-1:2,1-2:4;0').frames
 assert.ok(dijkstra.some(f=>f.variables.v===2&&f.variables.candidate===6&&f.variables['dist[v]']===6))
 assert.deepEqual(buildTrace('fib','4').frames.at(-1).variables,{n:4,result:3})
})
test('persisted session state is validated and bounded, with invalid draft allowed but invalid applied input rejected',()=>{
 const state=initialStudioState('1,3,2')
 assert.ok(validStudioState('bubble',state))
 assert.ok(validStudioState('bubble',{...state,draft:'invalid edit'}))
 assert.ok(validStudioState('battle',state))
 for(const invalid of [null,{}, {...state,applied:'bad'}, {...state,step:-1},{...state,step:99999},{...state,step:1.5},{...state,speed:0},{...state,draft:'x'.repeat(401)}])assert.equal(validStudioState('bubble',invalid),false)
 assert.equal(clampStep(-4,8),0);assert.equal(clampStep(100,8),8)
 assert.deepEqual(studioSpeeds.map(s=>s.ms),[1100,550,275,138])
})
test('query selection supports both existing deep links; search and comparison use actual specs',()=>{
 assert.equal(selectStudioSpec('dijkstra',null).id,'dijkstra')
 assert.equal(selectStudioSpec(null,'binary-search').id,'binary')
 assert.equal(selectStudioSpec('bad','graphs').id,'bfs')
 assert.equal(selectStudioSpec('bad',null).id,'bubble')
 assert.deepEqual(filterStudioSpecs('sorting').map(s=>s.id),['bubble','selection','insertion','merge','quick'])
 assert.deepEqual(filterStudioSpecs('not-a-real-algorithm'),[])
 const cards=compareSorting('3,-1,2,2')
 assert.equal(cards.length,5)
 for(const card of cards){assert.deepEqual(card.trace.frames.at(-1).cells,[-1,2,2,3]);assert.equal(operationLabel(card.spec),'Comparisons')}
 assert.throws(()=>compareSorting('oops'))
 assert.equal(makeSortingInput(4,()=>0),'1,1,1,1')
})
test('all 23 related learning destinations are real authored problems, including explicit Dijkstra variant',()=>{
 assert.deepEqual(Object.keys(studioLessonLinks).sort(),specs.map(s=>s.id).sort())
 for(const v of Object.values(studioLessonLinks)){assert.ok(problems.some(p=>p.id===v.id),v.id);assert.ok(editorials[v.id],v.id)}
 assert.match(studioLessonLinks.dijkstra.title,/heap variant/)
 assert.deepEqual(studioAlgorithmsForLesson('bt-recursive-orders'),['preorder','inorder'])
 assert.deepEqual(studioAlgorithmsForLesson('unknown'),[])
 const page=read('roadmap/LessonPage.tsx')
 assert.match(page,/studioAlgorithmsForLesson\(problem.id\)/)
 assert.match(page,/Visualize concept/)
})
test('Studio exposes real input, accessible playback, state persistence, and navigation rather than decorative controls',()=>{
 const ui=read('visual/AlgorithmLab.tsx'),css=read('visual/lab.css')
 for(const token of ['Algorithm Studio','aria-label="Find algorithm"','Execution timeline','Live variables','aria-valuetext','buildTrace(spec.id,value)','compareSorting(value)','useSessionState','KeyboardEvent','aria-current','Related lesson','Open related problem in Arena']){
  assert.ok(ui.includes(token),token)
 }
 assert.match(ui,/aria-label=\{comparison\?'Shared trace step':'Trace step'\}/)
 assert.match(css,/@container studio \(max-width:900px\)/)
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/)
 assert.match(ui,/p\.seek\(i\)/)
})
