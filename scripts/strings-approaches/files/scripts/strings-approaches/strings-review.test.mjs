import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
registerHooks({resolve(s,c,n){
 if(c.parentURL?.endsWith('/approach-model.ts')&&s==='./reviewed-approaches')return n(s+'.ts',c)
 return n(s,c)
}})
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const {lessonApproaches,selectedApproach,defaultCodeMode,sharedHelperSelections,sourceLines,sourceUrl}=await import('../../apps/web/src/roadmap/approach-model.ts')
const {reviewedApproaches:R}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
const files=JSON.parse(read('apps/web/public/approach-sources/strings.json')).files
const lessons=problems.filter(p=>editorials[p.id].module==='strings')
const a=(id,fn='optimal')=>R['strings-'+id].find(x=>x.sourceName===fn)
test('14 Strings lessons: all 20 detected functions covered by 17 primary approaches and 3 helpers',()=>{
 assert.equal(lessons.length,14)
 assert.equal(Object.keys(files).length,14)
 let methods=0,functions=0,helpers=0
 for(const p of lessons){
  const file=files[p.id],ed=editorials[p.id],review=R[p.id]
  assert.equal(file.path,ed.sourcePath)
  assert.ok(review?.length,p.id)
  const accounted=[]
  for(const method of review){
   methods++
   const f=file.functions.find(f=>f.name===method.sourceName)
   assert.ok(f,p.id)
   assert.deepEqual([method.start,method.end],[f.start,f.end])
   assert.ok(method.steps.length>=3&&method.timeWhy.length>20&&method.spaceWhy.length>20)
   for(const range of [f,...(method.helpers??[])]){
    assert.deepEqual(range,file.functions.find(fn=>fn.name===range.name))
    accounted.push(range.name)
    assert.match(sourceLines(file.code,range.start,range.end),new RegExp('\\b'+range.name+'\\s*\\('))
    assert.ok(sourceUrl(file.path,range).endsWith('#L'+range.start+'-L'+range.end))
   }
   helpers+=method.helpers?.length??0
  }
  assert.deepEqual(accounted.sort(),file.functions.map(f=>f.name).sort(),p.id)
  assert.equal(new Set(review.map(a=>a.id)).size,review.length)
  functions+=accounted.length
 }
 assert.equal(methods,17)
 assert.equal(functions,20)
 assert.equal(helpers,3)
})
test('required comparator, sliding-window and center expansion helpers have their own exact selections',()=>{
 for(const [id,fn] of [['frequency-sort','comparator'],['exact-k-distinct','atmostK'],['longest-palindrome','helper']]){
  const file=files['strings-'+id],method=a(id),options=sharedHelperSelections(file,method)
  assert.equal(options.length,1)
  assert.equal(options[0].fn.name,fn)
  assert.deepEqual(options[0].fn,file.functions[options[0].index])
  assert.ok(options[0].fn.end<method.start)
  assert.deepEqual(sharedHelperSelections({...file,functions:[]},method),[])
 }
 assert.deepEqual(sharedHelperSelections(files['strings-reverse-words'],a('reverse-words')),[])
})
test('source-specific complexity, portability and contract gaps are explicit',()=>{
 assert.match(a('reverse-words').space,/input copy/)
 assert.match(a('largest-odd').note,/ASCII/)
 assert.match(a('common-prefix').time,/n L log/)
 assert.match(a('common-prefix').note,/Mutates/)
 assert.match(a('common-prefix').note,/n=0/)
 assert.match(editorials['strings-common-prefix'].sourceCaution,/cannot be a proper prefix/)
 assert.match(a('isomorphic').note,/returns true/)
 assert.match(a('rotation','bruteForce').note,/empty strings incorrectly return false/)
 assert.match(a('rotation').time,/no guaranteed linear bound/)
 assert.match(a('rotation').note,/string::npos/)
 assert.match(a('anagram').note,/out-of-bounds/)
 assert.match(a('atoi').note,/Windows \(LLP64\)/)
 assert.match(a('exact-k-distinct').note,/−6 instead of 0/)
 assert.match(a('exact-k-distinct').note,/5,000,050,000/)
 assert.match(a('beauty-sum').time,/n² u/)
 assert.match(a('longest-palindrome').note,/earliest start/)
})
test('legacy links resolve only exact source mappings; distinct algorithms preserve practice reference mode',()=>{
 const aliases=['remove-outer-parentheses','reverse-words','largest-odd','frequency-sort','parentheses-depth','longest-palindrome']
 for(const p of lessons){
  const ed=editorials[p.id],options=lessonApproaches(p.id,ed),id=p.id.replace('strings-','')
  const resolved=selectedApproach(options,'editorial-1')
  if(aliases.includes(id)){
   assert.equal(resolved.id,'source-optimal')
   assert.equal(defaultCodeMode(ed.sourcePath,resolved,options),'source')
  }else{
   assert.equal(resolved.id,'editorial-1')
   assert.equal(defaultCodeMode(ed.sourcePath,resolved,options),'reference')
  }
  for(const approach of options.filter(o=>o.source)){
   assert.equal(selectedApproach(options,approach.id),approach)
   assert.equal(defaultCodeMode(ed.sourcePath,approach,options),'source')
  }
 }
})
test('previous source IDs for rotation and anagram remain stable with reviewed steps',()=>{
 for(const id of ['rotation','anagram']){
  const options=lessonApproaches('strings-'+id,editorials['strings-'+id])
  for(const key of ['source-bruteforce','source-optimal']){
   const resolved=selectedApproach(options,key)
   assert.equal(resolved.id,key)
   assert.ok(resolved.steps.length>=3)
  }
 }
})
