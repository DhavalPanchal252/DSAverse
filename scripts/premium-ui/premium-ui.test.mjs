import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
registerHooks({resolve(specifier,context,next){if(context.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(specifier))return next(specifier+'.ts',context);return next(specifier,context)}})
const {buildSheet}=await import('../../apps/web/src/roadmap/model.ts')
const {overviewModel,formatCompletion,searchProblems}=await import('../../apps/web/src/overview/model.ts')
const sheet=buildSheet([]),rows=sheet.flatMap(m=>m.rows)
const read=p=>readFileSync(new URL('../../apps/web/src/'+p,import.meta.url),'utf8')
test('Overview reflects all 509 real lessons across 20 modules',()=>{
 const a=overviewModel(sheet,{})
 assert.equal(a.total,509);assert.equal(a.curriculum.length,20);assert.equal(a.done,0);assert.equal(a.percent,0);assert.equal(a.next.problemId,rows[0].problemId);assert.equal(a.path.length,6)
})
test('Overview counts only stable checklist rows, bookmarks and nonblank notes',()=>{
 const state={[rows[0].key]:{done:true,bookmark:true,note:'Review'},[rows[1].key]:{done:true,note:'  '},'source:retired':{done:true,bookmark:true,note:'Ignore'}}
 const a=overviewModel(sheet,state)
 assert.equal(a.done,2);assert.equal(a.bookmarks,1);assert.equal(a.notes,1);assert.equal(a.next.key,rows[2].key);assert.equal(formatCompletion(a.percent),'<1%')
})
test('Module completion and learning path move with actual checklist',()=>{
 const selected=sheet.slice(0,10).flatMap(m=>m.rows)
 const a=overviewModel(sheet,Object.fromEntries(selected.map(r=>[r.key,{done:true}])))
 assert.equal(a.completeModules,10);assert.equal(a.nextModule.slug,sheet[10].module.slug);assert.ok(a.path.some(m=>m.slug===a.nextModule.slug));assert.equal(a.path.length,6)
})
test('Completed and empty curricula render safely',()=>{
 const a=overviewModel(sheet,Object.fromEntries(rows.map(r=>[r.key,{done:true}])))
 assert.equal(a.next,undefined);assert.equal(a.completeModules,20);assert.equal(formatCompletion(a.percent),'100%')
 const b=overviewModel([],{});assert.equal(b.total,0);assert.equal(b.percent,0);assert.equal(b.next,undefined);assert.deepEqual(b.path,[])
})
test('Global search matches real lesson names case-insensitively and respects result cap',()=>{
 assert.equal(searchProblems(sheet,'   ').length,0)
 assert.equal(searchProblems(sheet,'unmatched-xyzzy').length,0)
 const result=searchProblems(sheet,'  TWO sUM ',10);assert.ok(result.some(x=>x.id==='two-sum'));assert.ok(result.every(x=>x.id&&x.title&&x.module))
 assert.equal(searchProblems(sheet,'binary search',3).length,3)
 assert.ok(searchProblems(sheet,'advanced strings',10).length>0)
})
test('Shared shell preserves routing, account provider, health, and includes mobile access and searchable lessons',()=>{
 const app=read('App.tsx'),main=read('main.tsx'),ui=read('overview/Overview.tsx')
 for(const path of ['/','/roadmap','/problem/:id','/learn/:slug','/visualize','/practice','/playground','/source/:id','/dashboard','/account'])assert.ok(app.includes('path="'+path+'"'))
 for(const marker of ['<WorkspaceProvider><Shell/></WorkspaceProvider>','/api/health','mobile-account','showModal()','searchProblems(sheet,q,10)','<Visualizer compact/>'])assert.ok(app.includes(marker),marker)
 assert.match(main,/import '\.\/premium\.css'/);assert.match(main,/localStorage\.getItem\('dsa-theme'\)/)
 assert.match(ui,/overviewModel\(sheet,state\)/);assert.match(ui,/Self-reported completion/);assert.match(ui,/\{visualizer\}/)
})
function lum(hex){const a=hex.slice(1).match(/../g).map(n=>parseInt(n,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]}
const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05)
test('Both theme palettes meet 4.5:1 contrast for key text and action tokens',()=>{
 const css=read('premium.css')
 for(const selector of [':root, :root[data-theme=dark]',':root[data-theme=light]']){
  const start=css.indexOf(selector+' {');assert.ok(start>=0)
  const block=css.slice(start,css.indexOf('}',start))
  const colors=Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/g)].map(m=>[m[1],m[2]]))
  for(const [a,b] of [['text','bg'],['text','panel'],['muted','bg'],['muted','panel'],['muted','hero-tint'],['accent','accent-subtle'],['accent','ink'],['brand-solid','brand-ink']])assert.ok(contrast(colors[a],colors[b])>=4.5,selector+' '+a+'/'+b)
 }
 assert.match(css,/@media\(max-width:640px\)/);assert.match(css,/prefers-reduced-motion/);assert.match(css,/:focus-visible/)
})
