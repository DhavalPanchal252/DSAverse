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
const files=JSON.parse(read('apps/web/public/approach-sources/bit-manipulation.json')).files
const lessons=problems.filter(p=>editorials[p.id].module==='bit-manipulation')
const a=(id,fn)=>R[id].find(x=>x.sourceName===fn)
test('25 lessons: 46 original methods, 3 fixed demonstrations and 1 required helper',()=>{
 assert.equal(lessons.length,25)
 let methods=0,demos=0,helpers=0,functions=0
 for(const p of lessons){
  const f=files[p.id],ed=editorials[p.id],review=R[p.id];assert.equal(f.path,ed.sourcePath)
  const accounted=new Set(),primaries=new Set(),helperSet=new Set()
  for(const m of review){
   assert.ok(m.steps.length>=3&&m.timeWhy.length>20&&m.spaceWhy.length>20,p.id)
   if(m.sourceKind==='demo'){
    demos++;assert.equal(f.functions.length,0)
    const snippet=sourceLines(f.code,m.start,m.end)
    assert.match(snippet,/^int main\s*\(\s*\)\s*\{/)
    assert.ok(snippet.trimEnd().endsWith('}'))
    assert.equal(m.editorialIndex,undefined)
   }else{
    methods++;const fn=f.functions.find(x=>x.name===m.sourceName)
    assert.deepEqual([m.start,m.end],[fn.start,fn.end]);primaries.add(fn.name);accounted.add(fn.name)
   }
   for(const range of m.helpers??[]){
    assert.deepEqual(range,f.functions.find(fn=>fn.name===range.name))
    assert.ok(sourceUrl(f.path,range).endsWith('#L'+range.start+'-L'+range.end))
    helperSet.add(range.name);accounted.add(range.name)
   }
   assert.deepEqual(sharedHelperSelections(f,m).map(x=>x.fn),m.helpers??[])
  }
  assert.deepEqual([...accounted].sort(),f.functions.map(x=>x.name).sort(),p.id)
  assert.ok([...primaries].every(x=>!helperSet.has(x)))
  functions+=accounted.size;helpers+=helperSet.size
 }
 assert.deepEqual([methods,demos,helpers,functions],[46,3,1,47])
})
test('fixed demonstrations are labelled, not mapped to parameterized practice references',()=>{
 for(const id of ['bit-complements','bit-operators','bit-xor-swap']){
  const ed=editorials[id],opts=lessonApproaches(id,ed),m=R[id][0]
  assert.equal(m.sourceKind,'demo')
  assert.equal(defaultCodeMode(ed.sourcePath,selectedApproach(opts,'source-main'),opts),'source')
  assert.equal(defaultCodeMode(ed.sourcePath,selectedApproach(opts,'editorial-1'),opts),'reference')
 }
 const page=read('apps/web/src/roadmap/LessonPage.tsx')
 assert.match(page,/reviewed demonstration/)
 assert.match(page,/fixed demonstration, not a parameterized Arena solution/)
})
test('signed width, overflow, portability and deterministic output cautions reflect source code',()=>{
 assert.match(a('bit-decimal-binary','decimalToBinary4').note,/loop indefinitely/)
 assert.match(a('bit-binary-decimal','binaryToDecimal1').note,/31-character string/)
 assert.match(a('bit-power-of-two','checkNumber').note,/2147483648/)
 assert.match(a('bit-set-rightmost-unset','optimal').note,/INT_MAX/)
 assert.match(a('bit-clear-rightmost-set','optimal').note,/INT_MIN−1/)
 assert.match(a('bit-popcount','buildInMethod').note,/__builtin_popcountll/)
 assert.match(a('bit2-single-number-ii','better3').note,/returns 1 rather than 2/)
 assert.match(a('bit2-single-number-iii','optimal').note,/\[3,2\]/)
 assert.match(a('bit2-xor-range','findRangeXOR').note,/L=0,R=3/)
 assert.match(a('bit2-divide-integers','optimal').note,/violating the no-multiplication rule/)
 assert.match(a('bit2-alternating-binary','bruteForce').note,/n≥64/)
 assert.match(a('bit2-unique-binary','bruteForce').time,/O\(n²\) expected/)
 assert.match(a('bit2-unique-binary','bitmaskMethod').note,/n≤16/)
 assert.match(a('bit2-unique-binary','bruteForce').note,/rather than 11/)
})
test('source options and safe reference deep links remain selectable',()=>{
 for(const p of lessons){
  const ed=editorials[p.id],opts=lessonApproaches(p.id,ed),mapped=R[p.id].find(a=>a.editorialIndex===0)
  const old=selectedApproach(opts,'editorial-1')
  assert.equal(old.id,mapped?.id??'editorial-1')
  assert.equal(defaultCodeMode(ed.sourcePath,old,opts),mapped?'source':'reference')
  for(const m of R[p.id]){
   const o=selectedApproach(opts,m.id);assert.equal(o.id,m.id)
   assert.equal(defaultCodeMode(ed.sourcePath,o,opts),'source')
  }
 }
})
