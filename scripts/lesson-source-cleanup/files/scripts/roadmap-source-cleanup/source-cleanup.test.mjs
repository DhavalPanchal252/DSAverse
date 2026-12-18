import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {registerHooks} from 'node:module'
registerHooks({resolve(specifier,context,next){
 if(context.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(specifier))return next(specifier+'.ts',context)
 if(context.parentURL?.endsWith('/approach-model.ts')&&specifier==='./reviewed-approaches')return next(specifier+'.ts',context)
 return next(specifier,context)
}})
const {buildSheet}=await import('../../apps/web/src/roadmap/model.ts')
const {editorials,problems}=await import('../../apps/web/src/arena/problems.ts')
const {parseOriginal,sourceCommit,isCommentOnlySource}=await import('../../apps/web/src/roadmap/approach-model.ts')
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
const catalog=JSON.parse(read('apps/web/public/catalog/index.json'))
const rows=buildSheet(catalog.items).flatMap(m=>m.rows)
const normalize=s=>s.replace(/\r\n/g,'\n')
test('all 509 roadmap entries have reviewed lessons; all 508 originals remain available in the Solution tab',()=>{
 assert.equal(rows.length,509)
 assert.equal(new Set(rows.map(r=>r.key)).size,509)
 assert.deepEqual(rows.map(r=>r.problemId).sort(),problems.map(p=>p.id).sort())
 const bundles=new Map(),paths=new Set(),sourceFree=[]
 const originals={nonempty:0,empty:0,commentOnly:0}
 assert.equal(catalog.commit,sourceCommit)
 for(const row of rows){
  const e=editorials[row.problemId]
  assert.ok(e.statement&&e.solution.includes('int main'),row.key)
  if(!row.source){assert.ok(!e.sourcePath);sourceFree.push(row.problemId);continue}
  assert.equal(row.source.path,e.sourcePath,row.key)
  if(!bundles.has(e.module))bundles.set(e.module,JSON.parse(read('apps/web/public/approach-sources/'+e.module+'.json')))
  const original=parseOriginal(bundles.get(e.module),row.problemId,e.sourcePath),raw=read('apps/web/public/catalog/sources/'+row.source.id+'.txt')
  const bytes=Buffer.from(original.code)
  assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),original.sha,row.key)
  assert.equal(normalize(raw),normalize(original.code),row.key)
  paths.add(original.path)
  if(!original.code.length)originals.empty++
  else if(isCommentOnlySource(original.code))originals.commentOnly++
  else originals.nonempty++
 }
 assert.equal(paths.size,508)
 assert.deepEqual(sourceFree,['array-sum'])
 assert.deepEqual(originals,{nonempty:505,empty:1,commentOnly:2})
})
test('roadmap has eight correctly aligned columns and no alternate C++ link on reviewed rows',()=>{
 const ui=read('apps/web/src/roadmap/RoadmapSheet.tsx'),css=read('apps/web/src/roadmap/sheet.css')
 assert.deepEqual([...ui.matchAll(/<th scope="col"(?: className="[^"]+")?>([^<]+)<\/th>/g)].map(m=>m[1]),['Done','Problem / topic','Difficulty','YouTube','LeetCode / GFG','Practice','Notes','Save'])
 assert.equal((ui.match(/<col className=/g)||[]).length,8);assert.match(ui,/colSpan=\{8\}/)
 assert.doesNotMatch(ui,/sheet-col-source|sheet-source-action|View C\+\+ source for/)
 assert.doesNotMatch(css,/sheet-col-source|sheet-source-action/)
 assert.match(css,/min-width:720px/)
 assert.match(ui,/p\?<Link to=\{path\}>\{row.title\}<\/Link>:row.source\?<Link to=\{`\/source\/\$\{row.source.id\}`\}/)
 assert.match(ui,/RememberedRegion memoryKey=/)
 assert.match(ui,/Solve \$\{row.title\} in Coding Arena/)
 assert.match(ui,/store.change\(rowKey,patch\)/)
})
test('sources remain discoverable and differentiated from the judged practice contract',()=>{
 const page=read('apps/web/src/roadmap/LessonPage.tsx'),archive=read('apps/web/src/SourceLibrary.tsx'),app=read('apps/web/src/App.tsx')
 for(const marker of ['GitHub source</button>','Practice reference</button>','Full original file','sourceLines(original.code','code={editorial.solution}','Open on GitHub','Original source could not be loaded'])assert.ok(page.includes(marker),marker)
 assert.doesNotMatch(page,/Original file archive|Original C\+\+ source|to=\{`\/source\//)
 assert.match(archive,/fetch\(sourceUrl\(entry.id\)/)
 assert.match(archive,/to=\{`\/source\/\$\{item.id\}`\}/)
 assert.match(archive,/Original GitHub file/)
 assert.match(app,/path="\/source\/:id" element=\{<SourcePage\/>\}/)
})

test('lesson rail only supplies external educational resources and expands when no resources remain',()=>{
 const page=read('apps/web/src/roadmap/LessonPage.tsx'),css=read('apps/web/src/roadmap/lesson-page.css')
 assert.match(page,/const hasResources=!!\(resources.youtube\|\|resources.practice\)/)
 assert.match(page,/tab==='solution'&&!hasResources\?' lesson-no-rail'/)
 assert.match(page,/\(tab!=='solution'\|\|hasResources\)&&<aside className="lesson-rail"/)
 assert.match(page,/\{hasResources&&<div className="lesson-resources"/)
 assert.match(page,/resources.youtube&&<a href=\{resources.youtube\}/)
 assert.match(page,/resources.practice&&<a href=\{resources.practice.url\}/)
 assert.match(page,/tab!=='solution'&&<LessonContents/)
 assert.match(css,/lesson-layout-grid.lesson-no-rail \{grid-template-columns:minmax\(0,1fr\)\}/)
 assert.match(css,/lesson-rail:has\(>:only-child\) \{grid-template-columns:minmax\(0,1fr\)\}/)
})
