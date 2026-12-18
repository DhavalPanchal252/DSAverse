import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../../apps/web/src/'+p,import.meta.url),'utf8')
const app=read('App.tsx'),css=read('premium.css')
test('Shared shell saves a device-local preference and defaults to expanded',()=>{
 assert.match(app,/useState\(\(\)=>getStored\('dsa-sidebar'\)!=='collapsed'\)/)
 assert.match(app,/setStored\('dsa-sidebar',next\?'expanded':'collapsed'\)/)
 assert.match(app,/const getStored = .*try.*localStorage\.getItem.*catch/)
 assert.match(app,/const setStored = .*try.*localStorage\.setItem.*catch/)
})
test('Desktop rail and sticky mobile topbar have accessible complementary controls',()=>{
 assert.match(app,/<aside ref=\{sidebarRef\} id="workspace-sidebar" className="workspace-sidebar" aria-label="Workspace">/)
 for(const marker of ['workspace-sidebar-close','workspace-sidebar-reveal']){
  const button=app.match(new RegExp('<button[^>]*className="workspace-sidebar-toggle '+marker+'"[^>]*>'))?.[0]
  assert.ok(button,marker)
  for(const attribute of ['type="button"','aria-controls="workspace-sidebar"','aria-expanded={sidebarOpen}','aria-label={sidebarLabel}','onClick={toggleSidebar}'])assert.ok(button.includes(attribute),attribute)
 }
 assert.match(app,/sidebarOpen\?'Collapse sidebar':'Expand sidebar'/)
 assert.match(app,/className=\{\x60workspace-shell\$\{sidebarOpen\?'':' workspace-sidebar-collapsed'\}\x60\}/)
 assert.match(app,/target\?\.focus\(\{preventScroll:true\}\)/)
 assert.match(css,/\.workspace-sidebar-reveal \{display:none\}/)
 assert.match(css,/@media\(max-width:900px\)[\s\S]*\.workspace-sidebar-close \{display:none\}[\s\S]*\.workspace-sidebar-reveal \{display:inline-flex\}/)
})
test('Compact desktop rail reclaims most space and retains real navigation',()=>{
 assert.match(css,/\.workspace-shell\.workspace-sidebar-collapsed \{grid-template-columns:60px minmax\(0,1fr\)\}/)
 assert.match(css,/\.workspace-shell\.workspace-sidebar-collapsed \.workspace-main>\.container \{max-width:none\}/)
 assert.match(app,/to=\{path\} aria-label=\{label\} data-rail-label=\{label\}/)
 assert.match(app,/workspace-account" to="\/account" data-rail-label=/)
 assert.match(app,/workspace-repo" data-rail-label="Source repository"/)
 assert.match(css,/\.workspace-sidebar-collapsed \.workspace-account .workspace-avatar \{[^}]*border-radius:50%/)
 assert.match(css,/\.workspace-sidebar-collapsed \.workspace-nav a>span,[\s\S]*clip-path:inset\(50%\)/)
 assert.equal((app.match(/aria-label="Main navigation"/g)||[]).length,1)
})
test('Rail tooltips are keyboard/pointer accessible and can escape sidebar clipping',()=>{
 assert.match(app,/createPortal\(<div aria-hidden="true" className="workspace-rail-tooltip"/)
 for(const event of ['pointerover','pointerout','focusin','focusout','scroll','click'])assert.ok(app.includes("node.addEventListener('"+event+"'"),event)
 assert.match(app,/event\.key==='Escape'/)
 assert.match(css,/\.workspace-rail-tooltip \{position:fixed;z-index:70/)
})
test('Mobile still fully hides navigation, Arena focus removes even the compact rail',()=>{
 assert.match(css,/@media\(max-width:900px\) \{\s*#root \.workspace-shell\.workspace-sidebar-collapsed \{grid-template-columns:minmax\(0,1fr\)\}\s*#root \.workspace-shell\.workspace-sidebar-collapsed \.workspace-sidebar \{display:none\}/)
 assert.match(css,/\.workspace-shell:has\(\.arena-focused\) \{grid-template-columns:minmax\(0,1fr\)\}/)
 assert.match(css,/\.workspace-shell:has\(\.arena-focused\) \.workspace-sidebar-toggle \{display:none\}/)
 assert.doesNotMatch(css,/\.workspace-shell\.workspace-sidebar-collapsed \.arena-focus-toggle \{display:none\}/)
 assert.match(read('workspace.css'),/\.workspace-shell:has\(\.arena-focused\) \.workspace-sidebar \{\s*display: none/)
})
