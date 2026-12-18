import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/approach-model.ts')&&s==='./reviewed-approaches')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const {lessonApproaches,selectedApproach,defaultCodeMode,sharedHelperSelections,sourceLines,sourceUrl,sourceCommit,parseOriginal}=await import('../../apps/web/src/roadmap/approach-model.ts')
const {reviewedApproaches}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
const bundle=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/dp.json',import.meta.url),'utf8'))
const ids=problems.filter(p=>editorials[p.id].module==='dp').map(p=>p.id)
const opt=(id,fn)=>reviewedApproaches['dp-'+id].find(o=>o.sourceName===fn)
const ops=id=>lessonApproaches('dp-'+id,editorials['dp-'+id])
test('58 DP lessons, 174 source options, 251 distinct pinned functions',()=>{
 assert.equal(ids.length,58)
 assert.deepEqual(Object.keys(bundle.files).sort(),ids.sort())
 assert.deepEqual(Object.keys(reviewedApproaches).filter(k=>k.startsWith('dp-')).sort(),ids)
 let total=0,functions=0
 for(const id of ids){
  const original=parseOriginal(bundle,id,editorials[id].sourcePath)
  const covered=new Map()
  for(const o of reviewedApproaches[id]){
   total++
   assert.ok(original.functions.some(f=>f.name===o.sourceName&&f.start===o.start&&f.end===o.end),id)
   for(const key of ['idea','timeWhy','spaceWhy','note'])assert.ok(o[key].length>=25,id+' '+key)
   assert.equal(o.steps.length,3);assert.equal(new Set(o.steps).size,3)
   assert.ok(o.steps.every(s=>s.trim().length>12),id)
   assert.ok(sourceUrl(original.path,o).includes('/blob/'+sourceCommit+'/'))
   assert.ok(sourceLines(original.code,o.start,o.end).trim().endsWith('}'))
   const primary={name:o.sourceName,start:o.start,end:o.end}
   covered.set(o.start,primary)
   assert.deepEqual(sharedHelperSelections(original,o).map(x=>x.fn),o.helpers??[],id)
   for(const h of o.helpers??[])covered.set(h.start,h)
  }
  assert.deepEqual([...covered.values()].sort((a,b)=>a.start-b.start),original.functions,id)
  functions+=covered.size
 }
 assert.deepEqual([total,functions],[174,251])
})
test('all source and legacy approach URLs select their matching code modes',()=>{
 for(const id of ids){
  const e=editorials[id],o=lessonApproaches(id,e),r=reviewedApproaches[id]
  assert.equal(selectedApproach(o,null),o[0])
  assert.ok(!o[0].source?.relatedOnly)
  for(const [index] of e.approaches.entries()){
   const mapped=r.filter(x=>x.editorialIndex===index)
   assert.ok(mapped.length<=1)
   const old='editorial-'+(index+1)
   const current=selectedApproach(o,old)
   assert.equal(current.id,mapped[0]?.id??old,id)
   assert.equal(defaultCodeMode(e.sourcePath,current,o),mapped.length?'source':'reference')
  }
  for(const x of r){
   const current=selectedApproach(o,x.id)
   assert.equal(current.source,x);assert.equal(defaultCodeMode(e.sourcePath,current,o),'source')
   assert.deepEqual(current.steps,x.steps)
  }
 }
})
test('broken Fibonacci and LCS originals are isolated with working alternatives',()=>{
 const fib=ops('fibonacci'),lcs=ops('lcs-length')
 assert.equal(fib.at(-1).id,'source-tabulation')
 assert.equal(fib.at(-1).source.relatedOnly,true)
 assert.equal(selectedApproach(fib,'editorial-3').source,undefined)
 assert.match(fib.at(-1).source.note,/dp\[n\]/)
 assert.equal(lcs.at(-1).source.relatedOnly,true)
 assert.match(lcs.at(-1).source.note,/sxreturn/)
 assert.match(sourceLines(bundle.files['dp-lcs-length'].code,137,137),/sxreturn/)
 assert.deepEqual(lcs.at(-1).source.helpers.map(x=>x.name),['solve'])
})
test('one-array / two-row methods and independent authored algorithms stay distinct',()=>{
 for(const slug of ['subset-sum','partition-equal-subset','minimum-sum-partition','partitions-difference','target-sum','count-subsets-sum','coin-change-min','coin-change-combinations','unique-paths-obstacles','minimum-path-sum','frog-jump-k','palindrome-partition-cuts']){
  assert.ok(ops(slug).some(x=>x.id==='editorial-3'&&!x.source),slug)
 }
 assert.match(opt('knapsack-01','spaceOptimized1').steps[1],/descending/)
 assert.match(opt('knapsack-unbounded','spaceOptimizedOneArray').steps[1],/ascending/)
 assert.match(opt('distinct-subsequences','numDistinctOptimal').steps[1],/descending/)
 assert.match(opt('triangle-minimum-path','spaceOptimized2').steps[1],/left to right/)
 assert.match(opt('palindrome-partition-cuts','memoization').time,/n³/)
 assert.equal(ops('palindrome-partition-cuts').find(x=>x.id==='editorial-2').source,undefined)
})
test('source-specific boundary, sentinel, overflow and class notes are retained',()=>{
 assert.match(opt('max-nonadjacent','solve').time,/worst-case/)
 assert.match(opt('minimum-falling-path','memoization').note,/const int INF/)
 assert.match(opt('cherry-pickup-2','tabulation').note,/−10\^8/)
 assert.match(opt('wildcard-matching','memoization').time,/m²/)
 assert.match(opt('matrix-chain','tabulation').note,/1000,1000,2000/)
 assert.match(opt('number-of-lis','findNumberOfLIS').note,/int/)
 assert.match(opt('partition-array-max-sum','tabulation').note,/negative-only/)
 assert.deepEqual(opt('maximal-rectangle','maximalRectangle').helpers.map(x=>x.name),['findNse','findPse','findMax'])
 assert.match(opt('count-square-submatrices','countSquares').note,/class Solution/)
})
