import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
registerHooks({resolve(s,c,n){
 if(c.parentURL?.endsWith('/approach-model.ts')&&s==='./reviewed-approaches')return n(s+'.ts',c)
 return n(s,c)
}})
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const {lessonApproaches,selectedApproach,defaultCodeMode,sharedHelperSelections,relatedUtilitySelections,memberOperationSelections,sourceLines,sourceUrl}=await import('../../apps/web/src/roadmap/approach-model.ts')
const {reviewedApproaches:R}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
const files=JSON.parse(read('apps/web/public/approach-sources/heaps.json')).files
const lessons=problems.filter(p=>editorials[p.id].module==='heaps')
const a=(id,fn)=>R[id].find(x=>x.sourceName===fn)
test('12 lessons: 14 implementations, 4 classes and all 25 detected functions reviewed',()=>{
 assert.equal(lessons.length,12)
 let methods=0,structures=0,helpers=0,utilities=0,members=0
 for(const p of lessons){
  const f=files[p.id],ed=editorials[p.id],review=R[p.id];assert.equal(f.path,ed.sourcePath)
  const accounted=new Set(),primary=new Set(),h=new Set(),u=new Set(),m=new Set()
  for(const option of review){
   assert.ok(option.steps.length>=3&&option.timeWhy.length>20&&option.spaceWhy.length>20,p.id)
   const excerpt=sourceLines(f.code,option.start,option.end)
   if(option.sourceKind==='structure'){
    structures++
    assert.ok(excerpt.startsWith('class '+option.sourceName))
    assert.ok(excerpt.trimEnd().endsWith('};'))
    assert.deepEqual(option.memberOperations,f.functions)
   }else{
    methods++;const fn=f.functions.find(x=>x.name===option.sourceName)
    assert.deepEqual([option.start,option.end],[fn.start,fn.end]);primary.add(fn.name)
    assert.ok(excerpt.trimEnd().endsWith('}'))
   }
   for(const [key,selection,set] of [['helpers',sharedHelperSelections,h],['relatedUtilities',relatedUtilitySelections,u],['memberOperations',memberOperationSelections,m]]){
    for(const range of option[key]??[]){
     assert.deepEqual(range,f.functions.find(fn=>fn.name===range.name))
     assert.ok(sourceUrl(f.path,range).endsWith('#L'+range.start+'-L'+range.end))
     set.add(range.name)
    }
    assert.deepEqual(selection(f,option).map(x=>x.fn),option[key]??[])
   }
  }
  for(const s of [primary,h,u,m])for(const name of s){assert.ok(!accounted.has(name),p.id+': '+name);accounted.add(name)}
  assert.deepEqual([...accounted].sort(),f.functions.map(x=>x.name).sort(),p.id)
  helpers+=h.size;utilities+=u.size;members+=m.size
 }
 assert.deepEqual([methods,structures,helpers,utilities,members],[14,4,1,2,8])
})
test('source claims distinguish ownership, overflow, edge cases, tie order and real heap work',()=>{
 assert.match(a('heap-binary-heap-initialization','BinaryHeap').note,/no destructor/)
 assert.match(a('heap-min-heap-insert','BinaryHeap').note,/Overflow/)
 assert.match(a('heap-kth-largest','findKthLargestSorting').space,/by-value vector copy/)
 assert.match(a('heap-kth-largest','findKthLargestMaxHeap').timeWhy,/Unlike linear bulk heapify/)
 assert.match(a('heap-nearly-sorted','nearlySorted').note,/Mutates arr/)
 assert.match(a('heap-merge-k-lists','mergeKListsOptimal').note,/dummy allocation is not deleted/)
 assert.match(a('heap-task-scheduler','leastIntervalMath').note,/25 rather than 0/)
 assert.match(a('heap-task-scheduler','leastIntervalHeap').note,/3,000,000,004/)
 assert.match(a('heap-consecutive-groups','isNStraightHand').note,/start\+i can overflow/)
 assert.match(files['heap-consecutive-groups'].code,/isN  StraightHand/)
 assert.match(a('heap-connect-ropes','minCost').note,/first\+second is computed in int/)
 assert.match(a('heap-top-k-frequent','topKFrequentMaxHeap').note,/\[4,0\]/)
 assert.match(a('heap-top-k-frequent','topKFrequentMinHeap').note,/\[0,4\]/)
 assert.match(a('heap-kth-largest-stream','KthLargest').note,/instead of NONE/)
 assert.match(a('heap-median-stream','MedianFinder').note,/empty heap tops/)
})
test('old editorial deep links remain valid; source-only and distinct reference modes remain separate',()=>{
 for(const p of lessons){
  const ed=editorials[p.id],opts=lessonApproaches(p.id,ed)
  for(let i=0;i<ed.approaches.length;i++){
   const mapped=R[p.id].find(a=>a.editorialIndex===i)
   const old=selectedApproach(opts,'editorial-'+(i+1))
   assert.equal(old.id,mapped?.id??'editorial-'+(i+1))
   assert.equal(defaultCodeMode(ed.sourcePath,old,opts),mapped?'source':'reference')
  }
  for(const m of R[p.id]){
   const o=selectedApproach(opts,m.id);assert.equal(o.id,m.id)
   assert.equal(defaultCodeMode(ed.sourcePath,o,opts),'source')
  }
 }
})
test('class and member selections include constructor and state in full class excerpt',()=>{
 for(const [id,name] of [['heap-binary-heap-initialization','BinaryHeap'],['heap-min-heap-insert','BinaryHeap'],['heap-kth-largest-stream','KthLargest'],['heap-median-stream','MedianFinder']]){
  const m=a(id,name),source=sourceLines(files[id].code,m.start,m.end)
  assert.match(source,new RegExp(name+'\\('))
  assert.equal(m.sourceKind,'structure')
  assert.equal(m.editorialIndex,undefined)
 }
})
