import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {registerHooks} from 'node:module'
registerHooks({resolve(s,c,n){
 if(c.parentURL?.endsWith('/approach-model.ts')&&s==='./reviewed-approaches')return n(s+'.ts',c)
 return n(s,c)
}})
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const {reviewedApproaches:R}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
const {exceptionalSourceAudit,exceptionalSourceAudits,lessonApproaches,selectedApproach,defaultCodeMode,isCommentOnlySource,parseOriginal,sourceCommit,sourceUrl}=await import('../../apps/web/src/roadmap/approach-model.ts')
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
const dir=new URL('../../apps/web/public/approach-sources/',import.meta.url)
const bundles=Object.fromEntries(readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>[f.slice(0,-5),JSON.parse(readFileSync(new URL(f,dir),'utf8'))]))
const counts={
 arrays:[42,40,92], 'binary-search':[32,30,69], sorting:[8,8,8], basics:[31,31,32], stl:[22,22,22], maths:[9,9,12],
 recursion:[36,36,41], hashing:[6,6,6], strings:[14,14,17], 'linked-lists':[32,32,61], 'stack-queue':[32,32,42],
 'bit-manipulation':[25,25,49], 'sliding-window':[13,13,24], heaps:[12,12,18], greedy:[15,15,17],
 'binary-trees':[35,35,40], bst:[14,14,20], graphs:[58,58,59], dp:[58,58,174], 'advanced-strings':[15,15,18]
}
test('all 509 unique curriculum entries are audited: 505 mapped original lessons and exactly four exceptions',()=>{
 assert.equal(problems.length,509);assert.equal(new Set(problems.map(p=>p.id)).size,509)
 assert.equal(Object.keys(R).length,505);assert.equal(Object.values(R).reduce((n,r)=>n+r.length,0),821)
 const ids=problems.map(p=>p.id);assert.deepEqual(Object.keys(editorials).sort(),[...ids].sort())
 assert.deepEqual(Object.keys(exceptionalSourceAudits).sort(),['array-sum','arrays-recursive-bubble-review','bs-gas-stations','bs-insert-position'])
 assert.deepEqual(Object.keys(R).sort(),ids.filter(id=>!exceptionalSourceAudit(id)).sort())
 assert.equal(exceptionalSourceAudit('not-a-lesson'),undefined);assert.equal(exceptionalSourceAudit('constructor'),undefined)
 const actual={}
 for(const p of problems){
  const e=editorials[p.id],audit=exceptionalSourceAudit(p.id),r=R[p.id]
  assert.equal(Boolean(r?.length)+Boolean(audit),1,p.id)
  assert.ok(e.solution.includes('int main'),p.id)
  const m=actual[e.module]??=[0,0,0]
  m[0]++;m[1]+=r?1:0;m[2]+=r?.length??0
 }
 assert.deepEqual(actual,counts)
})
test('the four exceptions match actual source identity and content, never invented function excerpts',()=>{
 const kinds={}
 for(const [id,audit] of Object.entries(exceptionalSourceAudits)){
  const e=editorials[id],file=bundles[e.module].files[id]
  assert.equal(e.sourcePath,audit.path);assert.equal(R[id],undefined)
  assert.ok(audit.title.length>12&&audit.detail.length>80,id)
  kinds[audit.kind]=(kinds[audit.kind]??0)+1
  if(audit.kind==='no-source'){
   assert.equal(audit.sha,null);assert.equal(file,undefined)
   assert.ok(Object.values(bundles).every(b=>!Object.hasOwn(b.files,id)))
  }else{
   const original=parseOriginal(bundles[e.module],id,audit.path),bytes=Buffer.from(original.code)
   const sha=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')
   assert.equal(original.sha,sha);assert.equal(sha,audit.sha)
   assert.equal(original.functions.length,0)
   assert.ok(sourceUrl(original.path).includes('/blob/'+sourceCommit+'/'))
   if(audit.kind==='empty')assert.equal(bytes.length,0)
   else assert.ok(isCommentOnlySource(original.code))
  }
 }
 assert.deepEqual(kinds,{'no-source':1,empty:1,'comment-only':2})
 assert.match(exceptionalSourceAudit('bs-insert-position').detail,/duplicates, empty arrays/)
 assert.match(exceptionalSourceAudit('bs-gas-stations').detail,/rounding upward/)
})
test('every selectable approach opens the correct source mode, including legacy and exceptional links',()=>{
 let sources=0,references=0,authored=0
 for(const p of problems){
  const e=editorials[p.id],options=lessonApproaches(p.id,e),audit=exceptionalSourceAudit(p.id)
  assert.ok(options.length,p.id);assert.equal(new Set(options.map(o=>o.id)).size,options.length,p.id)
  assert.equal(selectedApproach(options,'not-a-valid-approach'),options[0])
  for(const o of options){
   assert.equal(selectedApproach(options,o.id),o,p.id)
   assert.equal(defaultCodeMode(e.sourcePath,o,options),o.source?'source':'reference',p.id)
   if(o.source)sources++;else references++
  }
  e.approaches.forEach((_,i)=>{
   const mapped=R[p.id]?.find(o=>o.editorialIndex===i)
   assert.equal(selectedApproach(options,'editorial-'+(i+1)).id,mapped?.id??'editorial-'+(i+1),p.id)
   authored++
  })
  if(audit){
   assert.equal(options.length,e.approaches.length);assert.ok(options.every(o=>!o.source))
   assert.equal(defaultCodeMode(e.sourcePath,selectedApproach(options,null),options),'reference',p.id)
  }
 }
 assert.equal(sources,821);assert.equal(authored,822);assert.equal(references,498);assert.equal(sources+references,1319)
})
test('exception notices reach Editorial and Solution; source files remain inspectable without fake selectors',()=>{
 const page=read('apps/web/src/roadmap/LessonPage.tsx')
 assert.match(page,/function SourceAuditNotice\(\{audit\}/)
 assert.match(page,/exceptionalSourceAudit\(problem.id\)/)
 assert.match(page,/EditorialContent editorial=\{editorial\} options=\{options\} audit=\{audit\}/)
 assert.match(page,/LessonContents tab=\{tab\} editorial=\{editorial\} audit=\{audit\}/)
 assert.match(page,/id="lesson-source-notes".*SourceAuditNotice audit=\{audit\}/)
 assert.match(page,/SourceCodePanel key=.*audit=\{exceptionalSourceAudit\(problemId\)\}/)
 assert.match(page,/mode==='reference'\?<\>\s*\{audit&&<SourceAuditNotice audit=\{audit\}\/>\}/)
 assert.match(page,/editorial.sourcePath&&<div className="lesson-code-modes"/)
 assert.match(page,/GitHub source<\/button>/)
 assert.match(page,/Practice reference<\/button>/)
 assert.match(page,/original.code.length>0&&!isCommentOnlySource\(original.code\)&&<label/)
 assert.match(page,/original.code.length===0\?<\>\{audit\?<SourceAuditNotice/)
 assert.match(page,/sourceUrl\(original.path/)
 assert.match(page,/code=\{editorial.solution\}/)
 assert.match(page,/code=\{rangeValid\?sourceLines\(original.code,range!.start,range!.end\):original.code\}/)
})
