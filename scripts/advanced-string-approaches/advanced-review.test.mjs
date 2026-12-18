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
const files=JSON.parse(read('apps/web/public/approach-sources/advanced-strings.json')).files
const lessons=problems.filter(p=>editorials[p.id].module==='advanced-strings')
const a=(id,fn)=>R['astr-'+id].find(x=>x.sourceName===fn)
test('15 Advanced Strings lessons: 43 exact source functions accounted for by 18 primary approaches, 24 required helpers and one related utility',()=>{
 assert.equal(lessons.length,15)
 assert.equal(Object.keys(files).length,15)
 let methods=0,functions=0,helpers=0,utilities=0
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
   for(const range of [f,...(method.helpers??[]),...(method.relatedUtilities??[])]){
    assert.deepEqual(range,file.functions.find(fn=>fn.name===range.name))
    accounted.push(range.name)
    assert.match(sourceLines(file.code,range.start,range.end),new RegExp('\\b'+range.name+'\\s*\\('))
    assert.ok(sourceUrl(file.path,range).endsWith('#L'+range.start+'-L'+range.end))
   }
   helpers+=method.helpers?.length??0
   utilities+=method.relatedUtilities?.length??0
  }
  assert.deepEqual(accounted.sort(),file.functions.map(f=>f.name).sort(),p.id)
  assert.equal(new Set(review.map(a=>a.id)).size,review.length)
  functions+=accounted.length
 }
 assert.equal(methods,18)
 assert.equal(functions,43)
 assert.equal(helpers,24)
 assert.equal(utilities,1)
})
test('hash demo is a related utility, not incorrectly marked as a dependency; all required helper ranges are exact',()=>{
 const file=files['astr-substring-hash'],method=a('substring-hash','isEqual')
 assert.deepEqual(sharedHelperSelections(file,method).map(h=>h.fn.name),['buildPower','buildPrefixHash','getHash'])
 const utility=relatedUtilitySelections(file,method)
 assert.equal(utility.length,1)
 assert.equal(utility[0].fn.name,'computeHash')
 assert.deepEqual(utility[0].fn,file.functions[utility[0].index])
 assert.deepEqual(relatedUtilitySelections({...file,functions:[]},method),[])
 for(const p of lessons)for(const m of R[p.id]){
  assert.equal(sharedHelperSelections(files[p.id],m).length,m.helpers?.length??0)
  assert.equal(relatedUtilitySelections(files[p.id],m).length,m.relatedUtilities?.length??0)
 }
 assert.deepEqual(sharedHelperSelections(files['astr-happy-prefix-hash'],a('happy-prefix-hash','longestPrefixKMP')),[])
 const page=read('apps/web/src/roadmap/LessonPage.tsx')
 assert.match(page,/Related original utilities/)
 assert.match(page,/not a required call/)
 assert.match(page,/Full original file for any global constants/)
})
test('collision counterexamples, actual algorithmic limitations and complexity explanations are retained',()=>{
 const h=s=>[...s].reduce(([v,p],c)=>[(v+BigInt(c.charCodeAt(0)-96)*p)%1000000007n,p*31n%1000000007n],[0n,1n])[0]
 const x='vemtjico',y='fmrvwwxk'
 assert.notEqual(x,y);assert.equal(h(x),619225862n);assert.equal(h(x),h(y))
 const s=x+x+y+y,echo=new Set()
 for(let l=1;2*l<=s.length;l++)for(let i=0;i+2*l<=s.length;i++)if(s.slice(i,i+l)===s.slice(i+l,i+2*l))echo.add(s.slice(i,i+2*l))
 assert.equal(echo.size,3);assert.equal(new Set([...echo].map(h)).size,2)
 assert.match(a('substring-hash','isEqual').note,/619225862/)
 assert.match(a('rabin-karp','search').note,/incorrectly matches index 0/)
 assert.match(a('distinct-echo-substrings','distinctEchoSubstrings').note,/returns 2 although 3/)
 assert.match(a('longest-duplicate-substring','longestDupSubstring').note,/"cdcdabab" returns "cd" instead of "ab"/)
 assert.match(a('longest-duplicate-substring','longestDupSubstring').time,/worst-case/)
 assert.match(a('repeated-string-match','repeatedStringMatch').note,/divides by zero/)
 assert.match(a('repeated-substring-pattern','repeatedSubstringPattern').note,/n=0 guard/)
 assert.match(a('count-and-say','countAndSayRecursive').space,/O\(n\) stack/)
 assert.match(a('z-function','zFunction').space,/input copy/)
 assert.match(a('first-occurrence','strStr').space,/copies/)
 assert.match(a('count-palindromic-subsequences-5','countPalindromes').spaceWhy,/29,040,000/)
})
test('source and authored deep links stay valid; collision-unsafe source is not used for verified algorithms',()=>{
 for(const p of lessons){
  const ed=editorials[p.id],options=lessonApproaches(p.id,ed)
  for(const [i] of ed.approaches.entries()){
   const mapped=R[p.id].find(m=>m.editorialIndex===i)
   const resolved=selectedApproach(options,'editorial-'+(i+1))
   assert.equal(resolved.id,mapped?.id??'editorial-'+(i+1),p.id)
   assert.equal(defaultCodeMode(ed.sourcePath,resolved,options),mapped?'source':'reference')
  }
 }
 for(const [id,i] of [['substring-hash',3],['rabin-karp',3],['distinct-echo-substrings',2],['longest-duplicate-substring',2]]){
  const options=lessonApproaches('astr-'+id,editorials['astr-'+id])
  assert.equal(selectedApproach(options,'editorial-'+i).source,undefined)
 }
 assert.equal(selectedApproach(lessonApproaches('astr-min-parentheses-add',editorials['astr-min-parentheses-add']),'source-minaddtomakevalidstack').source.sourceName,'minAddToMakeValidStack')
})
test('periodic matching editorial steps retain complete formulas rather than split tokens',()=>{
 const e=editorials['astr-repeated-string-match']
 assert.deepEqual(e.approaches.map(a=>a.steps.length),[3,3,3])
 assert.match(e.approaches[0].steps[1],/ceil\(\(offset\+length\(b\)\)\/length\(a\)\)/)
 assert.match(e.approaches[2].steps[1],/length\(a\)\+length\(b\)−1/)
})
