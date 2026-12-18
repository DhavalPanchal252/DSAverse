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
const files=JSON.parse(read('apps/web/public/approach-sources/bst.json')).files
const lessons=problems.filter(p=>editorials[p.id].module==='bst')
const a=(id,fn)=>R[id].find(x=>x.sourceName===fn)
test('14 lessons: 20 source approaches and all 34 detected functions reviewed',()=>{
 assert.equal(lessons.length,14)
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
 assert.deepEqual([methods,structures,helpers,utilities,members],[20,0,10,4,0])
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
test('mismatched source is preserved but never presented as actual key search',()=>{
 assert.equal(files['bst-search'].code,files['bst-min-max'].code)
 assert.equal(files['bst-search'].sha,files['bst-min-max'].sha)
 assert.ok(R['bst-search'].every(x=>x.relatedOnly&&x.editorialIndex===undefined))
 const ed=editorials['bst-search'],opts=lessonApproaches('bst-search',ed)
 assert.equal(opts[0].id,'editorial-2')
 assert.equal(defaultCodeMode(ed.sourcePath,opts[0],opts),'reference')
 assert.match(a('bst-search','findMin').note,/no search-by-key function/)
 assert.equal(opts.length,4)
})
test('source-specific rank, sentinel, mutation, duplicate, overflow, ownership and membership cautions',()=>{
 assert.match(a('bst-min-max','findMin').note,/dereferences/)
 assert.match(a('bst-floor','findMaxFork').note,/legitimate key −1/)
 assert.match(a('bst-insert','insertIntoBST').note,/duplicate insertions no-ops/)
 assert.match(a('bst-kth-smallest','kthSmallestRecursive').timeWhy,/no general O\(h\+k\)/)
 assert.match(a('bst-kth-largest','kthLargest_Method2').timeWhy,/Worst case Θ\(n\)/)
 assert.match(a('bst-kth-smallest','kthSmallestMorris').note,/restores every modified right link/)
 assert.match(a('bst-lca','LCA_Iterative').note,/no membership validation/)
 assert.match(a('bst-from-preorder','bstFromPreorder_Method1').note,/does not enforce a lower bound/)
 assert.match(a('bst-two-sum','findTarget').note,/4,294,967,293/)
 assert.match(a('bst-recover','recoverTree').note,/sentinel leaks every invocation/)
 assert.match(a('bst-recover','recoverTree').note,/declarations outside selected functions/)
})
