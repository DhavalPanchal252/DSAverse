import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/approach-model.ts')&&s==='./reviewed-approaches')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const {lessonApproaches,selectedApproach,defaultCodeMode,sharedHelperSelections,sourceLines,sourceUrl,sourceCommit,parseOriginal}=await import('../../apps/web/src/roadmap/approach-model.ts')
const {reviewedApproaches}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
const bundle=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/sorting.json',import.meta.url),'utf8'))
const ids=problems.filter(p=>editorials[p.id].module==='sorting').map(p=>p.id)
const opt=(id,fn)=>reviewedApproaches[id].find(o=>o.sourceName===fn)
const ops=id=>lessonApproaches(id,editorials[id])
test('8 Sorting lessons, 8 source options, 10 distinct pinned functions',()=>{
 assert.equal(ids.length,8)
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
 assert.deepEqual([total,functions],[8,10])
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

test('bubble flags differ and both corrected references remain independently accessible',()=>{
 for(const id of ['bubble-sort','sorting-recursive-bubble']){
  const o=ops(id)
  assert.equal(o[0].source,undefined)
  assert.equal(o.at(-1).source.relatedOnly,true)
  assert.equal(defaultCodeMode(editorials[id].sourcePath,o[0],o),'reference')
 }
 assert.match(opt('bubble-sort','bubble').time,/Θ\(n\) best/)
 assert.match(opt('bubble-sort','bubble').note,/diagnostic/)
 assert.match(opt('sorting-recursive-bubble','bubble').time,/best\/average\/worst/)
 assert.match(opt('sorting-recursive-bubble','bubble').note,/prevents early exit/)
 assert.match(bundle.files['sorting-recursive-bubble'].code,/if\(a\[i\]>a\[i\+1\]\) swap\(a\[i\],a\[i\+1\]\);\s+ISswap=1;/)
})
test('quick and merge helpers, range conventions and reference variants are separate',()=>{
 const q=ops('sorting-quick'),m=ops('sorting-merge'),qs=q.find(x=>x.source)
 assert.equal(qs.source.sourceName,'QuickSort')
 assert.deepEqual(qs.source.helpers,[{name:'Quick',start:4,end:24}])
 assert.match(qs.source.space,/Θ\(n\) worst stack/)
 assert.match(qs.source.timeWhy,/all-equal/)
 assert.match(qs.source.note,/three-way/)
 assert.equal(selectedApproach(q,'editorial-1').source,undefined)
 assert.match(m[0].source.space,/O\(n\) buffer/)
 assert.deepEqual(m[0].source.helpers,[{name:'merge',start:4,end:47}])
 assert.match(m[0].source.note,/fresh vector/)
 assert.equal(selectedApproach(m,'editorial-1').source,undefined)
})
test('stability, inversion counts and VLA driver limitations are source-specific',()=>{
 for(const id of ids){
  assert.match(reviewedApproaches[id][0].note,/nonstandard (C\+\+ variable-length array \(VLA\)|VLA)/)
  assert.match(bundle.files[id].code,/int arr\[n\]/)
 }
 for(const id of ['selection-sort','sorting-recursive-selection','sorting-quick'])assert.match(reviewedApproaches[id][0].note,/Unstable/)
 for(const id of ['bubble-sort','insertion-sort','sorting-merge','sorting-recursive-bubble','sorting-recursive-insertion'])assert.match(reviewedApproaches[id][0].note,/Stable/)
 for(const id of ['insertion-sort','sorting-recursive-insertion']){
  assert.match(reviewedApproaches[id][0].time,/n\+I/)
  assert.match(reviewedApproaches[id][0].note,/shift/)
  assert.equal(selectedApproach(ops(id),'editorial-1').source,undefined)
 }
})
