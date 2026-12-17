import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(s))return n(s+'.ts',c);return n(s,c)}})
const {buildSheet}=await import('../../apps/web/src/roadmap/model.ts')
const {lessonNavigation,lessonTabs}=await import('../../apps/web/src/roadmap/lesson-model.ts')
const {problems}=await import('../../apps/web/src/arena/problems.ts')
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
const css=read('apps/web/src/roadmap/lesson-page.css')
const page=read('apps/web/src/roadmap/LessonPage.tsx')
const catalog=JSON.parse(read('apps/web/public/catalog/index.json'))
const actual=buildSheet(catalog.items),fallback=buildSheet([])
test('all 509 lesson neighbors and positions are stable before and after the catalog loads',()=>{
 assert.equal(problems.length,509)
 const initial=JSON.stringify(fallback)
 for(const problem of problems){
   const a=lessonNavigation(actual,problem.id),b=lessonNavigation(fallback,problem.id)
   assert.equal(a.previous?.problemId,b.previous?.problemId,problem.id+' previous')
   assert.equal(a.next?.problemId,b.next?.problemId,problem.id+' next')
   assert.equal(a.position,b.position,problem.id+' position')
   assert.equal(a.total,b.total,problem.id+' total')
   assert.equal(a.row.key,b.row.key)
 }
 assert.equal(JSON.stringify(fallback),initial,'navigation must not mutate the sheet')
})
test('native catalog order and module boundaries remain intact',()=>{
 for(const module of actual){
   const rows=module.rows.filter(r=>r.problemId)
   assert.ok(rows.length>0,module.module.slug)
   for(const [i,row] of rows.entries()){
     const n=lessonNavigation(actual,row.problemId)
     assert.equal(n.position,i+1)
     assert.equal(n.previous?.problemId,rows[i-1]?.problemId)
     assert.equal(n.next?.problemId,rows[i+1]?.problemId)
     assert.equal(n.total,rows.length)
   }
   assert.equal(lessonNavigation(actual,rows[0].problemId).previous,undefined)
   assert.equal(lessonNavigation(actual,rows.at(-1).problemId).next,undefined)
 }
})
test('a shared semantic card preserves full titles and real links, without fake empty placeholders',()=>{
 const neighbor=page.slice(page.indexOf('function LessonNeighbor('),page.indexOf('export function LessonPage('))
 assert.match(neighbor,/if\(!row\?\.problemId\)return null/)
 assert.match(neighbor,/to=\{\x60\/problem\/\$\{row.problemId\}\x60\}/)
 assert.match(neighbor,/state=\{\{focusLesson:true\}\}/)
 assert.match(neighbor,/lesson-neighbor-copy"><small>\{isNext\?'Next lesson':'Previous lesson'\}<\/small><strong>\{row.title\}<\/strong>/)
 assert.match(page,/<LessonNeighbor row=\{navigation.previous\} direction="previous"\/>/)
 assert.match(page,/<LessonNeighbor row=\{navigation.next\} direction="next"\/>/)
 assert.doesNotMatch(neighbor,/slice\(|substring\(|aria-disabled|ellipsis/)
})
test('navigation cards stretch evenly with fixed mirrored arrows and a unified text alignment',()=>{
 assert.match(css,/\.lesson-neighbors \{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\);align-items:stretch/)
 assert.match(css,/\.lesson-neighbor \{display:grid;grid-template-columns:36px minmax\(0,1fr\);grid-template-areas:"icon copy"/)
 assert.match(css,/\.lesson-neighbor-next \{grid-template-columns:minmax\(0,1fr\) 36px;grid-template-areas:"copy icon";text-align:right\}/)
 assert.match(css,/\.lesson-neighbor-copy \{[^}]*min-width:0;text-align:inherit/)
 assert.match(css,/\.lesson-neighbor-copy strong \{[^}]*color:var\(--text\);overflow-wrap:anywhere/)
 assert.match(css,/\.lesson-neighbor:only-child \{grid-column:1\/-1\}/)
 assert.match(css,/\.lesson-neighbors,#root \.lesson-page \.lesson-rail[^}]*grid-template-columns:minmax\(0,1fr\)/)
 assert.match(css,/@media\(prefers-reduced-motion:reduce\) \{\s*#root \.lesson-page \.lesson-neighbor \{transition:none\}/)
 assert.doesNotMatch(css,/\.lesson-neighbor-next \{text-align:left\}/)
})
function luminance(hex){const c=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
test('navigation labels, titles and hover accents clear 4.5:1 in both actual themes',()=>{
 const theme=read('apps/web/src/premium.css')
 const blocks=[...theme.matchAll(/(?:^|\n):root(?:, :root\[data-theme=dark\]|\[data-theme=light\]) \{([^}]+)\}/g)]
 assert.equal(blocks.length,2)
 for(const block of blocks){
   const color=k=>block[1].match(new RegExp('--'+k+':(#[a-f0-9]{6})'))?.[1]
   for(const key of ['text','muted','accent'])for(const bg of ['panel','panel2'])assert.ok(contrast(color(key),color(bg))>=4.5,key+' on '+bg)
 }
})
test('new lesson title receives keyboard focus and page-specific document title is restored on exit',()=>{
 assert.match(page,/<h1 ref=\{headingRef\} tabIndex=\{-1\}>\{problem.title\}<\/h1>/)
 assert.match(page,/const focusLesson=location.state\?\.focusLesson===true/)
 assert.match(page,/if\(focusLesson\)headingRef.current\?\.focus\(\{preventScroll:true\}\)/)
 assert.match(page,/document.title=\x60\$\{problem.title\} \| DSAverse\x60/)
 assert.match(page,/return\(\)=>\{document.title=oldTitle\}/)
 assert.match(css,/\.lesson-heading h1:focus-visible/)
})
test('tab transitions keep keyboard focus and reveal selected tabs within narrow horizontal strips',()=>{
 assert.deepEqual(lessonTabs,['statement','hints','editorial','solution'])
 assert.match(page,/onSolution=\{id=>activateAndFocus\('solution',id\)\}/)
 assert.match(page,/function activateAndFocus\(next:LessonTab,selected\?:string\)\{\s*activate\(next,selected\)\s*tabRefs.current\[next\]\?\.focus\(\{preventScroll:true\}\)/)
 assert.match(page,/strip.scrollWidth>strip.clientWidth/)
 assert.match(page,/strip.scrollLeft\+=inner.left-outer.left/)
 assert.match(page,/strip.scrollLeft\+=inner.right-outer.right/)
 assert.match(css,/\.lesson-tabs button:focus-visible,#root \.lesson-page \.lesson-rail a:focus-visible \{outline-offset:-3px\}/)
})
test('copy status cannot be incorrectly inherited by another code representation',()=>{
 const solution=page.slice(page.indexOf('function SolutionCodeViewer('),page.indexOf('type SourceState='))
 assert.match(solution,/copyRequest.current\+\+;setView\(next\);setStatus\('idle'\)/)
 assert.match(solution,/const request=\+\+copyRequest.current/)
 assert.match(solution,/await navigator.clipboard.writeText\(text\)/)
 assert.match(solution,/if\(request===copyRequest.current\)setStatus\('copied'\)/)
 assert.match(solution,/if\(request===copyRequest.current\)setStatus\('error'\)/)
})
