import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/approach-model.ts')&&s==='./reviewed-approaches')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const {lessonApproaches,selectedApproach,defaultCodeMode,sourceLines,sourceUrl,sourceCommit,parseOriginal}=await import('../../apps/web/src/roadmap/approach-model.ts')
const {reviewedApproaches:R}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
const bundle=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/stl.json',import.meta.url),'utf8'))
const ids=problems.filter(p=>editorials[p.id].module==='stl').map(p=>p.id)
const entry=id=>R['stl-'+id][0]
test('22 STL lessons: 21 fixed demo main ranges and one comparator implementation',()=>{
 assert.equal(ids.length,22);assert.deepEqual(Object.keys(bundle.files).sort(),[...ids].sort())
 let demos=0,functions=0
 for(const id of ids){const r=parseOriginal(bundle,id,editorials[id].sourcePath),reviews=R[id];assert.equal(reviews.length,1,id)
  const o=reviews[0],excerpt=sourceLines(r.code,o.start,o.end)
  assert.ok(excerpt.trimEnd().endsWith('}'),id);assert.ok(sourceUrl(r.path,o).includes('/blob/'+sourceCommit+'/'))
  assert.ok(o.steps.length>=3&&o.steps.every(s=>s.trim().length>12),id)
  for(const key of ['idea','timeWhy','spaceWhy','note'])assert.ok(o[key].length>=25,id+' '+key)
  if(o.sourceKind==='demo'){demos++;assert.equal(r.functions.length,0);assert.match(excerpt,/^int main\s*\(\s*\)\s*\{/);assert.doesNotMatch(excerpt,/cin\s*>>/);assert.equal(o.editorialIndex,undefined);assert.equal(o.relatedOnly,true)}
  else{functions++;assert.deepEqual(r.functions,[{name:o.sourceName,start:o.start,end:o.end}]);assert.equal(id,'stl-sort-2')}
 }
 assert.deepEqual([demos,functions],[21,1])
})
test('fixed demo deep links preserve independent parameterized Practice reference',()=>{
 for(const id of ids){const e=editorials[id],opts=lessonApproaches(id,e),o=R[id][0],selected=selectedApproach(opts,o.id)
  assert.equal(new Set(opts.map(x=>x.id)).size,opts.length);assert.equal(selected.source,o);assert.deepEqual(selected.steps,o.steps);assert.equal(defaultCodeMode(e.sourcePath,selected,opts),'source')
  const legacy=selectedApproach(opts,'editorial-1')
  if(id==='stl-sort-2'){assert.equal(legacy.id,'source-comp');assert.equal(defaultCodeMode(e.sourcePath,legacy,opts),'source')}
  else {assert.equal(legacy.id,'editorial-1');assert.equal(opts[0],legacy);assert.equal(defaultCodeMode(e.sourcePath,legacy,opts),'reference');assert.equal(opts.at(-1).source,o)}
 }
})
test('ordered set compile error and unordered declaration do not claim runnable algorithms',()=>{
 const s=entry('sets'),u=entry('unorderset')
 assert.match(s.time,/Not runnable/);assert.match(s.note,/does not|compilation fails/);assert.match(s.note,/redeclar/)
 assert.equal((bundle.files['stl-sets'].code.match(/auto it =/g)||[]).length,3)
 assert.match(u.time,/no operations run/);assert.match(u.note,/not a solver/);assert.match(u.note,/no lower_bound or upper_bound/)
 assert.doesNotMatch(bundle.files['stl-unorderset'].code,/st\.(insert|find|contains)\(/)
})
test('iterator and erase notes preserve bounds, tie semantics and invalidation differences',()=>{
 assert.match(entry('iterator-begin').note,/elements, not raw bytes/);assert.match(entry('iterator-end').note,/sentinel/)
 assert.match(entry('lower-bound').note,/>= x/);assert.match(entry('lower-bound').note,/> x/)
 assert.match(entry('lists').note,/bidirectional/);assert.match(entry('multisets').note,/exactly two elements/)
 assert.match(entry('vector-insert').note,/reallocation invalidates/);assert.match(entry('vector-erase').note,/empty range/)
 assert.match(entry('maxelement').note,/first maximal/)
})
test('container-specific costs and actual output differ from generalized methods',()=>{
 assert.match(entry('stack').space,/additional stack copy/);assert.match(entry('map').note,/inserts absent keys/)
 assert.match(entry('vector').note,/not inherently faster/);assert.match(entry('popcount').note,/compiler-specific/)
 assert.match(entry('priorityqueue').note,/not fully sorted/);assert.match(entry('permutation').time,/P·L/)
 assert.match(entry('sort-2').note,/strict weak ordering/);assert.match(entry('sort-2').time,/n log/)
 assert.match(entry('sort').space,/implementation-dependent/)
})
