import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
const css=read('apps/web/src/roadmap/sheet.css'),ui=read('apps/web/src/roadmap/RoadmapSheet.tsx')
const global=read('apps/web/src/workspace.css')
test('Independent group tables reserve the same scrollbar gutter whether overflowing or not',()=>{
 assert.match(css,/#root \.sheet-page \.sheet-table-wrap \{[^}]*width:100%[^}]*overflow-x:auto;overflow-y:scroll/)
 assert.match(css,/@supports \(scrollbar-gutter:stable\) \{\s*#root \.sheet-page \.sheet-table-wrap \{overflow-y:auto;scrollbar-gutter:stable\}/)
 assert.match(css,/#root \.sheet-page \.sheet-table \{[^}]*table-layout:fixed;[^}]*width:100%;min-width:720px/)
 assert.match(css,/#root \.sheet-page \.sheet-table th\[scope=row\] \{width:auto;min-width:0/)
 const columns=[...ui.matchAll(/<col className="(sheet-col-[^"]+)"\/>/g)].map(m=>m[1])
 assert.equal(columns.length,8)
 assert.equal(new Set(columns).size,8)
 for(const column of columns.filter(c=>c!=='sheet-col-topic')) assert.match(css,new RegExp('\\.'+column+' \\{width:\\d+px\\}'))
 assert.equal((ui.match(/<colgroup>/g)||[]).length,1,'every module/group renders one common column template')
})
test('Single-border search has a stronger scoped selector than global input styling',()=>{
 assert.match(global,/#root input:not\(\[type=checkbox\]\):not\(\[type=range\]\):not\(\.monaco-editor \*\)/)
 assert.match(ui,/<input className="sheet-search-input" aria-label="Search roadmap problems"/)
 const specific='#root .sheet-page .sheet-toolbar .sheet-search > .sheet-search-input[type=search]'
 const search=css.slice(css.indexOf(specific),css.indexOf('}',css.indexOf(specific)))
 for(const prop of ['height:34px','min-height:0','padding:0','border:0','border-radius:0','background:transparent','box-shadow:none','outline:none'])assert.ok(search.includes(prop),prop)
 assert.ok(css.includes(specific+':focus-visible {outline:none;box-shadow:none}'))
 assert.match(css,/\.sheet-search \{[^}]*height:36px;min-height:36px/)
 assert.match(css,/\.sheet-filters select \{box-sizing:border-box;height:36px;min-height:36px/)
 assert.match(css,/\.sheet-search:focus-within \{border-color:var\(--focus\)/)
})
test('Difficulty is plain colored text, with no pill or marker in markup or styles',()=>{
 assert.match(ui,/<span className=\{\x60sheet-level \$\{row.level.toLowerCase\(\)\}\x60\}>\{row.level\}<\/span>/)
 assert.doesNotMatch(ui,/<span className=\{\x60sheet-level[^>]+><i/)
 assert.match(css,/#root \.sheet-page \.sheet-level \{display:inline-block;padding:0;border:0;background:transparent/)
 assert.doesNotMatch(css,/#root \.sheet-page \.sheet-level i \{|\.sheet-level::before|\.sheet-level::after/)
 for(const [level,color] of [['foundation','success'],['intermediate','warning'],['advanced','danger']])assert.ok(css.includes('#root .sheet-page .sheet-level.'+level+' {color:var(--'+color+')}'))
})
test('Action dimensions and progress counter track stay consistent across rows and screen sizes',()=>{
 assert.match(css,/\.sheet-meter \{grid-template-columns:minmax\(18px,1fr\) 7ch/)
 assert.match(css,/\.sheet-table \.sheet-resource-link,#root \.sheet-page \.sheet-table \.sheet-small\[aria-pressed\] \{width:32px;height:32px/)
 assert.match(css,/\.sheet-table \.sheet-action,#root \.sheet-page \.sheet-table \.sheet-small:not\(\[aria-pressed\]\) \{height:32px/)
 assert.match(css,/\.sheet-table \.sheet-resource-link,#root \.sheet-page \.sheet-table \.sheet-small\[aria-pressed\] \{width:36px;height:36px;min-height:36px/)
 assert.match(ui,/state.done\?'incomplete':'complete'/)
 assert.match(ui,/ResourceCells problemId=\{p\} title=\{row.title\}/)
 assert.match(ui,/store.change\(rowKey,patch\)/)
})
