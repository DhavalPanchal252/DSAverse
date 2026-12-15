import {readFileSync,writeFileSync,mkdirSync,copyFileSync,existsSync} from 'node:fs'
import {resolve,dirname,relative,basename} from 'node:path'
import {fileURLToPath} from 'node:url'
const dir=dirname(fileURLToPath(import.meta.url)),root=resolve(dir,'../..'),src=resolve(root,'apps/web/src'),files=resolve(dir,'files')
const read=p=>readFileSync(p,'utf8').replace(/\r\n/g,'\n')
function swap(s,a,b){if(!s.includes(a))throw Error('Unsupported local source: '+a.slice(0,110)+'; no files changed.');return s.replace(a,b)}
const appPath=resolve(src,'App.tsx'),arenaPath=resolve(src,'arena/CodingArena.tsx'),guidePath=resolve(src,'arena/ProblemGuide.tsx'),labPath=resolve(src,'visual/AlgorithmLab.tsx'),cssPath=resolve(src,'workspace.css')
let app=read(appPath),arena=read(arenaPath),guide=read(guidePath),lab=read(labPath)
if(app.includes("from './LearningWorkspace'"))throw Error('Refinement already installed; no files changed.')
if(!app.includes('className="workspace-shell"')||!existsSync(cssPath))throw Error('Install workspace design v8.1 first; no files changed.')
const accounts=app.includes('function Shell({uid}')
app=swap(app,"import './App.css'","import './App.css'\nimport { LearningScope, ProgressOverview } from './LearningWorkspace'")
app=swap(app,'<main id="main" className="container">',`<main id="main" className="container"><LearningScope.Provider value={${accounts?'uid':'null'}}>`) 
app=swap(app,'</Routes></main>','</Routes></LearningScope.Provider></main>')
const statsStart=app.indexOf('<div className="home-stats panel">'),statsEnd=app.indexOf('<div className="home-grid">',statsStart)
if(statsStart<0||statsEnd<0)throw Error('Overview not recognized; no files changed.')
app=app.slice(0,statsStart)+'<ProgressOverview compact/>'+app.slice(statsEnd)
// sourceCount was used by the former overview only, unless other local changes use it.
if((app.match(/\bsourceCount\b/g)||[]).length===1)app=swap(app,'modules, repo, sourceCount','modules, repo')
const dashStart=app.indexOf('function Dashboard('),dashEnd=app.indexOf('function Missing(',dashStart)
if(dashStart<0||dashEnd<0)throw Error('Dashboard not recognized; no files changed.')
let dashboard=app.slice(dashStart,dashEnd)
const start=dashboard.indexOf('<p className="lede">'),end=dashboard.indexOf('</p>',start)
if(start<0||end<0)throw Error('Dashboard introduction not recognized.')
dashboard=dashboard.slice(0,start)+'<p className="lede">Review your problem checklist, saved notes and bookmarks.</p><ProgressOverview/><details className="legacy-progress"><summary>Module exploration history (separate metric)</summary>'+dashboard.slice(end+4)
dashboard=swap(dashboard,'</section>}','</details></section>}')
app=app.slice(0,dashStart)+dashboard+app.slice(dashEnd)
// Avoid a discarded StrictMode request overwriting a valid health check. No API route changes.
const oldEffectStart=app.indexOf("useEffect(()=>{const ctrl=new AbortController();const timer=window.setTimeout(()=>ctrl.abort(),4000);")
if(oldEffectStart>=0){const oldEffectEnd=app.indexOf('},[]);',oldEffectStart);if(oldEffectEnd>=0){app=app.slice(0,oldEffectStart)+`useEffect(()=>{let active=true;let controller:AbortController|undefined;let timer:number|undefined;const check=async()=>{controller?.abort();window.clearTimeout(timer);const ctrl=new AbortController();controller=ctrl;timer=window.setTimeout(()=>ctrl.abort(),4000);try{const r=await fetch('/api/health',{signal:ctrl.signal,cache:'no-store'});const d=await r.json();if(active&&controller===ctrl)setApi(r.ok&&d?.status==='healthy'?'API connected':'API unavailable')}catch{if(active&&controller===ctrl)setApi('API unavailable')}finally{if(controller===ctrl)window.clearTimeout(timer)}};void check();const interval=window.setInterval(()=>void check(),30000);return()=>{active=false;window.clearInterval(interval);window.clearTimeout(timer);controller?.abort()}},[]);`+app.slice(oldEffectEnd+6)}}
// Keep the existing compiler worker, result handling, draft storage and account actions unchanged.
arena=swap(arena,"import { Link, useSearchParams } from 'react-router'","import { Link, useNavigate, useSearchParams } from 'react-router'\nimport type { CSSProperties } from 'react'\nimport { Splitter } from './Splitter'")
// Accounts variant may import from react-router with different ordering; check exact source above.
const keyAnchor=accounts?' const {session}=useAuth();const key=':' const key='
arena=swap(arena,keyAnchor,' const [left,setLeft]=useState(38),[editorHeight,setEditorHeight]=useState(60),[focus,setFocus]=useState(false)\n const navigate=useNavigate();\n'+keyAnchor)
const headingStart=arena.indexOf('<section className="page arena-page">'),headingEnd=arena.indexOf('<aside className="panel arena-side">',headingStart)
if(headingStart<0||headingEnd<0)throw Error('Arena heading not recognized.')
arena=arena.slice(0,headingStart)+`<section className={\`page arena-page\${focus?' arena-focused':''}\`}><div className="arena-heading"><div><h1>{title}</h1><p className="muted">C++20 · Browser execution · Public practice</p></div><button className="btn secondary arena-focus-toggle" type="button" aria-pressed={focus} onClick={()=>setFocus(v=>!v)}>{focus?'Show navigation':'Focus mode'}</button></div><div className="arena-layout" style={{'--arena-left':\`\${left}%\`,'--arena-editor':\`\${editorHeight}%\`} as CSSProperties}>`+arena.slice(headingEnd)
const pickerStart=arena.indexOf('<h2>Workspace</h2>'),pickerEnd=arena.indexOf('<div className="arena-rule"/>',pickerStart)
if(pickerStart<0||pickerEnd<0)throw Error('Arena selector not recognized.')
arena=arena.slice(0,pickerStart)+`<label htmlFor="arena-workspace">Workspace</label><select id="arena-workspace" className="arena-picker" value={sourcePath?'source':id} onChange={e=>navigate(e.target.value==='playground'?'/playground':\`/playground?problem=\${e.target.value}\`)}><option value="playground">Free playground</option>{sourcePath&&<option value="source">{title}</option>}{problems.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select><Link className="textlink" to="/practice">Browse practice library →</Link>`+arena.slice(pickerEnd)
if(accounts){const cloud='<CloudActions id={id} title={title} code={code} load={update} run={summary} busy={busy}/>';arena=swap(arena,cloud,'');arena=swap(arena,'</aside><div className="arena-main">',cloud+'</aside><div className="arena-main">')}
arena=swap(arena,'</aside><div className="arena-main">','</aside><Splitter axis="vertical" value={left} onChange={setLeft}/><div className="arena-main">')
arena=swap(arena,'<Editor height="440px"','<div className="arena-editor-host"><Editor height="100%"')
arena=swap(arena,'Loading editor…</p>}/><div className="arena-foot','Loading editor…</p>}/></div><div className="arena-foot')
arena=swap(arena,'</section><section className="panel arena-console">','</section><Splitter axis="horizontal" value={editorHeight} onChange={setEditorHeight}/><section className="panel arena-console">')
guide=swap(guide,"import './problem-guide.css'","import './problem-guide.css'\nimport { useLearning } from '../LearningWorkspace'\nimport { modules } from '../curriculum'")
const pb=guide.indexOf('export function ProblemBank(');if(pb<0)throw Error('Problem bank not recognized.');guide=guide.slice(0,pb)+read(resolve(files,'ProblemBank.txt'))
lab=swap(lab,'<h1>See the logic.</h1>','<h1>Algorithm lab</h1>')
lab=swap(lab,'className="lab-bars"','className={`lab-bars ${frame.cells.every(v=>Number(v)>=0)?\'nonnegative\':\'\'}`}')
lab=swap(lab,'Math.abs(Number(v))/max*43','Math.abs(Number(v))/max*(frame.cells.every(v=>Number(v)>=0)?86:43)')
const css=read(resolve(files,'workspace.css'))
const targets=[[appPath,app],[arenaPath,arena],[guidePath,guide],[labPath,lab],[cssPath,css],[resolve(src,'LearningWorkspace.tsx'),read(resolve(files,'LearningWorkspace.tsx'))],[resolve(src,'arena/Splitter.tsx'),read(resolve(files,'Splitter.tsx'))]]
const backup=resolve(root,'..',basename(root)+'-refine-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
for(const [p] of targets)if(existsSync(p)){const dest=resolve(backup,relative(root,p));mkdirSync(dirname(dest),{recursive:true});copyFileSync(p,dest)}
for(const [p,s] of targets)writeFileSync(p,s)
console.log(`Workspace refinement installed (${accounts?'accounts':'guest'}). Backup: ${backup}`)
