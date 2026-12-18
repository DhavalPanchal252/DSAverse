import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
registerHooks({resolve(s,c,n){
 if(c.parentURL?.endsWith('/approach-model.ts')&&s==='./reviewed-approaches')return n(s+'.ts',c)
 return n(s,c)
}})
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const {lessonApproaches,selectedApproach,sharedHelperSelections,isCommentOnlySource,sourceLines,sourceUrl}=await import('../../apps/web/src/roadmap/approach-model.ts')
const {reviewedApproaches:R}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
const files=JSON.parse(read('apps/web/public/approach-sources/binary-search.json')).files
const lessons=problems.filter(p=>editorials[p.id].module==='binary-search')
test('32 Binary Search lessons: all 78 detected functions accounted for by 69 methods and 9 shared helpers',()=>{
 assert.equal(lessons.length,32)
 assert.equal(Object.keys(files).length,32)
 let reviews=0,methods=0,functions=0,helperCount=0
 for(const p of lessons){
  const id=p.id,ed=editorials[id],file=files[id],options=lessonApproaches(id,ed)
  assert.equal(file.path,ed.sourcePath)
  assert.ok(options.length)
  if(['bs-insert-position','bs-gas-stations'].includes(id)){
   assert.ok(isCommentOnlySource(file.code),id)
   assert.equal(file.functions.length,0)
   assert.equal(R[id],undefined)
   assert.match(ed.sourceCaution,/comment/)
   continue
  }
  assert.ok(!isCommentOnlySource(file.code),id)
  const a=R[id]
  assert.ok(a?.length,id)
  reviews++;methods+=a.length
  const names=new Set(),primaries=new Set(),helperNames=new Set()
  for(const method of a){
   const f=file.functions.find(f=>f.name===method.sourceName)
   assert.ok(f,method.sourceName)
   assert.deepEqual([method.start,method.end],[f.start,f.end])
   assert.ok(!primaries.has(f.name),'duplicate primary')
   names.add(f.name);primaries.add(f.name)
   assert.match(sourceLines(file.code,method.start,method.end),new RegExp('\\b'+f.name+'\\s*\\('))
   assert.ok(method.steps?.length>=2)
   assert.ok(method.timeWhy.length>=10&&method.spaceWhy.length>=10)
   for(const helper of method.helpers??[]){
    assert.deepEqual(helper,file.functions.find(fn=>fn.name===helper.name))
    assert.ok(!primaries.has(helper.name),'shared helper must not be a standalone method')
    names.add(helper.name);helperNames.add(helper.name)
    assert.match(sourceLines(file.code,helper.start,helper.end),new RegExp('\\b'+helper.name+'\\s*\\('))
    assert.ok(sourceUrl(file.path,helper).endsWith('#L'+helper.start+'-L'+helper.end))
   }
  }
  assert.deepEqual([...names].sort(),file.functions.map(f=>f.name).sort(),id)
  assert.equal([...primaries].filter(n=>helperNames.has(n)).length,0)
  functions+=names.size;helperCount+=helperNames.size
 }
 assert.equal(reviews,30)
 assert.equal(methods,69)
 assert.equal(functions,78)
 assert.equal(helperCount,9)
})
test('shared helper selections have independently pinned source lines without pulling in the brute-force function',()=>{
 for(const id of ['bs-koko','bs-bouquets','bs-smallest-divisor','bs-ship-capacity','bs-aggressive-cows','bs-book-allocation','bs-split-largest-sum','bs-painters-partition']){
  const file=files[id],optimal=R[id].find(a=>a.sourceName==='optimal'),brute=R[id].find(a=>a.sourceName==='bruteForce')
  assert.equal(optimal.helpers.length,1,id)
  assert.deepEqual(optimal.helpers,brute.helpers,id)
  const related=sharedHelperSelections(file,optimal)
  assert.equal(related.length,1)
  assert.equal(file.functions[related[0].index].name,'helper')
  assert.doesNotMatch(sourceLines(file.code,optimal.start,optimal.end),/\bbruteForce\s*\(/)
  assert.ok(related[0].fn.end<optimal.start)
  assert.deepEqual(sharedHelperSelections({...file,functions:[]},optimal),[])
 }
 assert.equal(sharedHelperSelections(files['bs-matrix-peak'],R['bs-matrix-peak'][0])[0].fn.name,'maxElement')
 assert.deepEqual(sharedHelperSelections(files['bs-lower-bound'],R['bs-lower-bound'][0]),[])
 const page=read('apps/web/src/roadmap/LessonPage.tsx')
 assert.match(page,/Required helpers for this approach/)
 assert.match(page,/including its helper calls/)
 assert.match(page,/otherFunctions/)
 assert.match(page,/contains comments only, not a C\+\+ implementation/)
})
test('review notes retain real source-specific defects and complexity differences',()=>{
 const a=(id,fn)=>R[id].find(x=>x.sourceName===fn)
 assert.match(a('binary-search','recursive').space,/log/)
 assert.match(a('bs-floor','optimal').note,/NONE/)
 assert.match(a('bs-first-last','optimal').note,/does not return\/print last/)
 assert.match(a('bs-rotated-duplicates','optimal').note,/key is never used/)
 assert.match(a('bs-rotated-min','optimalDuplicated').time,/O\(n\) worst/)
 assert.match(a('bs-rotation-count','optimal').note,/returns 0 rather than 2/)
 assert.match(a('bs-single-sorted','optimal').note,/returns −1 instead of 4/)
 assert.match(a('bs-peak','bruteForce').note,/undefined behavior/)
 assert.match(a('bs-integer-sqrt','bruteForce').time,/√x/)
 assert.match(a('bs-nth-root','optimal').note,/instead of mid/)
 assert.match(a('bs-koko','optimal').note,/INT_MIN/)
 assert.match(a('bs-smallest-divisor','optimal').note,/int/)
 for(const id of ['bs-book-allocation','bs-split-largest-sum','bs-painters-partition'])assert.match(a(id,'bruteForce').note,/returns −1/)
 assert.match(a('bs-matrix-search','optimal1').note,/mid%m, not mid%2/)
 assert.match(a('bs-row-max-ones','optimal').note,/all-zero/)
 assert.match(a('bs-matrix-peak','optimal').note,/row −1/)
})
test('comment-only detection does not confuse runnable files with missing implementations',()=>{
 for(const code of ['// TODO','  /* comment */\n // reminder \n','\r\n/* a\n b */\n'])assert.ok(isCommentOnlySource(code))
 for(const code of ['','    ','// header\nint main() {}','/* comment */ int x;', 'const char* s="// not just a comment";'])assert.ok(!isCommentOnlySource(code))
})
test('existing editorial URL aliases continue resolving to exact source methods',()=>{
 for(const p of lessons){
  const options=lessonApproaches(p.id,editorials[p.id])
  editorials[p.id].approaches.forEach((_,i)=>{
   const a=R[p.id]?.find(a=>a.editorialIndex===i)
   assert.equal(selectedApproach(options,'editorial-'+(i+1)).id,a?.id??'editorial-'+(i+1),p.id)
  })
 }
})
