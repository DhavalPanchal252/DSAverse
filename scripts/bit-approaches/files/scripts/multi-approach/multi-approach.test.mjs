import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
registerHooks({resolve(s,c,n){
 if(c.parentURL?.endsWith('/approach-model.ts')&&s==='./reviewed-approaches')return n(s+'.ts',c)
 if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c)
 return n(s,c)
}})
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const {lessonApproaches,selectedApproach,defaultCodeMode,parseOriginal,sourceLines,sourceUrl,sourceCommit}=await import('../../apps/web/src/roadmap/approach-model.ts')
const {reviewedApproaches}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
const {formatSolution,sameSolutionTokens,solutionLines}=await import('../../apps/web/src/roadmap/solution-model.ts')
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
const bundleDir=new URL('../../apps/web/public/approach-sources/',import.meta.url)
const bundles=Object.fromEntries(readdirSync(bundleDir).map(f=>[f.replace(/\.json$/,''),JSON.parse(readFileSync(new URL(f,bundleDir),'utf8'))]))
const pinned=new Map(JSON.parse(read('scripts/advanced-strings/all-source-map.json')).map(x=>[x.path,x.sha]))
const records=new Map()
test('508 exact original UTF-8 files match pinned Git blob hashes and one-to-one lesson paths',()=>{
 assert.equal(Object.keys(bundles).length,20)
 const allPaths=[]
 for(const p of problems){
   const ed=editorials[p.id]
   if(!ed.sourcePath){assert.equal(p.id,'array-sum');continue}
   const r=parseOriginal(bundles[ed.module],p.id,ed.sourcePath)
   const bytes=Buffer.from(r.code,'utf8')
   const sha=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')
   assert.equal(sha,pinned.get(ed.sourcePath),p.id)
   assert.equal(r.sha,sha,p.id)
   records.set(p.id,r);allPaths.push(ed.sourcePath)
 }
 assert.equal(records.size,508)
 assert.equal(new Set(allPaths).size,508)
 assert.equal(Object.values(bundles).reduce((n,b)=>n+Object.keys(b.files).length,0),508)
 assert.equal([...records.values()].filter(r=>r.code==='').length,1)
})
test('full source and all detected function excerpts preserve code, exact source ranges, and copy text',()=>{
 let count=0
 for(const [id,r] of records){
   assert.equal(solutionLines(r.code).map(line=>line.map(t=>t.text).join('')).join('\n'),r.code,id)
   assert.ok(sameSolutionTokens(r.code,formatSolution(r.code)),id)
   for(const fn of r.functions){
     const excerpt=sourceLines(r.code,fn.start,fn.end)
     assert.ok(excerpt.includes(fn.name+'(')||new RegExp('\\b'+fn.name+'\\s*\\(').test(excerpt),id+' '+fn.name)
     assert.ok(excerpt.trim().endsWith('}'),id+' '+fn.name)
     count++
   }
 }
 assert.ok(count>900,count)
 assert.equal(sourceLines('a\r\nb\r\nc',2,2),'b\r\n')
 assert.equal(sourceLines('a\r\nb\r\nc',3,3),'c')
 assert.throws(()=>sourceLines('x',0,1))
 assert.throws(()=>sourceLines('x',1,2))
})
test('all editorial approaches accounted for; only reviewed mappings get source-specific claims',()=>{
 let authored=0,mapped=0
 for(const p of problems){
   const ed=editorials[p.id],options=lessonApproaches(p.id,ed)
   const reviewed=reviewedApproaches[p.id]??[]
   authored+=ed.approaches.length
   assert.ok(options.length>0,p.id)
   assert.equal(new Set(options.map(x=>x.id)).size,options.length,p.id)
   assert.equal(options.filter(x=>!x.source).length+reviewed.filter(x=>x.editorialIndex!==undefined).length,ed.approaches.length,p.id)
   assert.equal(selectedApproach(options,'not-real'),options[0])
   for(const o of options){
     assert.equal(selectedApproach(options,o.id),o)
     if(!o.source)continue
     mapped++
     const r=records.get(p.id),src=o.source
     assert.ok(r,p.id)
     assert.ok(src.timeWhy&&src.spaceWhy&&src.idea,src.id)
     const excerpt=sourceLines(r.code,src.start,src.end)
     if(src.sourceKind==='structure'){assert.match(excerpt,new RegExp('\\b(?:struct|class)\\s+'+src.sourceName+'\\s*\\{'));assert.ok(excerpt.trimEnd().endsWith('};'))}
     else for(const name of src.sourceName.split(' + '))assert.match(excerpt,new RegExp('\\b'+name+'\\s*\\('))
     if(src.sourceKind==='definition'){assert.match(excerpt,/^class Node\s*\{/);assert.ok(excerpt.trimEnd().endsWith('};'))}
     else if(src.sourceKind!=='structure')assert.ok(excerpt.trimEnd().endsWith('}'))
     assert.ok(sourceUrl(r.path,src).endsWith('#L'+src.start+'-L'+src.end))
     assert.ok(sameSolutionTokens(excerpt,formatSolution(excerpt)))
     if(src.steps)assert.deepEqual(o.steps,src.steps)
     else if(src.editorialIndex!==undefined)assert.deepEqual(o.steps,ed.approaches[src.editorialIndex].steps)
   }
 }
 assert.equal(authored,822)
 assert.equal(mapped,357)
 assert.equal(Object.keys(reviewedApproaches).length,191)
})
test('complexity cautions are source-specific rather than trusting names or comments',()=>{
 const two=lessonApproaches('two-sum',editorials['two-sum'])
 assert.deepEqual(two.map(x=>x.source.sourceName),['bruteForce','better','optimal'])
 assert.match(two[1].time,/average.*worst/)
 assert.match(two[2].time,/log/)
 assert.match(two[2].source.note,/Mutates/)
 const missing=reviewedApproaches['arrays-missing-number'].find(x=>x.sourceName==='better')
 assert.equal(missing.time,'O(n log n)')
 assert.match(missing.timeWhy,/std::map/)
 assert.match(reviewedApproaches['move-zeroes'][1].space,/input copy/)
 assert.match(reviewedApproaches['move-zeroes'][1].note,/a\[-1\]/)
 assert.match(reviewedApproaches['rotate-left-one'][0].note,/out-of-bounds/)
 assert.match(reviewedApproaches['dp-fibonacci'][1].note,/incorrect/)
})
test('bundle mismatch, corrupt range and unsafe path encoding are handled',()=>{
 const sample={version:1,commit:sourceCommit,files:{a:{path:'a b.cpp',code:'hi',sha:'a'.repeat(40),functions:[]}}}
 assert.equal(parseOriginal(sample,'a','a b.cpp').code,'hi')
 assert.throws(()=>parseOriginal(sample,'b','a b.cpp'))
 assert.throws(()=>parseOriginal(sample,'a','different'))
 assert.throws(()=>parseOriginal({...sample,commit:'moving'},'a','a b.cpp'))
 assert.throws(()=>parseOriginal({...sample,files:{a:{...sample.files.a,functions:[{name:'x',start:0,end:1}]}}},'a','a b.cpp'))
 assert.match(sourceUrl('folder/space #.cpp',{start:3,end:7}),/space%20%23.cpp#L3-L7$/)
})
test('UI keeps separate source/reference modes, changes approaches via URL, and handles incomplete sources',()=>{
 const page=read('apps/web/src/roadmap/LessonPage.tsx'),route=read('apps/web/src/roadmap/RoadmapSheet.tsx'),css=read('apps/web/src/roadmap/lesson-page.css')
 assert.match(route,/initialApproach=\{params.get\('approach'\)\}/)
 assert.match(route,/updated.set\('approach',approach\)/)
 assert.match(page,/onSolution=\{id=>activateAndFocus\('solution',id\)\}/)
 assert.match(page,/key=\{approach\?\.id\?\?'reference'\}/)
 assert.match(page,/GitHub source/)
 assert.match(page,/code=\{editorial.solution\}/)
 assert.match(page,/not mapped to this code selection/)
 assert.match(page,/Original GitHub file is empty/i)
 assert.match(page,/AbortController/)
 assert.match(page,/Retry/)
 assert.match(page,/sourceUrl\(original.path/)
 assert.match(page,/aria-pressed=\{option.id===approach.id\}/)
 assert.match(css,/lesson-comparison-scroll \{max-width:100%;overflow:auto/)
 assert.match(css,/@media\(max-width:600px\)/)
 assert.doesNotMatch(page,/dangerouslySetInnerHTML/)
})
