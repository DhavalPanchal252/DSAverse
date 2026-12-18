import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
registerHooks({resolve(s,c,n){
 if(c.parentURL?.endsWith('/approach-model.ts')&&s==='./reviewed-approaches')return n(s+'.ts',c)
 return n(s,c)
}})
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const {lessonApproaches,selectedApproach,defaultCodeMode,sharedHelperSelections,relatedUtilitySelections,memberOperationSelections,sourceLines,sourceUrl}=await import('../../apps/web/src/roadmap/approach-model.ts')
const {reviewedApproaches:R}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
const files=JSON.parse(read('apps/web/public/approach-sources/stack-queue.json')).files
const lessons=problems.filter(p=>editorials[p.id].module==='stack-queue')
const a=(id,fn)=>R[id].find(x=>x.sourceName===fn)
test('32 lessons: 31 primary functions, 11 data structures, 56 member functions, 18 helpers',()=>{
 assert.equal(lessons.length,32)
 let methods=0,structures=0,members=0,helpers=0,functions=0
 for(const p of lessons){
  const f=files[p.id],ed=editorials[p.id],review=R[p.id];assert.equal(f.path,ed.sourcePath)
  const accounted=new Set(),primaries=new Set(),memberSet=new Set(),helperSet=new Set()
  for(const m of review){
   assert.ok(m.steps.length>=3&&m.timeWhy.length>20&&m.spaceWhy.length>20,p.id)
   if(m.sourceKind==='structure'){
    structures++;const snippet=sourceLines(f.code,m.start,m.end)
    assert.match(snippet,new RegExp('(?:struct|class) '+m.sourceName+'\\s*\\{'))
    assert.ok(snippet.trimEnd().endsWith('};'))
    assert.deepEqual(m.memberOperations,f.functions)
   }else{
    methods++;const fn=f.functions.find(x=>x.name===m.sourceName)
    assert.deepEqual([m.start,m.end],[fn.start,fn.end]);primaries.add(fn.name);accounted.add(fn.name)
   }
   for(const [key,set] of [['helpers',helperSet],['memberOperations',memberSet]])for(const range of m[key]??[]){
    assert.deepEqual(range,f.functions.find(fn=>fn.name===range.name))
    assert.ok(sourceUrl(f.path,range).endsWith('#L'+range.start+'-L'+range.end))
    if(key==='memberOperations'){assert.ok(range.start>=m.start&&range.end<=m.end)}
    set.add(range.name);accounted.add(range.name)
   }
   assert.deepEqual(memberOperationSelections(f,m).map(x=>x.fn),m.memberOperations??[])
   assert.deepEqual(sharedHelperSelections(f,m).map(x=>x.fn).sort((a,b)=>a.start-b.start),[...(m.helpers??[])].sort((a,b)=>a.start-b.start))
   assert.deepEqual(relatedUtilitySelections(f,m),[])
  }
  assert.deepEqual([...accounted].sort(),f.functions.map(x=>x.name).sort(),p.id)
  assert.ok([...primaries].every(x=>!helperSet.has(x)&&!memberSet.has(x)))
  assert.ok([...helperSet].every(x=>!memberSet.has(x)))
  functions+=accounted.size;members+=memberSet.size;helpers+=helperSet.size
 }
 assert.deepEqual([methods,structures,members,helpers,functions],[31,11,56,18,105])
})
test('class excerpts include member operations, linked Node definitions and constructors',()=>{
 for(const id of ['sq-stack-linked','sq-queue-linked','sq2-lru-cache']){
  const m=R[id][0],snippet=sourceLines(files[id].code,m.start,m.end)
  assert.match(snippet,/^class Node\s*\{/)
  assert.match(snippet,new RegExp('(?:class|struct) '+m.sourceName+'\\s*\\{'))
 }
 assert.match(read('apps/web/src/roadmap/LessonPage.tsx'),/Member operations/)
 assert.match(read('apps/web/src/roadmap/LessonPage.tsx'),/reviewed data structure/)
})
test('source-specific amortization, string copies, sentinels and overflow caveats',()=>{
 assert.match(a('sq-queue-stacks-lazy','MyQueue').time,/Θ\(n\)/)
 assert.match(a('sq-queue-stacks-lazy','MyQueue').timeWhy,/Θ\(n²\)/)
 for(const id of ['sq-prefix-infix','sq-postfix-infix','sq-postfix-prefix','sq2-prefix-postfix'])assert.match(R[id][0].time,/n²/)
 assert.match(a('sq2-nge-subset','better').note,/no output/)
 assert.match(a('sq2-nge-subset','optimal').note,/incorrectly returns 2/)
 assert.match(a('sq2-rainwater','optimal').note,/signed overflow/)
 assert.match(a('sq2-asteroids','optimal').note,/INT_MIN/)
 assert.match(a('sq2-subarray-ranges','optimal').spaceWhy,/O\(n\)/)
 assert.match(a('sq2-remove-k-digits','optimal').note,/empty string/)
 assert.match(a('sq2-histogram','optimal').note,/INT_MIN/)
 assert.match(a('sq2-window-max','bruteForce').note,/n=k=0/)
 assert.match(a('sq2-celebrity','optimal').note,/returns 0/)
 assert.match(a('sq2-lru-cache','LRUCache').note,/Capacity zero/)
})
test('source options and independent authored references preserve deep links',()=>{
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
