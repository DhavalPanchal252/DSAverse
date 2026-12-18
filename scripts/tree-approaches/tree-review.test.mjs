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
const files=JSON.parse(read('apps/web/public/approach-sources/binary-trees.json')).files
const lessons=problems.filter(p=>editorials[p.id].module==='binary-trees')
const a=(id,fn)=>R[id].find(x=>x.sourceName===fn)
test('35 lessons: 37 implementations, 3 classes and all 71 detected functions reviewed',()=>{
 assert.equal(lessons.length,35)
 let methods=0,structures=0,helpers=0,utilities=0,members=0
 for(const p of lessons){
  const f=files[p.id],ed=editorials[p.id],review=R[p.id];assert.equal(f.path,ed.sourcePath)
  const accounted=new Set(),primary=new Set(),h=new Set(),u=new Set(),m=new Set()
  for(const option of review){
   assert.ok(option.steps.length>=3&&option.timeWhy.length>20&&option.spaceWhy.length>20,p.id)
   const excerpt=sourceLines(f.code,option.start,option.end)
   if(option.sourceKind==='structure'){
    structures++
    assert.ok(excerpt.startsWith('class '+option.sourceName))
    assert.ok(excerpt.trimEnd().endsWith('};'))
    assert.deepEqual(option.memberOperations,f.functions.filter(fn=>fn.start>=option.start&&fn.end<=option.end))
   }else{
    methods++;const fn=f.functions.find(x=>x.name===option.sourceName)
    assert.deepEqual([option.start,option.end],[fn.start,fn.end]);primary.add(fn.name)
    assert.ok(excerpt.trimEnd().endsWith('}'))
   }
   for(const [key,selection,set] of [['helpers',sharedHelperSelections,h],['relatedUtilities',relatedUtilitySelections,u],['memberOperations',memberOperationSelections,m]]){
    for(const range of option[key]??[]){
     assert.deepEqual(range,f.functions.find(fn=>fn.name===range.name))
     assert.ok(sourceUrl(f.path,range).endsWith('#L'+range.start+'-L'+range.end))
     set.add(range.name)
    }
    assert.deepEqual(selection(f,option).map(x=>x.fn),option[key]??[])
   }
  }
  for(const s of [primary,h,u,m])for(const name of s){assert.ok(!accounted.has(name),p.id+': '+name);accounted.add(name)}
  assert.deepEqual([...accounted].sort(),f.functions.map(x=>x.name).sort(),p.id)
  helpers+=h.size;utilities+=u.size;members+=m.size
 }
 assert.deepEqual([methods,structures,helpers,utilities,members],[37,3,17,6,11])
})
test('old editorial deep links remain valid; source-only and distinct reference modes remain separate',()=>{
 for(const p of lessons){
  const ed=editorials[p.id],opts=lessonApproaches(p.id,ed)
  for(let i=0;i<ed.approaches.length;i++){
   const mapped=R[p.id].find(a=>a.editorialIndex===i)
   const old=selectedApproach(opts,'editorial-'+(i+1))
   assert.equal(old.id,mapped?.id??'editorial-'+(i+1))
   assert.equal(defaultCodeMode(ed.sourcePath,old,opts),mapped?'source':'reference')
  }
  for(const m of R[p.id]){
   const o=selectedApproach(opts,m.id);assert.equal(o.id,m.id)
   assert.equal(defaultCodeMode(ed.sourcePath,o,opts),'source')
  }
 }
})
test('class selections contain full structure and source-specific differences remain explicit',()=>{
 for(const [id,name] of [['bt-boundary','Solution'],['bt-dfs-codec','Codec'],['bt-bfs-codec','Codec']]){
  const m=a(id,name),source=sourceLines(files[id].code,m.start,m.end)
  assert.equal(m.sourceKind,'structure')
  assert.match(source,/public:/)
  assert.ok(m.memberOperations.length>=2)
 }
 assert.match(a('bt-max-path-sum','maxPathSum').note,/INT_MIN instead of the Arena NONE/)
 assert.match(a('bt-max-path-sum','maxPathSum').note,/6,442,450,941/)
 assert.match(a('bt-spread-time','amountOfTime').note,/last preorder match/)
 assert.match(a('bt-max-width','maxWidth').note,/casts maxi to int/)
 assert.match(a('bt-lca','lowestCommonAncestor').note,/one missing pointer/)
 assert.match(a('bt-convert-children-sum','changeTree').note,/4,294,967,294/)
 assert.match(a('bt-morris-preorder','preorderTraversal').note,/restoring the original tree/)
 assert.match(a('bt-flatten','flattenMorris').note,/no restoration is intended/)
 assert.match(a('bt-bfs-codec','Codec').note,/empty string for null/)

 assert.equal(R['bt-zigzag'].length,2)
 assert.equal(R['bt-flatten'].length,2)
 assert.equal(R['bt-recursive-orders'].length,3)
})
