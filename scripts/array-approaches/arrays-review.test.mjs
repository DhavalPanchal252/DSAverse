import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
registerHooks({resolve(s,c,n){
 if(c.parentURL?.endsWith('/approach-model.ts')&&s==='./reviewed-approaches')return n(s+'.ts',c)
 return n(s,c)
}})
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const {lessonApproaches,selectedApproach,defaultCodeMode,sourceLines}=await import('../../apps/web/src/roadmap/approach-model.ts')
const {reviewedApproaches:R}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
const files=JSON.parse(read('apps/web/public/approach-sources/arrays.json')).files
const lessons=problems.filter(p=>editorials[p.id].module==='arrays')
test('all 42 array lessons covered: 40 original nonempty files, one empty and one independent lesson',()=>{
 assert.equal(lessons.length,42)
 assert.equal(Object.keys(files).length,41)
 let methods=0,functions=0,covered=0
 for(const p of lessons){
  const ed=editorials[p.id],file=files[p.id],options=lessonApproaches(p.id,ed)
  assert.ok(options.length)
  if(p.id==='array-sum'){
   assert.equal(ed.sourcePath,null)
   assert.equal(file,undefined)
   assert.equal(R[p.id],undefined)
   continue
  }
  assert.equal(file.path,ed.sourcePath)
  if(p.id==='arrays-recursive-bubble-review'){
   assert.equal(file.code,'')
   assert.equal(R[p.id],undefined)
   continue
  }
  assert.ok(file.code.length)
  const approaches=R[p.id]
  assert.ok(approaches?.length,p.id)
  covered++
  methods+=approaches.length
  const names=[]
  for(const a of approaches){
   const group=a.sourceName.split(' + ')
   names.push(...group)
   const ranges=group.map(name=>file.functions.find(fn=>fn.name===name))
   assert.ok(ranges.every(Boolean),a.sourceName)
   assert.equal(a.start,Math.min(...ranges.map(r=>r.start)))
   assert.equal(a.end,Math.max(...ranges.map(r=>r.end)))
   assert.ok(sourceLines(file.code,a.start,a.end).trimEnd().endsWith('}'))
   assert.ok(a.steps?.length>=2,a.id+' must explain implementation steps')
   assert.ok(a.timeWhy.length>10&&a.spaceWhy.length>10,a.id)
  }
  assert.equal(new Set(names).size,names.length,'No helper is falsely duplicated as another standalone approach')
  assert.deepEqual(names.sort(),file.functions.map(f=>f.name).sort(),p.id)
  functions+=names.length
 }
 assert.equal(covered,40)
 assert.equal(methods,92)
 assert.equal(functions,98)
})
test('implementation pitfalls and algorithm-specific complexity corrections stay explicit',()=>{
 const a=(id,name)=>R[id].find(x=>x.sourceName===name)
 assert.match(a('linear-search','linerS').note,/later/)
 assert.match(a('linear-search','linerS').time,/input copy/)
 assert.match(a('arrays-rotate-left-d','optimal').note,/RIGHT rotation/)
 assert.match(a('arrays-consecutive-ones','maxConsOnes').note,/INT_MIN/)
 assert.equal(a('arrays-longest-subarray-sum','better').time,'O(n²)')
 assert.match(a('arrays-longest-subarray-sum','optimal').note,/nonnegative/)
 assert.match(a('arrays-majority-half','optimal').note,/> n\/2/)
 assert.match(a('arrays-majority-third','optimal').note,/undefined behavior/)
 assert.match(a('arrays-matrix-zeroes','bruteForce').note,/legitimate −1/)
 assert.match(a('arrays-rotate-matrix','optimal').note,/last row/)
 assert.match(a('arrays-three-sum','better').note,/index n−1/)
 assert.equal(a('arrays-longest-consecutive','linearSearch + bruteForce').time,'O(n³) worst')
 assert.match(a('arrays-longest-zero-sum','optimal').space,/O\(n\)/)
 assert.match(a('arrays-repeating-missing','optimal').note,/int operands/)
 assert.match(a('arrays-count-subarrays-sum','optimal').note,/5,000,050,000/)
 assert.equal(a('arrays-next-permutation','bruteForce').time,'O(n)')
 assert.match(a('arrays-pascal-triangle','approach3').name,/separate subproblem/)
 assert.match(a('arrays-merge-sorted-buffer','optimal').note,/capacity|allocating/)
})
test('previous editorial deep links resolve to the exact now-mapped source method',()=>{
 for(const p of problems){
  const ed=editorials[p.id],options=lessonApproaches(p.id,ed)
  ed.approaches.forEach((_,i)=>{
   const mapped=R[p.id]?.find(a=>a.editorialIndex===i)
   const selected=selectedApproach(options,'editorial-'+(i+1))
   assert.equal(selected.id,mapped?.id??'editorial-'+(i+1),p.id)
  })
 }
})
test('unmatched editorial choices in reviewed lessons default to independent reference; original remains available',()=>{
 for(const p of lessons){
  const ed=editorials[p.id],options=lessonApproaches(p.id,ed)
  for(const option of options){
   const expected=!ed.sourcePath||(!option.source&&options.some(x=>x.source))?'reference':'source'
   assert.equal(defaultCodeMode(ed.sourcePath,option,options),expected)
  }
 }
 const page=read('apps/web/src/roadmap/LessonPage.tsx')
 assert.match(page,/defaultCodeMode\(editorial.sourcePath,approach,options\)/)
 assert.match(page,/SourceCodePanel key=\{approach\?\.id\?\?'reference'\}/)
 assert.match(page,/GitHub source<\/button>/)
 assert.match(page,/Practice reference<\/button>/)
})
