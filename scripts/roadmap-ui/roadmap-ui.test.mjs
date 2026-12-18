import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
registerHooks({resolve(specifier,context,next){
 if(context.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(specifier))return next(specifier+'.ts',context)
 if(context.parentURL?.endsWith('/roadmap/presentation.ts')&&specifier==='./model')return next(specifier+'.ts',context)
 return next(specifier,context)
}})
const {buildSheet,matches,stats}=await import('../../apps/web/src/roadmap/model.ts')
const {roadmapView,isRoadmapFiltered}=await import('../../apps/web/src/roadmap/presentation.ts')
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
const catalog=JSON.parse(read('apps/web/public/catalog/index.json'))
const sheet=buildSheet(catalog.items),rows=sheet.flatMap(m=>m.rows)
const defaults={query:'',module:'all',level:'all',status:'all'}
test('Refined roadmap displays the actual entire 509-entry, 20-module curriculum exactly once',()=>{
 const view=roadmapView(sheet,defaults,{})
 assert.equal(view.filtered,false);assert.equal(view.visible.length,20);assert.equal(view.visibleCount,509);assert.deepEqual(view.totals,{total:509,done:0,ready:509,bookmarks:0})
 const displayed=view.visible.flatMap(m=>m.groups.flatMap(g=>g.rows))
 assert.equal(new Set(displayed.map(r=>r.key)).size,509)
 assert.ok(displayed.every((row,i)=>row===rows[i])||displayed.every(row=>rows.includes(row)))
 assert.equal(view.next.key,rows[0].key)
})
test('Query, module and difficulty filters use real rows while leaving complete totals intact',()=>{
 const p=rows.find(r=>r.problemId==='two-sum')
 const state={[p.key]:{done:true,bookmark:true}}
 const filters={...defaults,query:'two sum',module:p.module,level:p.level}
 const view=roadmapView(sheet,filters,state)
 assert.equal(view.filtered,true);assert.equal(view.visible.length,1)
 assert.ok(view.visible[0].groups.flatMap(g=>g.rows).includes(p))
 assert.equal(view.visibleCount,rows.filter(r=>matches(r,sheet.find(m=>m.module.slug===r.module).module,filters,state)).length)
 assert.equal(view.totals.total,509);assert.equal(view.totals.done,1)
 const full=sheet.find(m=>m.module.slug===p.module)
 assert.deepEqual(view.visible[0].summary,stats(full.rows,state))
 for(const group of view.visible[0].groups)assert.deepEqual(group.summary,stats(full.groups.find(g=>g.name===group.name).rows,state))
})
test('Status filters retain real bookmarks/completion and empty results work',()=>{
 const state={[rows[0].key]:{done:true,bookmark:true},[rows[1].key]:{bookmark:true},'source:unused':{done:true,bookmark:true}}
 const saved=roadmapView(sheet,{...defaults,status:'bookmarked'},state)
 assert.equal(saved.visibleCount,2);assert.equal(saved.totals.bookmarks,2)
 assert.equal(roadmapView(sheet,{...defaults,status:'done'},state).visibleCount,1)
 assert.equal(roadmapView(sheet,{...defaults,status:'todo'},state).visibleCount,508)
 assert.equal(roadmapView(sheet,{...defaults,status:'ready'},state).visibleCount,509)
 assert.equal(roadmapView(sheet,{...defaults,status:'pending'},state).visibleCount,0)
 assert.equal(roadmapView(sheet,{...defaults,query:'xyz-nonexistent-entry'},state).visible.length,0)
 assert.equal(isRoadmapFiltered({...defaults,query:'  '}),false)
})
test('Next module and completed-module counts follow the actual checklist',()=>{
 const state=Object.fromEntries(sheet[0].rows.map(r=>[r.key,{done:true}]))
 const view=roadmapView(sheet,defaults,state)
 assert.equal(view.completedModules,1);assert.equal(view.next.module,sheet[1].module.slug)
 assert.equal(view.visible[0].summary.done,sheet[0].rows.length)
 const complete=roadmapView(sheet,defaults,Object.fromEntries(rows.map(r=>[r.key,{done:true}])))
 assert.equal(complete.completedModules,20);assert.equal(complete.next,undefined)
 const empty=roadmapView([],defaults,{})
 assert.equal(empty.totals.total,0);assert.equal(empty.completedModules,0);assert.equal(empty.next,undefined)
})
test('View preserves all eight semantic columns, stable progress writes, and editable note actions',()=>{
 const ui=read('apps/web/src/roadmap/RoadmapSheet.tsx')
 assert.equal((ui.match(/<th scope="col"/g)||[]).length,8)
 assert.equal((ui.match(/<col className=/g)||[]).length,8)
 for(const marker of ['ResourceCells problemId={p} title={row.title}','store.change(rowKey,patch)','colSpan={8}','maxLength={4000}','change({note:draft})','change({done:e.target.checked})','change({bookmark:!state.bookmark})','aria-pressed={!!state.bookmark}','formatCompletion(percent)','role="status" aria-live="polite"','aria-controls={gid}','aria-controls={id}','hidden={!groupOpen}','hidden={!open}','aria-label="Clear search"','Current module','scrollIntoView','editorRef.current?.focus','noteButtonRef.current?.focus','initialTab={tab}'])assert.ok(ui.includes(marker),marker)
 assert.doesNotMatch(ui,/localStorage.setItem/)
 assert.doesNotMatch(ui,/>Statement<\/th>|>Editorial<\/th>|>Source<\/th>/)
})
test('The roadmap styles stay scoped and include glass fallbacks, sticky controls and keyboard focus',()=>{
 const css=read('apps/web/src/roadmap/sheet.css')
 assert.match(css,/Milestone 53.2/)
 assert.match(css,/#root \.sheet-page \.sheet-toolbar \{position:sticky;top:var\(--topbar-height\)[^}]*background:var\(--panel\)/)
 assert.match(css,/#root \.sheet-page \.sheet-table th\[scope=col\] \{[^}]*position:sticky;top:0[^}]*background:var\(--panel2\)/)
 assert.match(css,/@supports \(\(backdrop-filter:blur\(12px\)\)/)
 assert.match(css,/backdrop-filter:blur\(16px\)/);assert.match(css,/backdrop-filter:blur\(12px\)/)
 assert.match(css,/\.sheet-table-wrap:focus-visible/);assert.match(css,/\.sheet-problem-row>td:first-child \{position:sticky;left:0/)
 assert.match(css,/@media\(max-width:900px\)[\s\S]+\.sheet-toolbar \{position:static/)
 assert.match(css,/@media\(max-width:640px\)[\s\S]+\.sheet-table \{min-width:720px/)
 assert.match(css,/prefers-reduced-motion:reduce/)
 assert.doesNotMatch(css,/animation[^;{}]*infinite/)
})
