import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/approach-model.ts')&&s==='./reviewed-approaches')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {lessonApproaches,selectedApproach,defaultCodeMode,sourceLines,sourceUrl,sourceCommit,parseOriginal}=await import('../../apps/web/src/roadmap/approach-model.ts')
const {reviewedApproaches:R}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
const bundle=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/basics.json',import.meta.url),'utf8'))
const ids=problems.filter(p=>editorials[p.id].module==='basics').map(p=>p.id)
const id=n=>'cpp-basics-'+String(n).padStart(2,'0')
const entry=n=>R[id(n)][0]
test('31 Basics lessons have 32 exact reviewed ranges and source-specific steps',()=>{
 assert.equal(ids.length,31);assert.deepEqual(Object.keys(bundle.files).sort(),[...ids].sort())
 let programs=0,demos=0,functions=0
 for(const k of ids){
  const e=editorials[k],r=parseOriginal(bundle,k,e.sourcePath)
  assert.equal(R[k].length,k===id(8)?2:1)
  for(const o of R[k]){
   const code=sourceLines(r.code,o.start,o.end)
   assert.ok(code.trimEnd().endsWith('}'),k)
   assert.ok(sourceUrl(r.path,o).includes('/blob/'+sourceCommit+'/'))
   assert.ok(o.steps.length>=3&&o.steps.every(s=>s.trim().length>12),k)
   for(const key of ['idea','note','timeWhy','spaceWhy'])assert.ok(o[key].length>=25,k+' '+key)
   if(o.sourceKind==='program'){programs++;assert.match(code,/^int main\s*\(/);assert.match(code,/cin\s*>>|getline\(cin/)}
   else if(o.sourceKind==='demo'){demos++;assert.equal(k,id(7));assert.equal(o.relatedOnly,true);assert.doesNotMatch(code,/cin\s*>>/)}
   else{functions++;assert.equal(k,id(8));assert.ok(r.functions.some(f=>f.name===o.sourceName&&f.start===o.start&&f.end===o.end))}
  }
 }
 assert.deepEqual([programs,demos,functions],[29,1,2])
})
test('mismatched originals and non-returning helpers retain authored Practice defaults',()=>{
 for(const n of [1,2,3,4,7,8,16,27]){
  const k=id(n),e=editorials[k],options=lessonApproaches(k,e)
  assert.equal(options[0].id,'editorial-1',k)
  assert.equal(defaultCodeMode(e.sourcePath,options[0],options),'reference',k)
  for(const o of R[k]){
   assert.equal(o.relatedOnly,true);assert.equal(o.editorialIndex,undefined)
   const selected=selectedApproach(options,o.id);assert.equal(selected.source,o)
   assert.equal(defaultCodeMode(e.sourcePath,selected,options),'source',k)
  }
 }
 assert.match(entry(1).note,/one-line Practice/)
 assert.match(entry(2).note,/32-bit on Windows/)
 assert.match(entry(3).note,/whitespace, not at a backspace/)
 assert.match(entry(4).note,/expects just the integer/)
 assert.match(entry(7).note,/No input is read/)
 for(const o of R[id(8)]){assert.match(o.note,/return statement/);assert.match(o.time,/undefined behavior/)}
 assert.match(entry(27).note,/only when n=5/)
})
test('equivalent output but distinct pattern constructions keep both authored and original methods',()=>{
 for(const n of [18,19,26,28,29,31]){
  const k=id(n),e=editorials[k],options=lessonApproaches(k,e)
  assert.equal(options.length,2,k);assert.equal(options[0].source,entry(n))
  assert.equal(selectedApproach(options,'editorial-1').source,undefined)
  assert.equal(defaultCodeMode(e.sourcePath,options[1],options),'reference')
 }
 for(const n of [5,6,9,10,11,12,13,14,15,17,20,21,22,23,24,25,30]){
  const k=id(n),e=editorials[k],options=lessonApproaches(k,e)
  assert.equal(options.length,1,k);assert.equal(selectedApproach(options,'editorial-1').source,entry(n))
 }
 assert.match(entry(16).note,/same|repeats lesson 15/)
 assert.match(entry(26).note,/single loop/)
 assert.match(entry(31).note,/minimum distance to an edge/)
})
test('pattern contracts preserve indentation and internal gaps and distinguish duplicated center rows',()=>{
 assert.equal(matchesProblemOutput('  *  \n *** \n*****\n','  *\n ***\n*****',id(15)),true)
 assert.equal(matchesProblemOutput('*\n***\n*****','  *\n ***\n*****',id(15)),false)
 assert.equal(matchesProblemOutput('1  1\n1221','1    1\n1221',id(21)),false)
 assert.match(entry(18).note,/n=1 skips/)
 assert.match(entry(28).note,/both narrowest rows/)
 assert.match(entry(29).note,/one row/)
 assert.match(entry(21).note,/limits n to 9/)
 assert.match(entry(22).note,/not executed/)
})
