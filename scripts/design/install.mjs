import {readFileSync,writeFileSync,mkdirSync,copyFileSync,existsSync} from 'node:fs'
import {resolve,dirname,relative,basename} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..'),src=resolve(root,'apps/web/src')
const read=p=>readFileSync(p,'utf8').replace(/\r\n/g,'\n')
const appPath=resolve(src,'App.tsx'),mainPath=resolve(src,'main.tsx')
const app=read(appPath),main=read(mainPath)
if(app.includes('className="workspace-shell"'))throw Error('Design update already installed; no changes made.')
const hasAccounts=app.includes('function Shell({uid}') && app.includes('path="/account"')
if(!app.includes('import { RoadmapSheet')||(!hasAccounts&&!app.includes('function Shell()')))throw Error('Install Roadmap milestone first or check local App.tsx changes. No changes made.')
function swap(s,a,b){if(!s.includes(a))throw Error('Source differs from expected: '+a.slice(0,90)+'. No files changed.');return s.replace(a,b)}
const oldHeaderStart=app.indexOf('<header className="header">'),oldHeaderEnd=app.indexOf('</header>',oldHeaderStart)
if(oldHeaderStart<0||oldHeaderEnd<0)throw Error('Existing header not recognized.')
const header=app.slice(oldHeaderStart,oldHeaderEnd+9)
const actionsStart=header.indexOf('<div className="header-actions">'), actionsEnd=header.lastIndexOf('</div></div></header>')
if(actionsStart<0||actionsEnd<0)throw Error('Existing header actions not recognized.')
let actions=header.slice(actionsStart,actionsEnd+6)
actions=swap(actions,'Search <kbd>Ctrl K</kbd>','<WorkspaceIcon name="search"/><span>Search</span><kbd>Ctrl K</kbd>')
const shell=`<div className="workspace-shell"><aside className="workspace-sidebar" aria-label="Workspace"><div className="workspace-brand"><Brand/></div><div className="workspace-nav-label">Workspace</div><nav className="workspace-nav" aria-label="Main navigation">{nav.map(([path,label])=><NavLink end={path==='/'} key={path} to={path} className={({isActive})=>isActive||(path==='/roadmap'&&/^(\\/learn|\\/problem)\\//.test(loc.pathname))||(path==='/practice'&&loc.pathname.startsWith('/source/'))?'active':''}><WorkspaceIcon name={path}/><span>{label}</span></NavLink>)}</nav><div className="workspace-sidebar-bottom">${hasAccounts?`<NavLink className="workspace-account" to="/account"><WorkspaceIcon name="account"/><span>{uid?'My account':'Guest workspace'}<small>{uid?'Manage account':'Sign in to sync'}</small></span></NavLink>`:`<NavLink className="workspace-account" to="/dashboard"><WorkspaceIcon name="account"/><span>Guest workspace<small>Progress on this browser</small></span></NavLink>`}<a className="workspace-repo" href={repo} target="_blank" rel="noreferrer"><WorkspaceIcon name="external"/> Source repository</a></div></aside><div className="workspace-main"><header className="workspace-topbar"><div className="workspace-breadcrumb"><span>Workspace</span><span aria-hidden="true">/</span><strong>{loc.pathname.startsWith('/learn/')||loc.pathname.startsWith('/problem/')?'Roadmap':loc.pathname.startsWith('/source/')?'Practice':nav.find(([path])=>path===loc.pathname)?.[1]??'Account'}</strong></div>${actions}</header>`
let next=swap(app,header,shell)
next=swap(next,'</footer>{search&&','</footer></div></div>{search&&')
const icons=`function WorkspaceIcon({name}:{name:string}){const shapes:Record<string,string>={'/':'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z','/roadmap':'M5 5h14 M5 12h14 M5 19h14 M3 5h.01 M3 12h.01 M3 19h.01','/visualize':'M4 20V11 M10 20V4 M16 20v-7 M22 20V7','/practice':'M8 5 2 12l6 7 M16 5l6 7-6 7 M14 3l-4 18','/playground':'M3 4h18v16H3z M7 8l4 4-4 4 M13 16h4','/dashboard':'M3 3v18h18 M7 15l4-5 4 3 5-7','search':'M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15 M16 16l5 5','account':'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M4 21v-2a8 8 0 0 1 16 0v2','external':'M13 3h8v8 M21 3l-10 10 M10 3H3v18h18v-7'};return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={shapes[name]??shapes['/']}/></svg>}
`
next=swap(next,'function Brand(){',icons+'function Brand(){')
const homeStart=next.indexOf('function Home(){'),homeEnd=next.indexOf('function ModuleCard(',homeStart)
if(homeStart<0||homeEnd<0)throw Error('Existing home not recognized.')
const home=`function Home(){return <section className="page workspace-home"><div className="home-heading"><div><h1>Learning workspace</h1><p className="lede">Work through the DSA curriculum at your own pace.</p></div><Link className="btn primary" to="/roadmap">Open roadmap <Arrow/></Link></div><div className="home-stats panel"><div><small>Curriculum</small><strong>{modules.length}</strong><span>Core modules</span></div><div><small>Source library</small><strong>{sourceCount}</strong><span>C++ reference files</span></div><div><small>Access</small><strong>Free</strong><span>Guest learning available</span></div></div><div className="home-grid"><section className="home-path"><div className="sectionhead"><h2>Curriculum</h2><Link className="textlink" to="/roadmap">View all modules →</Link></div><div className="panel home-module-list">{modules.slice(0,6).map((m,i)=><Link to={\x60/learn/\x24{m.slug}\x60} key={m.slug}><span className="home-module-index mono">{String(i+1).padStart(2,'0')}</span><span><strong>{m.title}</strong><small>{m.count} source files</small></span><span aria-hidden="true">›</span></Link>)}</div><div className="home-shortcuts"><Link to="/practice"><WorkspaceIcon name="/practice"/><span><strong>Practice problems</strong><small>Statements, editorials and samples</small></span><Arrow/></Link><Link to="/playground"><WorkspaceIcon name="/playground"/><span><strong>C++ playground</strong><small>Compile and test your own code</small></span><Arrow/></Link></div></section><section className="home-lab"><div className="sectionhead"><h2>Algorithm lab</h2><Link className="textlink" to="/visualize">All visualizations →</Link></div><Visualizer compact/></section></div></section>}
`
next=next.slice(0,homeStart)+home+next.slice(homeEnd)
next=swap(next,'<h1>Practice with purpose.</h1>','<h1>Practice problems</h1>')
next=swap(next,'<h1>Make progress visible.</h1>','<h1>Learning progress</h1>')
next=swap(next,'<small>ALGORITHM STUDIO</small>','')
const css=read(resolve(root,'scripts/design/workspace.css'))
const nextMain=swap(main,"import App from './App'","import App from './App'\nimport './workspace.css'")
const targets=[[appPath,next],[mainPath,nextMain],[resolve(src,'workspace.css'),css]]
const backup=resolve(root,'..',basename(root)+'-design-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
for(const [p] of targets)if(existsSync(p)){const dest=resolve(backup,relative(root,p));mkdirSync(dirname(dest),{recursive:true});copyFileSync(p,dest)}
for(const [p,data] of targets)writeFileSync(p,data)
console.log('Workspace design installed ('+(hasAccounts?'accounts':'guest-only')+' mode). Backup: '+backup)
console.log('Verified: App.tsx workspace-shell and main.tsx workspace.css import written.')
