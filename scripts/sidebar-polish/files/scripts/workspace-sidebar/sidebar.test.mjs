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
test('Desktop brand and sticky topbar have accessible complementary controls',()=>{
 assert.match(app,/<aside id="workspace-sidebar" className="workspace-sidebar" aria-label="Workspace" hidden=\{!sidebarOpen\}>/)
 for(const marker of ['workspace-sidebar-close','workspace-sidebar-reveal']){
  const button=app.match(new RegExp('<button[^>]*className="workspace-sidebar-toggle '+marker+'"[^>]*>'))?.[0]
  assert.ok(button,marker)
  for(const attribute of ['type="button"','aria-controls="workspace-sidebar"','aria-expanded={sidebarOpen}','aria-label={sidebarLabel}','title={sidebarLabel}','onClick={toggleSidebar}'])assert.ok(button.includes(attribute),attribute)
 }
 assert.match(app,/sidebarOpen\?'Hide sidebar':'Show sidebar'/)
 assert.match(app,/className=\{\x60workspace-shell\$\{sidebarOpen\?'':' workspace-sidebar-collapsed'\}\x60\}/)
 assert.match(app,/target\?\.focus\(\{preventScroll:true\}\)/)
 assert.match(css,/\.workspace-sidebar-reveal \{display:none\}/)
 assert.match(css,/\.workspace-shell\.workspace-sidebar-collapsed \.workspace-sidebar-reveal \{display:inline-flex\}/)
 assert.match(css,/@media\(max-width:900px\)[\s\S]*\.workspace-sidebar-close \{display:none\}[\s\S]*\.workspace-sidebar-reveal \{display:inline-flex\}/)
})
test('Collapsed grid reclaims the entire column, hidden links and wide layout',()=>{
 assert.match(css,/\.workspace-shell\.workspace-sidebar-collapsed \{grid-template-columns:minmax\(0,1fr\)\}/)
 assert.match(css,/\.workspace-sidebar\[hidden\] \{display:none\}/)
 assert.match(css,/\.workspace-shell\.workspace-sidebar-collapsed \.workspace-main>\.container \{max-width:none\}/)
 assert.match(css,/\.workspace-shell\.workspace-sidebar-collapsed \.header-actions \.mobile-account \{display:inline-flex\}/)
 assert.match(app,/!sidebarOpen&&<div className="workspace-compact-brand"><Brand\/><\/div>/)
})
test('Arena focus and shared sidebar controls do not conflict',()=>{
 assert.match(css,/\.workspace-shell:has\(\.arena-focused\) \.workspace-sidebar-toggle \{display:none\}/)
 assert.match(css,/\.workspace-shell\.workspace-sidebar-collapsed \.arena-focus-toggle \{display:none\}/)
 assert.match(read('workspace.css'),/\.workspace-shell:has\(\.arena-focused\) \.workspace-sidebar \{\s*display: none/)
})
