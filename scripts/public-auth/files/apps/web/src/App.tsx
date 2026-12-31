import { lazy, useEffect, useMemo, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { createPortal } from 'react-dom'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useNavigationType, useParams } from 'react-router'
import { modules, repo } from './curriculum'
import type { Module } from './curriculum'
import { RoadmapSheet, RoadmapProblem } from './roadmap/RoadmapSheet'
import { bubbleTrace, initialValues } from './trace'
import './App.css'
import { LearningDashboard } from './learning/LearningDashboard'
import { WorkspaceProvider, useWorkspace } from './account/Workspace'
import { AccountPage } from './account/AccountPage'
import { cloudLabel } from './cloud/store'
import { syncLabel } from './account/progress'
import './arena/problem-guide.css'
import './library.css'
import { RouteContent } from './navigation/RouteContent'
import { useCatalog } from './catalog'
import { pilotLessons } from './pilotLessons'
import { Overview } from './overview/Overview'
import { searchProblems } from './overview/model'
import { useLearning } from './learning-state'
import { RouteScroll } from './navigation/ScrollMemory'
import { useSessionState } from './navigation/useSessionState'
import { isBoolean, isText } from './navigation/session'
import { resumePath } from './navigation/resume'
import { ResumeLink } from './navigation/ResumeLink'

const SourceLibrary = lazy(() => import('./SourceLibrary').then(m=>({default:m.SourceLibrary})))
const SourcePage = lazy(() => import('./SourceLibrary').then(m=>({default:m.SourcePage})))
const AlgorithmLab = lazy(() => import('./visual/AlgorithmLab'))
const CodingArena = lazy(() => import('./arena/CodingArena'))
const nav = [['/','Overview'],['/roadmap','Roadmap'],['/visualize','Visualize'],['/practice','Practice'],['/playground','Arena'],['/dashboard','My progress']]
const getStored = (key: string) => { try { return localStorage.getItem(key) } catch { return null } }
const setStored = (key: string,value: string) => { try { localStorage.setItem(key,value) } catch { /* storage unavailable */ } }
function getVisited(): string[] { try { const x: unknown = JSON.parse(getStored('dsa-visited') || '[]'); return Array.isArray(x) ? x.filter((v): v is string => typeof v==='string' && modules.some(m=>m.slug===v)) : [] } catch { return [] } }
function Arrow(){return <span aria-hidden="true">↗</span>}
function WorkspaceIcon({name}:{name:string}){const shapes:Record<string,string>={'/':'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z','/roadmap':'M5 5h14 M5 12h14 M5 19h14 M3 5h.01 M3 12h.01 M3 19h.01','/visualize':'M4 20V11 M10 20V4 M16 20v-7 M22 20V7','/practice':'M8 5 2 12l6 7 M16 5l6 7-6 7 M14 3l-4 18','/playground':'M3 4h18v16H3z M7 8l4 4-4 4 M13 16h4','/dashboard':'M3 3v18h18 M7 15l4-5 4 3 5-7','search':'M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15 M16 16l5 5','account':'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M4 21v-2a8 8 0 0 1 16 0v2','external':'M13 3h8v8 M21 3l-10 10 M10 3H3v18h18v-7','sun':'M12 3v2 M12 19v2 M3 12h2 M19 12h2 M5.6 5.6l1.4 1.4 M17 17l1.4 1.4 M18.4 5.6L17 7 M7 17l-1.4 1.4 M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8','sidebar-hide':'M5 3.5h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z M9 3.5v17 M16.5 9l-3 3 3 3','sidebar-show':'M5 3.5h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z M9 3.5v17 M13.5 9l3 3-3 3','chevron-right':'M9 6l6 6-6 6','repo':'M7 3h12v18H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z M4 17h15 M8 7h7 M8 10h5','moon':'M20.8 14.5A9 9 0 0 1 9.5 3.2a9 9 0 1 0 11.3 11.3z'};return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={shapes[name]??shapes['/']}/></svg>}
function Brand(){return <Link to="/" className="brand" data-rail-label="DSAverse home"><span className="brandmark" aria-hidden="true">&lt;/&gt;</span><span>DSA<span className="accent">verse</span></span></Link>}
function WorkspaceRailHint({sidebar,enabled,routeKey}:{sidebar:RefObject<HTMLElement|null>;enabled:boolean;routeKey:string}){
 const [hint,setHint]=useState<{label:string;left:number;top:number;routeKey:string}|null>(null)
 useEffect(()=>{
  const node=sidebar.current
  if(!node||!enabled)return
  const item=(target:EventTarget|null)=>target instanceof Element?target.closest<HTMLElement>('[data-rail-label]'):null
  const clear=()=>setHint(null)
  const show=(target:HTMLElement|null)=>{
   if(!target||!node.contains(target)||!target.getClientRects().length){clear();return}
   const label=target.dataset.railLabel
   if(!label){clear();return}
   const rect=target.getBoundingClientRect()
   setHint({label,left:rect.right+10,top:Math.min(window.innerHeight-20,Math.max(20,rect.top+rect.height/2)),routeKey})
  }
  const over=(event:PointerEvent)=>{if(event.pointerType!=='touch'&&item(event.target)!==item(event.relatedTarget))show(item(event.target))}
  const out=(event:PointerEvent)=>{if(item(event.target)!==item(event.relatedTarget))clear()}
  const focus=(event:FocusEvent)=>show(item(event.target))
  const blur=(event:FocusEvent)=>{if(item(event.target)!==item(event.relatedTarget))clear()}
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape')clear()}
  node.addEventListener('pointerover',over);node.addEventListener('pointerout',out)
  node.addEventListener('focusin',focus);node.addEventListener('focusout',blur)
  node.addEventListener('scroll',clear);node.addEventListener('click',clear)
  window.addEventListener('resize',clear);window.addEventListener('scroll',clear);window.addEventListener('keydown',escape)
  return()=>{node.removeEventListener('pointerover',over);node.removeEventListener('pointerout',out);node.removeEventListener('focusin',focus);node.removeEventListener('focusout',blur);node.removeEventListener('scroll',clear);node.removeEventListener('click',clear);window.removeEventListener('resize',clear);window.removeEventListener('scroll',clear);window.removeEventListener('keydown',escape)}
 },[sidebar,enabled,routeKey])
 return enabled&&hint?.routeKey===routeKey?createPortal(<div aria-hidden="true" className="workspace-rail-tooltip" style={{left:hint.left,top:hint.top}}>{hint.label}</div>,document.body):null
}
function Visualizer({compact=false}:{compact?:boolean}){
 const scope=compact?'overview:trace:':'sorting:trace:'
 const [values,setValues]=useSessionState(scope+'values',initialValues,(v):v is number[]=>Array.isArray(v)&&v.length>=2&&v.length<=12&&v.every(n=>Number.isInteger(n)&&n>=1&&n<=99))
 const [raw,setRaw]=useSessionState(scope+'raw',initialValues.join(', '),isText)
 const [position,setStep]=useSessionState(scope+'step',0,(v):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0)
 const [speed,setSpeed]=useSessionState(scope+'speed',450,(v):v is number=>typeof v==='number'&&[180,450,900].includes(v))
 const [playing,setPlaying]=useState(false), [error,setError]=useState('')
 const frames=useMemo(()=>bubbleTrace(values),[values]); const step=Math.min(position,frames.length-1),frame=frames[step]; const finished=step===frames.length-1
 useEffect(()=>{if(!playing || finished)return; const timer=window.setTimeout(()=>setStep(step+1),speed);return ()=>window.clearTimeout(timer)},[playing,finished,speed,step,setStep])
 const reset=()=>{setPlaying(false);setStep(0)}
 function apply(){const parts=raw.split(',').map(x=>x.trim()); const next=parts.map(x=>/^\d+$/.test(x)?Number(x):NaN);try{bubbleTrace(next);setValues(next);reset();setError('')}catch(e){setError(e instanceof Error?e.message:'Invalid input')}}
 return <section className="visual panel" aria-label="Bubble sort visualizer">
  <div className="panelhead"><div className="windowdots"><i/><i/><i/></div><span className="mono">bubble_sort.cpp</span><span className="pill live">LIVE TRACE</span></div>
  <div className="visualbody"><div className="visualtitle"><div><div className="eyebrow">ALGORITHM / 01</div><h2>Bubble sort</h2></div><span className="complexity mono">O(n²)</span></div>
  {!compact&&<form className="inputrow" onSubmit={e=>{e.preventDefault();apply()}}><label className="sr-only" htmlFor="array-values">Array values, separated by commas</label><input id="array-values" value={raw} onChange={e=>setRaw(e.target.value)} placeholder="42, 18, 76"/><button className="btn secondary" type="submit">Apply input</button></form>}
  {error&&<p role="alert" className="error">{error}</p>}
  <div className="bars" aria-label={`Array: ${frame.values.join(', ')}`}>{frame.values.map((n,i)=><div className="barcolumn" key={i}><div className={`bar ${frame.sorted.includes(i)?'sorted':frame.active.includes(i)?'active':''}`} style={{height:`${n/Math.max(...frame.values)*80+15}%`}}><span>{n}</span></div><span className="index">{i}</span></div>)}</div>
  <div className="trace-message" aria-live={playing&&!finished?'off':'polite'}><span className="dot"/>{frame.message}</div>
  <input className="range" aria-label="Trace step" type="range" min={0} max={frames.length-1} value={step} onChange={e=>{setPlaying(false);setStep(Number(e.target.value))}}/>
  <div className="controls"><button className="btn secondary" onClick={reset}>Reset</button><button className="btn secondary" disabled={step===0} onClick={()=>{setPlaying(false);setStep(n=>n-1)}}>Prev</button><button className="btn primary" onClick={()=>{if(finished){setStep(0);setPlaying(true)}else setPlaying(x=>!x)}}>{playing&&!finished?'Pause':finished?'Replay':'Play'}</button><button className="btn secondary" disabled={finished} onClick={()=>{setPlaying(false);setStep(step+1)}}>Next</button></div>
  {!compact&&<label className="speed">Speed <select value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value={900}>Slow</option><option value={450}>Normal</option><option value={180}>Fast</option></select></label>}
  <div className="metrics"><div><small>STEP</small><strong>{step}/{frames.length-1}</strong></div><div><small>COMPARISONS</small><strong>{frame.comparisons}</strong></div><div><small>SWAPS</small><strong>{frame.swaps}</strong></div></div></div>
 </section>
}
function Home(){return <Overview visualizer={<Visualizer compact/>}/>}
function ModuleCard({m,visited}:{m:Module;visited:boolean}){return <Link className="module panel" to={`/learn/${m.slug}`}><div className="module-top"><span className="mono accent">{String(modules.indexOf(m)+1).padStart(2,'0')}</span><span className={`level ${m.level.toLowerCase()}`}>{m.level}</span></div><h3>{m.title}</h3><p>{m.topics.join(' · ')}</p><div className="module-bottom"><span>{m.count} source files</span><span>{visited?'Explored ✓':'Explore →'}</span></div></Link>}
function ModulePage({visited,onVisit}:{visited:string[];onVisit:(slug:string)=>void}){const {slug}=useParams(); const m=modules.find(x=>x.slug===slug); if(!m)return <Missing/>;return <section className="page"><Link className="textlink" to="/roadmap">← All modules</Link><div className="eyebrow spaced">MODULE {String(modules.indexOf(m)+1).padStart(2,'0')}</div><h1>{m.title}</h1><p className="lede">{m.count} source files · {m.level}</p><div className="panel contentpanel"><h2>Topics to explore</h2><div className="tags">{m.topics.map(t=><span key={t} className="pill">{t}</span>)}</div><p>Browse the imported original programs below. Reviewed lesson notes are available for selected pilot examples.</p><div className="actions"><a className="btn secondary" href={`${repo}/tree/main/${m.folder}`} target="_blank" rel="noreferrer">View original C++ source <Arrow/></a><button className="btn primary" disabled={visited.includes(m.slug)} onClick={()=>onVisit(m.slug)}>{visited.includes(m.slug)?'Marked explored':'Mark module explored'}</button></div></div>{m.slug==='sorting'&&<div className="spaced"><Visualizer/></div>}{["sorting","binary-search","stack-queue","linked-lists","recursion","binary-trees","graphs","dp"].includes(m.slug)&&<div className="actions spaced"><Link className="btn secondary" to={`/visualize?topic=${m.slug}`}>Explore related visualizations ↗</Link></div>}<SourceLibrary key={m.slug} module={m.slug}/></section>}
function Practice(){return <section className="page"><div className="eyebrow">CODING ARENA / SOURCE LIBRARY</div><h1>Practice problems</h1><p className="lede">Explore original C++ programs and selected lesson notes. Try curated sample tests or explore original C++ programs.</p><div className="actions"><ResumeLink className="btn primary" to="/playground">Open Coding Arena ↗</ResumeLink></div><SourceLibrary/></section>}
function Dashboard({visited,clear}:{visited:string[];clear:()=>void}){const [historyOpen,setHistoryOpen]=useSessionState('dashboard:history',false,isBoolean);return <section className="page"><div className="eyebrow">YOUR LEARNING / PROGRESS</div><h1>Learning progress</h1><p className="lede">Track practice, revisit what you have learned, and plan your next session.</p><LearningDashboard/><details className="legacy-progress" open={historyOpen} onToggle={event=>setHistoryOpen(event.currentTarget.open)}><summary>Module exploration history (separate metric)</summary><div className="panel contentpanel"><div className="progress-title"><h2>{visited.length} / {modules.length} modules explored</h2><span className="mono accent">{Math.round(visited.length/modules.length*100)}%</span></div><progress max={modules.length} value={visited.length}/><div className="actions"><Link to="/roadmap" className="btn primary">Explore roadmap</Link><button disabled={!visited.length} className="btn secondary" onClick={clear}>Clear local progress</button></div></div><div className="modulegrid spaced">{modules.filter(m=>visited.includes(m.slug)).map(m=><ModuleCard m={m} visited key={m.slug}/>)}</div></details></section>}
function Missing(){return <section className="page"><h1>Page not found.</h1><Link className="btn primary" to="/">Back to overview</Link></section>}
function Search({onClose}:{onClose:()=>void}){
 const [q,setQ]=useState('');const {data}=useCatalog();const {sheet}=useLearning()
 const ref=useRef<HTMLDialogElement>(null),input=useRef<HTMLInputElement>(null)
 useEffect(()=>{const dialog=ref.current;dialog?.showModal();input.current?.focus();return()=>dialog?.close()},[])
 const term=q.trim().toLowerCase(),tokens=term.split(/\s+/)
 const found=term?modules.filter(m=>tokens.every(t=>`${m.title} ${m.topics.join(' ')}`.toLowerCase().includes(t))).slice(0,8):modules.slice(0,6)
 const lessons=searchProblems(sheet,q,10)
 const sources=term?data?.items.filter(e=>tokens.every(t=>`${e.title} ${e.path} ${pilotLessons[e.path]?.title??''}`.toLowerCase().includes(t))).slice(0,8)??[]:[]
 return <dialog className="searchdialog" ref={ref} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}} aria-label="Search curriculum">
  <div className="command-dialog-head"><WorkspaceIcon name="search"/><input ref={input} aria-label="Search curriculum" type="search" placeholder="Search lessons, modules and source files…" value={q} onChange={e=>setQ(e.target.value)}/><button type="button" className="btn secondary" onClick={onClose} aria-label="Close search">Esc</button></div>
  <div className="results">
    {lessons.length>0&&<><div className="command-label">Lessons</div>{lessons.map(l=><Link className="command-result" key={l.id} to={`/problem/${l.id}`} onClick={onClose}><WorkspaceIcon name="/practice"/><span><strong>{l.title}</strong><small>{l.module}{l.level?' · '+l.level:''}</small></span><span aria-hidden="true" className="command-end">↗</span></Link>)}</>}
    {found.length>0&&<><div className="command-label">{term?'Modules':'Explore modules'}</div>{found.map(m=><Link className="command-result" key={m.slug} to={`/learn/${m.slug}`} onClick={onClose}><WorkspaceIcon name="/roadmap"/><span><strong>{m.title}</strong><small>{m.level}</small></span><span aria-hidden="true" className="command-end">↗</span></Link>)}</>}
    {sources.length>0&&<><div className="command-label">Source files</div>{sources.map(e=><Link className="command-result" key={e.id} to={`/source/${e.id}`} onClick={onClose}><WorkspaceIcon name="/playground"/><span><strong>{pilotLessons[e.path]?.title??e.title}</strong><small>{e.path}</small></span><span aria-hidden="true" className="command-end">↗</span></Link>)}</>}
    {!found.length&&!lessons.length&&!sources.length&&<p className="command-empty" role="status">No matching lessons, modules or source files. Try another search.</p>}
  </div>
 </dialog>
}
function Shell(){const {user,status,snapshot,cloudSnapshot,browserOnly}=useWorkspace();const [theme,setTheme]=useState(()=>getStored('dsa-theme')==='light'?'light':'dark'),[search,setSearch]=useState(false),[visited,setVisited]=useState(getVisited),[legacyApi,setApi]=useState('Checking API');const api=browserOnly?(status==='ready'?'API connected':status==='loading'?'Checking API':'API unavailable'):legacyApi;const [sidebarOpen,setSidebarOpen]=useState(()=>getStored('dsa-sidebar')!=='collapsed');const sidebarLabel=sidebarOpen?'Collapse sidebar':'Expand sidebar';
const sidebarRef=useRef<HTMLElement>(null),sidebarToggleRef=useRef<HTMLButtonElement>(null),topbarToggleRef=useRef<HTMLButtonElement>(null),restoreToggleFocus=useRef(false);
const toggleSidebar=()=>{restoreToggleFocus.current=true;const next=!sidebarOpen;setSidebarOpen(next);setStored('dsa-sidebar',next?'expanded':'collapsed')};
useEffect(()=>{if(!restoreToggleFocus.current)return;restoreToggleFocus.current=false;const target=sidebarToggleRef.current?.getClientRects().length?sidebarToggleRef.current:topbarToggleRef.current;target?.focus({preventScroll:true})},[sidebarOpen]);const loc=useLocation(),navigationType=useNavigationType();useEffect(()=>{document.documentElement.dataset.theme=theme;setStored('dsa-theme',theme)},[theme]);useEffect(()=>{setStored('dsa-visited',JSON.stringify(visited))},[visited]);useEffect(()=>{const handler=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setSearch(x=>!x)}};window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler)},[]);useEffect(()=>{if(browserOnly)return;let active=true;let controller:AbortController|undefined;let timer:number|undefined;const check=async()=>{controller?.abort();window.clearTimeout(timer);const ctrl=new AbortController();controller=ctrl;timer=window.setTimeout(()=>ctrl.abort(),4000);try{const r=await fetch('/api/health',{signal:ctrl.signal,cache:'no-store'});const d=await r.json();if(active&&controller===ctrl)setApi(r.ok&&d?.status==='healthy'?'API connected':'API unavailable')}catch{if(active&&controller===ctrl)setApi('API unavailable')}finally{if(controller===ctrl)window.clearTimeout(timer)}};void check();const interval=window.setInterval(()=>void check(),30000);return()=>{active=false;window.clearInterval(interval);window.clearTimeout(timer);controller?.abort()}},[browserOnly]);return <><a className="skip" href="#main">Skip to content</a><div className={`workspace-shell${sidebarOpen?'':' workspace-sidebar-collapsed'}`}><aside ref={sidebarRef} id="workspace-sidebar" className="workspace-sidebar" aria-label="Workspace"><div className="workspace-brand"><Brand/><button ref={sidebarToggleRef} type="button" className="workspace-sidebar-toggle workspace-sidebar-close" aria-controls="workspace-sidebar" aria-expanded={sidebarOpen} aria-label={sidebarLabel} data-rail-label={sidebarLabel} title={sidebarOpen?sidebarLabel:undefined} onClick={toggleSidebar}><WorkspaceIcon name={sidebarOpen?'sidebar-hide':'sidebar-show'}/></button></div><div className="workspace-nav-label">Workspace</div><nav className="workspace-nav" aria-label="Main navigation">{nav.map(([route,label])=>{
 const path=route===loc.pathname?route+loc.search:resumePath(route)
 return <NavLink end={route==='/'} key={route} state={{resume:true}} to={path} aria-label={label} data-rail-label={label} className={({isActive})=>isActive||(route==='/roadmap'&&/^(\/learn|\/problem)\//.test(loc.pathname))||(route==='/practice'&&loc.pathname.startsWith('/source/'))?'active':''}><WorkspaceIcon name={route}/><span>{label}</span></NavLink>})}</nav><div className="workspace-sidebar-bottom"><a className="workspace-repo" data-rail-label="Source repository" href={repo} target="_blank" rel="noreferrer"><WorkspaceIcon name="repo"/><span>Source repository</span><WorkspaceIcon name="external"/></a><NavLink className="workspace-account" to="/account" data-rail-label={user?'Account · '+(user.id.startsWith('gh:')?'@':'')+user.login:'Your account'}><span className="workspace-avatar" aria-hidden="true">{user?user.login.slice(0,2).toUpperCase():<WorkspaceIcon name="account"/>}</span><span>{user?(user.id.startsWith('gh:')?'@':'')+user.login:'Guest workspace'}<small>{status==='loading'?'Checking account…':status==='unavailable'?'Account unavailable':user&&cloudSnapshot.status!=='synced'?cloudLabel(cloudSnapshot):syncLabel(snapshot)}</small></span><WorkspaceIcon name="chevron-right"/></NavLink></div></aside><WorkspaceRailHint sidebar={sidebarRef} enabled={!sidebarOpen} routeKey={loc.pathname}/><div className="workspace-main"><header className="workspace-topbar"><div className="workspace-topbar-start"><button ref={topbarToggleRef} type="button" className="workspace-sidebar-toggle workspace-sidebar-reveal" aria-controls="workspace-sidebar" aria-expanded={sidebarOpen} aria-label={sidebarLabel} title={sidebarLabel} onClick={toggleSidebar}><WorkspaceIcon name={sidebarOpen?'sidebar-hide':'sidebar-show'}/></button>{!sidebarOpen&&<div className="workspace-compact-brand"><Brand/></div>}<div className="workspace-breadcrumb"><span>Workspace</span><span aria-hidden="true">/</span><strong>{loc.pathname.startsWith('/learn/')||loc.pathname.startsWith('/problem/')?'Roadmap':loc.pathname.startsWith('/source/')?'Practice':nav.find(([path])=>path===loc.pathname)?.[1]??'Account'}</strong></div></div><div className="header-actions"><button className="btn secondary searchbtn" onClick={()=>setSearch(true)} aria-label="Search curriculum"><WorkspaceIcon name="search"/><span>Search</span><kbd>Ctrl K</kbd></button><button className="btn secondary themebtn" onClick={()=>setTheme(t=>t==='dark'?'light':'dark')} aria-label={`Switch to ${theme==='dark'?'light':'dark'} theme`} title={`Switch to ${theme==='dark'?'light':'dark'} theme`}><WorkspaceIcon name={theme==='dark'?'sun':'moon'}/><span>{theme==='dark'?'Light':'Dark'}</span></button><Link to="/account" className="btn secondary mobile-account" aria-label="Your account" title="Your account"><WorkspaceIcon name="account"/></Link></div></header><main id="main" tabIndex={-1} className="container"><RouteContent key={loc.pathname}><Routes><Route path="/" element={<Home/>}/><Route path="/roadmap" element={<RoadmapSheet/>}/><Route path="/problem/:id" element={<RoadmapProblem/>}/><Route path="/learn/:slug" element={<ModulePage visited={visited} onVisit={slug=>setVisited(old=>old.includes(slug)?old:[...old,slug])}/>}/><Route path="/visualize" element={<AlgorithmLab/>}/><Route path="/practice" element={<Practice/>}/><Route path="/playground" element={<CodingArena/>}/><Route path="/source/:id" element={<SourcePage/>}/><Route path="/dashboard" element={<Dashboard visited={visited} clear={()=>setVisited([])}/>}/><Route path="/account" element={<AccountPage/>}/><Route path="*" element={<Missing/>}/></Routes></RouteContent></main><RouteScroll key={loc.pathname} path={loc.pathname} action={navigationType}/><footer className="footer"><div><Brand/><p>Learn. Visualize. Understand.</p></div><span className="api" role="status"><i className={api==='API connected'?'online':''}/>{api}</span><a href={repo} target="_blank" rel="noreferrer">Source repository ↗</a></footer></div></div>{search&&<Search onClose={()=>setSearch(false)}/>}</>}
export default function App(){return <BrowserRouter><WorkspaceProvider><Shell/></WorkspaceProvider></BrowserRouter>}
