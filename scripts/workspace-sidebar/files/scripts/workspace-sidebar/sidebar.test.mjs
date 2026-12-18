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
test('A single accessible toggle lives in the persistent topbar and controls the actual aside',()=>{
 assert.match(app,/<aside id="workspace-sidebar" className="workspace-sidebar" aria-label="Workspace" hidden=\{!sidebarOpen\}>/)
 assert.match(app,/<header className="workspace-topbar"><div className="workspace-topbar-start"><button type="button" className="btn secondary workspace-sidebar-toggle" aria-controls="workspace-sidebar" aria-expanded=\{sidebarOpen\} aria-label=\{sidebarLabel\} title=\{sidebarLabel\} onClick=\{toggleSidebar\}>/)
 assert.match(app,/sidebarOpen\?'Hide sidebar':'Show sidebar'/)
 assert.match(app,/className=\{\x60workspace-shell\$\{sidebarOpen\?'':' workspace-sidebar-collapsed'\}\x60\}/)
 assert.ok(app.indexOf('workspace-sidebar-toggle')<app.indexOf('<Routes>'))
})
test('Collapsed grid reclaims the entire column, hidden links and wide layout',()=>{
 assert.match(css,/\.workspace-shell\.workspace-sidebar-collapsed \{grid-template-columns:minmax\(0,1fr\)\}/)
 assert.match(css,/\.workspace-sidebar\[hidden\] \{display:none\}/)
 assert.match(css,/\.workspace-shell\.workspace-sidebar-collapsed \.workspace-main>\.container \{max-width:none\}/)
 assert.match(css,/\.workspace-shell\.workspace-sidebar-collapsed \.header-actions \.mobile-account \{display:inline-flex\}/)
})
test('Arena focus and shared sidebar controls do not conflict',()=>{
 assert.match(css,/\.workspace-shell:has\(\.arena-focused\) \.workspace-sidebar-toggle \{display:none\}/)
 assert.match(css,/\.workspace-shell\.workspace-sidebar-collapsed \.arena-focus-toggle \{display:none\}/)
 assert.match(read('workspace.css'),/\.workspace-shell:has\(\.arena-focused\) \.workspace-sidebar \{\s*display: none/)
})
