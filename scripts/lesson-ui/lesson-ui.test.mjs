import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { readFileSync } from 'node:fs'
registerHooks({resolve(specifier,context,next){
 if(context.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(specifier))return next(specifier+'.ts',context)
 return next(specifier,context)
}})
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
const {buildSheet}=await import('../../apps/web/src/roadmap/model.ts')
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const {lessonTabs,parseLessonTab,adjacentLessonTab,lessonNavigation,tokenizeCpp}=await import('../../apps/web/src/roadmap/lesson-model.ts')
const catalog=JSON.parse(read('apps/web/public/catalog/index.json'))
const page=read('apps/web/src/roadmap/LessonPage.tsx')
const route=read('apps/web/src/roadmap/RoadmapSheet.tsx')
const styles=read('apps/web/src/roadmap/lesson-page.css')
test('actual catalog: all 509 lessons navigate in roadmap order within their own modules',()=>{
 const sheet=buildSheet(catalog.items),rows=sheet.flatMap(m=>m.rows)
 assert.equal(rows.length,509)
 assert.equal(sheet.length,20)
 for(const module of sheet){
  const lessons=module.rows.filter(r=>r.problemId)
  for(let i=0;i<lessons.length;i++){
   const row=lessons[i],nav=lessonNavigation(sheet,row.problemId)
   assert.equal(nav.row,row)
   assert.equal(nav.position,i+1)
   assert.equal(nav.total,lessons.length)
   assert.equal(nav.previous,lessons[i-1])
   assert.equal(nav.next,lessons[i+1])
  }
 }
 assert.deepEqual(lessonNavigation(sheet,'invalid'),{row:undefined,position:0,total:0,previous:undefined,next:undefined})
})
test('catalog failure still provides all curated lessons and their exact stable progress keys',()=>{
 const actual=buildSheet(catalog.items),fallback=buildSheet([])
 for(const p of problems){
  const a=lessonNavigation(actual,p.id),b=lessonNavigation(fallback,p.id)
  assert.equal(a.row.key,b.row.key)
  assert.equal(a.row.module,b.row.module)
 }
})
test('valid tab URLs, default statement and accessible keyboard navigation',()=>{
 assert.deepEqual(lessonTabs,['statement','hints','editorial','solution'])
 for(const tab of lessonTabs)assert.equal(parseLessonTab(tab),tab)
 for(const tab of [null,'','invalid','HINTS'])assert.equal(parseLessonTab(tab),'statement')
 assert.equal(adjacentLessonTab('statement','ArrowLeft'),'solution')
 assert.equal(adjacentLessonTab('editorial','ArrowRight'),'solution')
 assert.equal(adjacentLessonTab('solution','ArrowRight'),'statement')
 assert.equal(adjacentLessonTab('hints','Home'),'statement')
 assert.equal(adjacentLessonTab('hints','End'),'solution')
 assert.equal(adjacentLessonTab('hints','Tab'),null)
 assert.match(route,/const tab=parseLessonTab\(params.get\('tab'\)\)/)
 assert.match(route,/initialTab=\{tab\}/)
 assert.match(route,/new URLSearchParams\(current\)/)
 assert.match(route,/updated.delete\('tab'\)/)
 assert.match(route,/updated.set\('tab',next\)/)
 assert.match(page,/role="tablist"/)
 assert.match(page,/role="tab"/)
 assert.match(page,/aria-selected=\{tab===t\}/)
 assert.match(page,/tabIndex=\{tab===t\?0:-1\}/)
 assert.match(page,/role="tabpanel"/)
 assert.match(page,/hidden=\{tab!==t\}/)
 assert.match(page,/aria-controls=/)
 assert.match(page,/aria-labelledby=/)
})
test('C++ syntax highlighting is lossless for every authored solution',()=>{
 assert.equal(problems.length,509)
 for(const p of problems){
  const code=editorials[p.id].solution,tokens=tokenizeCpp(code)
  assert.equal(tokens.map(t=>t.text).join(''),code,p.id)
  assert.ok(tokens.some(t=>t.kind!=='plain'),p.id)
 }
 assert.deepEqual(tokenizeCpp(''),[])
})
test('lexical colors recognize comments, strings, directives, types, keywords, numbers and literals',()=>{
 const code='#include <iostream>\nint main(){ // if 123\nconst auto n=0x2A; auto r=R"x(hello " //)x";\nreturn true; /* note */ }\n'
 const tokens=tokenizeCpp(code)
 assert.equal(tokens.map(t=>t.text).join(''),code)
 for(const [kind,value] of [['directive','#include'],['type','int'],['comment','// if 123'],['keyword','const'],['number','0x2A'],['string','R"x(hello " //)x"'],['literal','true'],['comment','/* note */']])assert.ok(tokens.some(t=>t.kind===kind&&t.text.includes(value)),kind+': '+value)
})
test('lesson page consumes authored data and existing state; no HTML injection or new source of truth',()=>{
 for(const field of ['statement','prerequisites','input','output','constraints','examples','hints','dryRun','mistakes','sourceCaution','solution'])assert.ok(page.includes('editorial.'+field),field)
 assert.match(read('apps/web/src/roadmap/approach-model.ts'),/editorial.approaches/);
 assert.match(page,/navigator.clipboard.writeText\(text\)/)
 assert.doesNotMatch(page,/dangerouslySetInnerHTML|localStorage|sessionStorage/)
 assert.match(page,/store.change\(row.key,\{done:e.target.checked\}\)/)
 assert.match(page,/store.change\(row.key,\{bookmark:!saved\?\.bookmark\}\)/)
 assert.match(page,/getResourceLinks\(problem.id\)/)
 assert.match(page,/className="lesson-level|className=\{`lesson-level/)
 assert.match(page,/function SolutionContent\(/)
 assert.match(page,/<Section id="lesson-solution" title="C\+\+ solution">/)
 assert.doesNotMatch(page,/<details[^>]+\bopen\s*[=>]/)
 assert.match(page,/to=\{\x60\/playground\?problem=\$\{problem.id\}\x60\}/)
 const arena=read('apps/web/src/arena/ProblemGuide.tsx')
 assert.match(arena,/onInput\(s\.input,\s*s\.expected\)/)
})
function luminance(hex){const parts=hex.slice(1).match(/../g).map(c=>parseInt(c,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return parts[0]*.2126+parts[1]*.7152+parts[2]*.0722}
test('both code color palettes meet normal-text 4.5:1 contrast against their actual backgrounds',()=>{
 const paletteBlocks=[...styles.matchAll(/(?:^|\n)(?::root\[data-theme=light\] )?#root \.lesson-page \{([^}]+)\}/g)].map(m=>m[1]).filter(m=>m.includes('--lesson-code-bg'))
 assert.equal(paletteBlocks.length,2)
 for(const block of paletteBlocks){
  const bg=block.match(/--lesson-code-bg:(#[a-f0-9]{6})/)[1]
  const colors=[...block.matchAll(/--lesson-token-[a-z]+:(#[a-f0-9]{6})/g)]
  assert.equal(colors.length,7)
  for(const [,fg] of colors){const a=luminance(fg),b=luminance(bg);assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5,fg+' on '+bg)}
 }
})
test('lesson-only responsive styling includes local code scrolling, focus rings, sticky glass tabs and no difficulty dots',()=>{
 assert.match(styles,/\.lesson-layout-grid \{display:grid;grid-template-columns:minmax\(0,1fr\) minmax\(186px,228px\)/)
 assert.match(styles,/@media\(max-width:1080px\)/)
 assert.match(styles,/@media\(max-width:600px\)/)
 assert.match(styles,/\.lesson-tabs \{position:sticky/)
 assert.match(styles,/backdrop-filter:blur\(16px\)/)
 assert.match(styles,/\.lesson-code,#root \.lesson-page \.lesson-dry-code \{[^}]*overflow:auto[^}]*white-space:pre/)
 assert.match(styles,/:focus-visible/)
 assert.doesNotMatch(styles,/\.lesson-level::before|\.lesson-level::after/)
})
