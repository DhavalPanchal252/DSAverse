import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/approach-model.ts')&&s==='./reviewed-approaches')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const {lessonApproaches,selectedApproach,defaultCodeMode,sharedHelperSelections,sourceLines,sourceUrl,sourceCommit,parseOriginal}=await import('../../apps/web/src/roadmap/approach-model.ts')
const {reviewedApproaches}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
const bundle=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/recursion.json',import.meta.url),'utf8'))
const ids=problems.filter(p=>editorials[p.id].module==='recursion').map(p=>p.id)
const opt=(id,fn)=>reviewedApproaches[id].find(o=>o.sourceName===fn)
const ops=id=>lessonApproaches(id,editorials[id])
test('36 Recursion lessons, 41 source options, 74 distinct pinned functions',()=>{
 assert.equal(ids.length,36)
 assert.deepEqual(Object.keys(bundle.files).sort(),ids.sort())
 assert.deepEqual(Object.keys(reviewedApproaches).filter(k=>ids.includes(k)).sort(),ids)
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
 assert.deepEqual([total,functions],[41,74])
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
test('duplicate helper names stay paired with the right isolated implementation',()=>{
 const id='recursion-subsequence-sum',o=ops(id),f=bundle.files[id]
 assert.equal(o[0].source.sourceName,'checkSubsequenceSum')
 assert.equal(o[0].source.helpers[0].start,85)
 assert.equal(o.at(-1).source.sourceName,'countSubsequenceSum')
 assert.equal(o.at(-1).source.helpers[0].start,219)
 assert.equal(o.at(-1).source.relatedOnly,true)
 assert.match(o[0].source.note,/does not compile/)
 assert.match(sourceLines(f.code,85,85),/bool helper/)
 assert.match(sourceLines(f.code,219,219),/int helper/)
})
test('hardcoded, incompatible or unsafe original methods retain independent reference defaults',()=>{
 for(const id of ['recursion-print','recursion-print-name','recursion-normalized-palindrome','recursion-sort-stack','recursion-reverse-stack','recursion-binary-strings','backtracking-combination-sum','backtracking-sudoku']){
  const o=ops(id)
  assert.equal(o[0].source,undefined,id)
  assert.equal(o.at(-1).source.relatedOnly,true,id)
  assert.equal(defaultCodeMode(editorials[id].sourcePath,o[0],o),'reference',id)
 }
 assert.match(opt('recursion-print-name','printN').note,/undefined behavior/)
 assert.match(opt('recursion-factorial','fact').note,/13!/)
 const fib=ops('recursion-fibonacci')
 assert.equal(fib[0].source.sourceName,'fibo')
 assert.equal(selectedApproach(fib,'editorial-2').source,undefined)
 assert.equal(ops('backtracking-word-break').find(x=>x.id==='editorial-1').source,undefined)
})
test('costs account for actual value copies, output storage, and different duplicate handling',()=>{
 for(const [id,fn] of [['recursion-sort-stack','sortStack'],['recursion-reverse-stack','reverseStack']]){
  assert.match(opt(id,fn).time,/n³/)
  assert.match(opt(id,fn).note,/empty stack/)
 }
 assert.match(opt('recursion-binary-strings','solve').space,/n²/)
 assert.match(opt('recursion-power-set','AllPossibleStrings').space,/2\^n/)
 assert.match(opt('backtracking-unique-subsets','bruteForce').time,/n²/)
 assert.match(opt('backtracking-unique-subsets','optimal').steps[1],/equal/)
 assert.equal(ops('backtracking-permutations').filter(x=>x.source).length,2)
 assert.match(opt('backtracking-rat-maze','ratInMaze').space,/N²/)
 assert.match(opt('backtracking-word-search','exist').space,/L²/)
 assert.match(opt('backtracking-word-break','wordBreak').time,/2\^L/)
 assert.match(opt('backtracking-n-queens','solveNQueens').space,/n²/)
 assert.deepEqual(opt('backtracking-graph-coloring','graphColoring').helpers.map(x=>x.name),['isSafe','helper'])
 assert.match(opt('backtracking-expression-operators','addOperators').steps[2],/value−prev/)
})
