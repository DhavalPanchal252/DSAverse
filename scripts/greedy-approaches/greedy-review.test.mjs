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
const files=JSON.parse(read('apps/web/public/approach-sources/greedy.json')).files
const lessons=problems.filter(p=>editorials[p.id].module==='greedy')
const a=(id,fn)=>R[id].find(x=>x.sourceName===fn)
test('15 lessons: 17 original methods and 4 required helper functions',()=>{
 assert.equal(lessons.length,15)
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
 assert.deepEqual([methods,helpers],[17,4])
})
test('correctness caveats distinguish reachability, endpoint conventions, width, allocation and empty inputs',()=>{
 assert.match(a('greedy-fractional-knapsack','knapsack').note,/0.007813/)
 assert.match(a('greedy-fractional-knapsack','knapsack').space,/copied price/)
 assert.match(a('greedy-maximum-meetings','maxMeetings').note,/endTime=−1/)
 assert.match(a('greedy-jump-minimum','jumpRange').note,/does not terminate/)
 assert.match(a('greedy-jump-minimum','jumpGreedy').note,/returns 2 rather than −1/)
 assert.match(a('greedy-minimum-platforms','minPlatform').note,/returns 1 for n=0/)
 assert.match(a('greedy-job-sequencing','jobSequencing').space,/O\(n\+D\)/)
 assert.match(a('greedy-job-sequencing','jobSequencing').note,/4 GB/)
 assert.match(a('greedy-candy-allocation','candy').note,/5,000,050,000/)
 assert.match(a('greedy-shortest-job-first','averageWaitingTime').note,/2,500,000,000/)
 assert.match(a('greedy-lru-page-faults','pageFaults').note,/C=0/)
 assert.match(a('greedy-lru-page-faults','pageFaults').note,/variable-length-array/)
 assert.match(a('greedy-insert-interval','insertInterval').note,/Mutates newInterval/)
 assert.match(a('greedy-merge-intervals','mergeIntervals').note,/Touching closed endpoints merge/)
 assert.match(a('greedy-nonoverlapping-intervals','eraseOverlapIntervals').note,/touching endpoints are compatible/)
})
test('only actual matching methods map to authored approaches; distinct algorithms remain selectable',()=>{
 for(const id of ['greedy-fractional-knapsack','greedy-maximum-meetings','greedy-jump-minimum','greedy-minimum-platforms','greedy-job-sequencing','greedy-candy-allocation','greedy-shortest-job-first','greedy-lru-page-faults','greedy-nonoverlapping-intervals']){
  const p=lessons.find(p=>p.id===id),opts=lessonApproaches(id,editorials[id])
  assert.ok(p);assert.ok(opts.some(o=>o.id==='editorial-'+editorials[id].approaches.length&&!o.source),id)
 }
})
test('both legacy deep links select their correct original or independent editorial approach',()=>{
 for(const p of lessons){
  const ed=editorials[p.id],opts=lessonApproaches(p.id,ed)
  for(let i=0;i<ed.approaches.length;i++){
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
