import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/approach-model.ts')&&s==='./reviewed-approaches')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const {lessonApproaches,selectedApproach,defaultCodeMode,sourceLines,sourceUrl,sourceCommit,parseOriginal}=await import('../../apps/web/src/roadmap/approach-model.ts')
const {reviewedApproaches:R}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
const bundle=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/maths.json',import.meta.url),'utf8'))
const ids=problems.filter(p=>editorials[p.id].module==='maths').map(p=>p.id)
const entries=id=>R[id]
const opt=(id,fn)=>entries(id).find(x=>x.sourceName===fn)
const options=id=>lessonApproaches(id,editorials[id])

test('9 Maths lessons: 9 function excerpts and 3 input-reading program excerpts',()=>{
 assert.equal(ids.length,9)
 assert.deepEqual(Object.keys(bundle.files).sort(),[...ids].sort())
 let functions=0,programs=0
 for(const id of ids){
  const f=parseOriginal(bundle,id,editorials[id].sourcePath),reviews=entries(id)
  assert.ok(reviews?.length,id)
  const reviewedFunctions=[]
  for(const o of reviews){
   assert.ok(o.steps.length>=3&&o.steps.every(s=>s.trim().length>12),id)
   for(const key of ['idea','timeWhy','spaceWhy','note'])assert.ok(o[key].length>=25,id+' '+key)
   const excerpt=sourceLines(f.code,o.start,o.end)
   assert.ok(excerpt.trimEnd().endsWith('}'))
   assert.ok(sourceUrl(f.path,o).includes('/blob/'+sourceCommit+'/'))
   if(o.sourceKind==='program'){
    programs++;assert.equal(f.functions.length,0)
    assert.match(excerpt,/^int main\s*\(\s*\)\s*\{/)
    assert.match(excerpt,/cin\s*>>/)
    assert.equal(o.editorialIndex,undefined)
   }else{
    functions++
    reviewedFunctions.push({name:o.sourceName,start:o.start,end:o.end})
   }
  }
  assert.deepEqual(reviewedFunctions.sort((a,b)=>a.start-b.start),f.functions,id)
 }
 assert.deepEqual([functions,programs],[9,3])
})

test('all options and legacy editorial links have the intended code mode',()=>{
 for(const id of ids){
  const e=editorials[id],opts=options(id),review=entries(id)
  assert.equal(new Set(opts.map(o=>o.id)).size,opts.length,id)
  for(const [index] of e.approaches.entries()){
   const m=review.filter(r=>r.editorialIndex===index)
   assert.ok(m.length<=1)
   const old='editorial-'+(index+1),selected=selectedApproach(opts,old)
   assert.equal(selected.id,m[0]?.id??old,id)
   assert.equal(defaultCodeMode(e.sourcePath,selected,opts),m.length?'source':'reference',id)
  }
  for(const r of review){
   const selected=selectedApproach(opts,r.id)
   assert.equal(selected.source,r)
   assert.deepEqual(selected.steps,r.steps)
   assert.equal(defaultCodeMode(e.sourcePath,selected,opts),'source')
  }
 }
})

test('incorrect program branches and unsafe Armstrong sum do not replace corrected methods',()=>{
 for(const id of ['maths-count-digits','maths-reverse-number','maths-palindrome','maths-armstrong']){
  const opts=options(id),e=editorials[id]
  assert.equal(opts[0].source,undefined)
  assert.equal(defaultCodeMode(e.sourcePath,opts[0],opts),'reference')
  assert.equal(opts.at(-1).source.relatedOnly,true)
 }
 assert.match(opt('maths-count-digits','main').note,/prints 0 for input 0/)
 assert.match(opt('maths-reverse-number','main').note,/without printing/)
 assert.match(opt('maths-palindrome','main').note,/negative inputs/)
 assert.match(opt('maths-armstrong','isArmst').note,/undefined/)
 assert.match(opt('maths-armstrong','isArmst').space,/digit string/)
})

test('GCD distinguishes the two correct modulo functions from restricted scans and misspelled driver',()=>{
 const opts=options('maths-gcd'),e=editorials['maths-gcd']
 assert.equal(opts[0].source.sourceName,'euclidiean')
 assert.equal(selectedApproach(opts,'editorial-2').source.sourceName,'euclidiean')
 assert.equal(selectedApproach(opts,'editorial-1').source,undefined)
 assert.equal(defaultCodeMode(e.sourcePath,selectedApproach(opts,'editorial-1'),opts),'reference')
 assert.match(opt('maths-gcd','gcd').space,/stack/)
 for(const fn of ['better','brutforce']){
  assert.equal(opt('maths-gcd',fn).relatedOnly,true)
  assert.equal(opt('maths-gcd',fn).editorialIndex,undefined)
 }
 assert.match(bundle.files['maths-gcd'].code,/<< GCD\(a,b\)/)
 for(const r of entries('maths-gcd'))assert.match(r.note,/GCD|compile/)
})

test('factor storage, strict prime bound and fixed drivers remain explicit',()=>{
 const div=opt('maths-divisors','div'),factor=opt('maths-prime-factorization','primeFac'),sieve=opt('maths-sieve','countPrimes')
 assert.match(div.time,/k log k/)
 assert.match(div.space,/returned vector/)
 assert.equal(div.editorialIndex,undefined)
 assert.match(factor.note,/empty vector for 1/)
 assert.match(factor.space,/returned vector/)
 assert.equal(factor.editorialIndex,undefined)
 assert.match(sieve.note,/strictly excluded/)
 assert.match(sieve.space,/bits/)
 assert.equal(sieve.editorialIndex,1)
 assert.equal(opt('maths-prime','isPrime').editorialIndex,1)
})
