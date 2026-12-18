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
const files=JSON.parse(read('apps/web/public/approach-sources/sliding-window.json')).files
const lessons=problems.filter(p=>editorials[p.id].module==='sliding-window')
const a=(id,fn)=>R[id].find(x=>x.sourceName===fn)
test('13 lessons: 24 source approaches and 5 required helper functions',()=>{
 assert.equal(lessons.length,13)
 let methods=0,helpers=0
 for(const p of lessons){
  const f=files[p.id],ed=editorials[p.id],review=R[p.id];assert.equal(f.path,ed.sourcePath)
  const accounted=new Set(),primary=new Set(),helperSet=new Set()
  for(const m of review){
   methods++;assert.ok(m.steps.length>=3&&m.timeWhy.length>20&&m.spaceWhy.length>20,p.id)
   const fn=f.functions.find(x=>x.name===m.sourceName)
   assert.deepEqual([m.start,m.end],[fn.start,fn.end]);accounted.add(fn.name);primary.add(fn.name)
   assert.ok(sourceLines(f.code,m.start,m.end).trimEnd().endsWith('}'))
   for(const range of m.helpers??[]){
    assert.deepEqual(range,f.functions.find(fn=>fn.name===range.name))
    assert.ok(sourceUrl(f.path,range).endsWith('#L'+range.start+'-L'+range.end))
    helperSet.add(range.name);accounted.add(range.name)
   }
   assert.deepEqual(sharedHelperSelections(f,m).map(x=>x.fn),m.helpers??[])
  }
  assert.deepEqual([...accounted].sort(),f.functions.map(x=>x.name).sort(),p.id)
  assert.ok([...primary].every(x=>!helperSet.has(x)))
  helpers+=helperSet.size
 }
 assert.deepEqual([methods,helpers],[24,5])
})
test('overflow, parity, distinct-bound and compilation cautions are source-specific',()=>{
 assert.match(a('window-longest-at-most-sum','optimal').note,/overflow/)
 assert.match(a('window-card-points','optimal').note,/overflow/)
 assert.match(a('window-nice-subarrays','optimal').note,/returns 0 rather than 4/)
 assert.match(a('window-nice-subarrays','bruteForce').note,/negative odd/)
 assert.match(a('window-binary-sum','optimal').note,/5,000,050,000/)
 assert.match(a('window-character-replacement','optimal').note,/stale max/)
 assert.match(files['window-character-replacement'].code,/^Binary Subarrays With Sum$/m)
 assert.match(a('window-character-replacement','bruteForce').note,/fails to compile/)
 assert.match(a('window-exact-k-distinct','optimal').time,/worst hash work/)
 assert.match(a('window-minimum-substring','bruteForce').time,/m\+n/)
 assert.match(a('window-minimum-subsequence','optimal').space,/O\(1\) working state/)
 assert.equal(a('window-minimum-subsequence','optimal').editorialIndex,undefined)
 assert.equal(a('window-all-three-characters','optimal').editorialIndex,undefined)
 assert.equal(a('window-character-replacement','optimal').editorialIndex,undefined)
})
test('both legacy deep links select their correct original or independent editorial approach',()=>{
 for(const p of lessons){
  const ed=editorials[p.id],opts=lessonApproaches(p.id,ed)
  for(const i of [0,1]){
   const mapped=R[p.id].find(a=>a.editorialIndex===i)
   const old=selectedApproach(opts,'editorial-'+(i+1))
   assert.equal(old.id,mapped?.id??'editorial-'+(i+1))
   assert.equal(defaultCodeMode(ed.sourcePath,old,opts),mapped?'source':'reference')
  }
 }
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
