import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/approach-model.ts')&&s==='./reviewed-approaches')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const {lessonApproaches,selectedApproach,defaultCodeMode,sourceLines,sourceUrl,sourceCommit,parseOriginal}=await import('../../apps/web/src/roadmap/approach-model.ts')
const {reviewedApproaches:R}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
const bundle=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/hashing.json',import.meta.url),'utf8'))
const ids=problems.filter(p=>editorials[p.id].module==='hashing').map(p=>p.id)
const entry=id=>R['hashing-'+id][0]
const options=id=>lessonApproaches(id,editorials[id])
test('six Hashing lessons: two exact functions and four input-reading main programs',()=>{
 assert.equal(ids.length,6)
 assert.deepEqual(Object.keys(bundle.files).sort(),[...ids].sort())
 let functions=0,programs=0
 for(const id of ids){
  const r=parseOriginal(bundle,id,editorials[id].sourcePath),reviews=R[id];assert.equal(reviews.length,1)
  const o=reviews[0],excerpt=sourceLines(r.code,o.start,o.end)
  assert.ok(excerpt.trimEnd().endsWith('}'),id)
  assert.ok(sourceUrl(r.path,o).includes('/blob/'+sourceCommit+'/'))
  assert.ok(o.steps.length>=3&&o.steps.every(s=>s.trim().length>12))
  for(const key of ['idea','timeWhy','spaceWhy','note'])assert.ok(o[key].length>=25,id+' '+key)
  if(o.sourceKind==='program'){
   programs++;assert.equal(r.functions.length,0);assert.match(excerpt,/^int main\s*\(\s*\)\s*\{/);assert.match(excerpt,/cin\s*>>/)
  }else{
   functions++;assert.deepEqual(r.functions,[{name:o.sourceName,start:o.start,end:o.end}])
  }
 }
 assert.deepEqual([functions,programs],[2,4])
})
test('source options and legacy editorial links retain the intended code mode',()=>{
 for(const id of ids){
  const e=editorials[id],opts=options(id),o=R[id][0]
  assert.equal(new Set(opts.map(x=>x.id)).size,opts.length)
  const legacy=selectedApproach(opts,'editorial-1')
  assert.equal(legacy.id,o.editorialIndex===0?o.id:'editorial-1')
  assert.equal(defaultCodeMode(e.sourcePath,legacy,opts),o.editorialIndex===0?'source':'reference')
  assert.equal(selectedApproach(opts,o.id).source,o)
  assert.deepEqual(selectedApproach(opts,o.id).steps,o.steps)
  assert.equal(defaultCodeMode(e.sourcePath,selectedApproach(opts,o.id),opts),'source')
  if(o.relatedOnly){assert.equal(opts[0].source,undefined);assert.equal(opts.at(-1).source,o)}
 }
})
test('integer and character scans distinguish repeat count, driver contract and string copy',()=>{
 const a=entry('linear-frequency'),s=entry('character-scan')
 assert.match(a.time,/nq/);assert.match(a.space,/Θ\(1\)/);assert.match(a.note,/hard-codes key 2/)
 assert.match(s.space,/input copy/);assert.match(s.timeWhy,/value-parameter copy/)
 assert.match(s.note,/without a copy/);assert.equal(s.editorialIndex,undefined)
 assert.match(bundle.files['hashing-character-scan'].code,/hashh\(char key , string a\)/)
})
test('direct address bounds and signed byte limitation are explicit',()=>{
 const i=entry('integer-table'),c=entry('character-table')
 assert.match(i.note,/\[0,12\]/);assert.match(i.note,/out of bounds/);assert.match(i.space,/13/)
 assert.match(c.note,/signed char values can be negative/);assert.match(c.note,/unsigned char/)
 assert.match(c.note,/Unicode code points/);assert.match(c.space,/256/)
 assert.match(bundle.files['hashing-character-table'].code,/hash\[a\[i\]\]/)
})
test('hash map miss insertion and ordered-map ties preserve corrected separate reference',()=>{
 const m=entry('map-frequency'),e=entry('frequency-extrema')
 assert.match(m.time,/\(n \+ q\)·v/);assert.match(m.spaceWhy,/including absent keys/);assert.match(m.note,/iteration order is unspecified/)
 assert.match(m.note,/find/);assert.equal(m.relatedOnly,true);assert.match(bundle.files['hashing-map-frequency'].code,/cout << mp\[num\]/)
 assert.match(e.time,/log\(u \+ 1\)/);assert.match(e.note,/smallest integer for BOTH ties/);assert.match(e.note,/−1/)
 assert.equal(e.relatedOnly,true);assert.match(bundle.files['hashing-frequency-extrema'].code,/map<int, int> mp/)
})
