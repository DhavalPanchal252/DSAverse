import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
registerHooks({resolve(s,c,n){
 if(c.parentURL?.endsWith('/approach-model.ts')&&s==='./reviewed-approaches')return n(s+'.ts',c)
 return n(s,c)
}})
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const {lessonApproaches,selectedApproach,defaultCodeMode,sharedHelperSelections,relatedUtilitySelections,sourceLines,sourceUrl}=await import('../../apps/web/src/roadmap/approach-model.ts')
const {reviewedApproaches:R}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
const files=JSON.parse(read('apps/web/public/approach-sources/linked-lists.json')).files
const lessons=problems.filter(p=>editorials[p.id].module==='linked-lists')
const a=(id,fn)=>R[id].find(x=>x.sourceName===fn)
test('32 Linked Lists lessons: 59 primary functions, 9 required helpers, 31 related utilities and 2 class definitions',()=>{
 assert.equal(lessons.length,32)
 let methods=0,definitions=0,functions=0,helpers=0,utilities=0
 for(const p of lessons){
  const file=files[p.id],ed=editorials[p.id],review=R[p.id]
  assert.equal(file.path,ed.sourcePath)
  assert.ok(review?.length,p.id)
  const accounted=new Set(),primaries=new Set(),required=new Set(),related=new Set()
  for(const method of review){
   assert.ok(method.steps.length>=3&&method.timeWhy.length>20&&method.spaceWhy.length>20,p.id)
   if(method.sourceKind==='definition'){
    definitions++;assert.equal(file.functions.length,0)
    assert.match(sourceLines(file.code,method.start,method.end),/^class Node\s*\{/)
    assert.ok(sourceLines(file.code,method.start,method.end).trimEnd().endsWith('};'))
   }else{
    methods++;const f=file.functions.find(f=>f.name===method.sourceName)
    assert.ok(f,p.id);assert.deepEqual([method.start,method.end],[f.start,f.end])
    assert.ok(!primaries.has(f.name));primaries.add(f.name);accounted.add(f.name)
   }
   for(const [key,group] of [['helpers',required],['relatedUtilities',related]])for(const range of method[key]??[]){
    assert.deepEqual(range,file.functions.find(fn=>fn.name===range.name))
    accounted.add(range.name);group.add(range.name)
    assert.match(sourceLines(file.code,range.start,range.end),new RegExp('\\b'+range.name+'\\s*\\('))
    assert.ok(sourceUrl(file.path,range).endsWith('#L'+range.start+'-L'+range.end))
   }
  }
  assert.deepEqual([...accounted].sort(),file.functions.map(f=>f.name).sort(),p.id)
  assert.ok([...primaries].every(x=>!required.has(x)&&!related.has(x)))
  assert.ok([...required].every(x=>!related.has(x)))
  assert.equal(new Set(review.map(a=>a.id)).size,review.length)
  functions+=accounted.size;helpers+=required.size;utilities+=related.size
 }
 assert.equal(methods,59);assert.equal(definitions,2);assert.equal(functions,99)
 assert.equal(helpers,9);assert.equal(utilities,31)
})
test('node definitions get exact class source excerpts and existing reference links',()=>{
 for(const id of ['ll-node','ll2-dll-node']){
  const ed=editorials[id],options=lessonApproaches(id,ed),o=selectedApproach(options,'editorial-1')
  assert.equal(o.source.sourceKind,'definition')
  assert.equal(o.id,'source-node');assert.equal(defaultCodeMode(ed.sourcePath,o,options),'source')
  assert.match(sourceLines(files[id].code,o.source.start,o.source.end),/Node\(int data1\)/)
 }
 assert.match(read('apps/web/src/roadmap/LessonPage.tsx'),/reviewed definition/)
})
test('driver construction functions remain related utilities, while recursive/merge/reverse helpers are called dependencies',()=>{
 for(const p of lessons)for(const m of R[p.id]){
  const f=files[p.id]
  assert.deepEqual(sharedHelperSelections(f,m).map(h=>h.fn).sort((a,b)=>a.start-b.start),[...(m.helpers??[])].sort((a,b)=>a.start-b.start))
  assert.deepEqual(relatedUtilitySelections(f,m).map(h=>h.fn).sort((a,b)=>a.start-b.start),[...(m.relatedUtilities??[])].sort((a,b)=>a.start-b.start))
 }
 const m=a('ll-sort','optimal')
 assert.deepEqual(sharedHelperSelections(files['ll-sort'],m).map(x=>x.fn.name),['middleElement','mergeSort'])
 assert.deepEqual(relatedUtilitySelections(files['ll-sort'],m).map(x=>x.fn.name),['convertArrToList'])
 assert.equal(sharedHelperSelections(files['ll2-add-one'],a('ll2-add-one','recursive'))[0].fn.name,'helper')
 assert.deepEqual(relatedUtilitySelections(files['ll2-flatten'],a('ll2-flatten','flattenOptimal')).map(x=>x.fn.name),['printBottom','buildSample'])
})
test('source-specific memory, mutation, invalid index and identity caveats are explicit',()=>{
 assert.match(a('ll-array-to-list','convertArrToList').note,/arr\[0\]/)
 assert.match(a('ll-delete','deleteAtPos').note,/Negative positions/)
 assert.match(a('ll-insert','insertAtPos').note,/negative indices/)
 assert.match(a('ll-palindrome','optimal').note,/without restoring links/)
 assert.match(a('ll-remove-nth','optimal').note,/incorrectly deletes head/)
 assert.match(a('ll-delete-middle','optimal1').note,/memory leak/)
 assert.match(a('ll-sort','optimal').spaceWhy,/n−1 dummy nodes leak/)
 assert.match(a('ll2-intersection','optimal').note,/exactly one input head is null/)
 assert.match(a('ll2-sort-012','optimal1').note,/rather than relinking/)
 assert.match(a('ll2-add-two','optimal').note,/not restored/)
 assert.match(a('ll2-reverse-k','reverseKGroup').space,/recursion stack/)
 assert.match(a('ll2-flatten','flattenOptimal').time,/Nc/)
 assert.match(a('ll2-flatten','flattenOptimal').note,/retains next pointing to 2/)
 assert.match(a('ll2-dll-insert','insertAtPos').note,/pos>n/)
 assert.match(a('ll2-dll-insert','insertAtValue').note,/leaking/)
 assert.match(a('ll2-dll-two-sum','optimal').note,/emits \(1,3\) twice/)
})
test('unmatched safer algorithms retain practice-reference default; mapped source IDs remain selectable',()=>{
 for(const p of lessons){
  const ed=editorials[p.id],opts=lessonApproaches(p.id,ed),mapped=R[p.id].find(a=>a.editorialIndex===0)
  const old=selectedApproach(opts,'editorial-1')
  assert.equal(old.id,mapped?.id??'editorial-1')
  assert.equal(defaultCodeMode(ed.sourcePath,old,opts),mapped?'source':'reference')
  for(const m of R[p.id]){
   const o=selectedApproach(opts,m.id)
   assert.equal(o.id,m.id);assert.equal(defaultCodeMode(ed.sourcePath,o,opts),'source')
  }
 }
 for(const id of ['ll-palindrome','ll-remove-nth','ll-sort','ll2-intersection','ll2-flatten','ll2-dll-two-sum']){
  assert.equal(selectedApproach(lessonApproaches(id,editorials[id]),'editorial-1').source,undefined,id)
 }
})
