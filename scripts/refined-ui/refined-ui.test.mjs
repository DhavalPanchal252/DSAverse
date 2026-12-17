import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../../apps/web/src/'+p,import.meta.url),'utf8')
const css=read('premium.css'),overview=read('overview/Overview.tsx')
test('Overview has compact resume and combined progress rather than card grid and hero ring',()=>{
 for(const name of ['overview-resume','overview-top','overview-summary','overview-summary-stats','overview-total-progress','overview-body','overview-modules']) assert.ok(overview.includes(name),name)
 for(const name of ['overview-hero','overview-ring','overview-stat panel','overview-account-link']) assert.ok(!overview.includes(name),name)
 assert.match(overview,/overviewModel\(sheet,state\)/)
 for(const marker of ['data.done','data.total','data.completeModules','data.bookmarks','data.notes','data.path','formatCompletion(data.percent)','Self-reported completion'])assert.ok(overview.includes(marker),marker)
})
test('Resume, progress, course and practice links remain functional and states are handled',()=>{
 for(const marker of ["'/problem/'+next.problemId", 'to="/dashboard"', 'to="/roadmap"', "'/learn/'+m.slug",'to="/practice"','to="/playground"','to="/visualize"','{visualizer}','loading||error||storageError',"status==='unavailable'",'allDone'])assert.ok(overview.includes(marker),marker)
 assert.match(overview,/max=\{Math.max\(1,data.total\)\} value=\{data.done\}/)
})
function luminance(hex){const a=hex.slice(1).match(/../g).map(n=>parseInt(n,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]}
const ratio=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05)
test('Warm themes preserve readable UI, visualization and semantic status colors',()=>{
 for(const selector of [':root, :root[data-theme=dark]',':root[data-theme=light]']){
  const start=css.indexOf(selector+' {'),block=css.slice(start,css.indexOf('}',start))
  const colors=Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/g)].map(m=>[m[1],m[2]]))
  for(const [a,b] of [['accent','sidebar'],['accent','panel'],['accent','ink'],['accent','accent-subtle'],['muted','sidebar'],['muted','panel2'],['bar-base','bar-ink'],['success','bg'],['success','hero-tint'],['warning','hero-tint'],['danger','hero-tint']]){
   assert.ok(colors[a]&&colors[b],a+'/'+b)
   assert.ok(ratio(colors[a],colors[b])>=4.5,selector+' '+a+'/'+b+' '+ratio(colors[a],colors[b]))
  }
 }
 assert.match(css,/--font-display:Fraunces,Georgia/)
 assert.match(css,/--font-mono:'DM Mono'/)
 assert.ok(!/@import\s|url\(\s*['"]?https?:/i.test(css),'no external requests')
})
test('Glass effects have opaque fallbacks and bounded animation',()=>{
 assert.match(css,/workspace-topbar \{[^}]*background:var\(--sidebar\)/)
 assert.match(css,/searchdialog \{[^}]*background:var\(--panel\)/)
 assert.match(css,/@supports \(\(backdrop-filter:blur\(12px\)\)/)
 assert.match(css,/backdrop-filter:blur\(16px\)/)
 assert.match(css,/searchdialog::backdrop \{[^}]*backdrop-filter:blur\(8px\)/)
 assert.match(css,/prefers-reduced-motion:reduce/)
 assert.doesNotMatch(css,/animation[^;{}]*infinite/)
})
test('Mobile layout stacks overview panels and retains account and arena focus behavior',()=>{
 assert.match(css,/@media\(max-width:640px\)[\s\S]*\.overview-top \{grid-template-columns:minmax\(0,1fr\)/)
 assert.match(css,/@media\(max-width:900px\)[\s\S]*\.mobile-account \{display:inline-flex\}/)
 assert.match(css,/workspace-shell:has\(\.arena-focused\) \{grid-template-columns:minmax\(0,1fr\)/)
 assert.match(css,/workspace-shell:has\(\.arena-page\) \.container \{max-width:none/)
})
