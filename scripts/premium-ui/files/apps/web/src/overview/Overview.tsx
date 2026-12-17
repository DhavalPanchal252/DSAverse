import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useLearning } from '../learning-state'
import { useWorkspace } from '../account/Workspace'
import { syncLabel } from '../account/progress'
import { formatCompletion, overviewModel } from './model'

function Glyph({name}:{name:'roadmap'|'bookmark'|'note'|'code'|'practice'|'arrow'|'chevron'|'check'}){
 const paths={
   roadmap:'M4 5h16M4 12h16M4 19h16M7 3v4M12 10v4M17 17v4',
   bookmark:'M6 4h12v17l-6-4-6 4z',
   note:'M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h6',
   code:'M3 4h18v16H3z M7 8l4 4-4 4 M13 16h4',
   practice:'M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16',
   arrow:'M5 12h14M13 6l6 6-6 6',
   chevron:'M9 6l6 6-6 6',
   check:'M4 12l5 5L20 6',
 }
 return <svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}
function Stat({icon,label,value,detail}:{icon:'roadmap'|'bookmark'|'note';label:string;value:ReactNode;detail:string}){
 return <div className="overview-stat panel"><div className="overview-stat-top"><span>{label}</span><span className="overview-icon"><Glyph name={icon}/></span></div><strong>{value}</strong><small>{detail}</small></div>
}
export function Overview({visualizer}:{visualizer:ReactNode}){
 const {sheet,state,loading,error,storageError,snapshot}=useLearning()
 const {user,status}=useWorkspace()
 const data=overviewModel(sheet,state)
 const {next,nextModule}=data
 const allDone=data.total>0&&data.done===data.total
 const progressLabel=formatCompletion(data.percent)
 return <section className="page premium-overview">
   <header className="overview-heading">
     <div><h1>Learning workspace</h1><p className="lede">A structured path from DSA fundamentals to advanced algorithms.</p></div>
     <Link className="btn secondary overview-roadmap" to="/roadmap">View full roadmap <Glyph name="arrow"/></Link>
   </header>
   {(loading||error||storageError)&&<div className="panel overview-notice" role="status">{storageError?'Browser storage is unavailable. ':''}{loading?'Loading curriculum…':error?'Source catalog unavailable. Showing curated lessons.':''}</div>}
   {status==='unavailable'&&<div className="panel overview-notice" role="status">Account connection unavailable. You can continue learning; check the <Link to="/account" className="textlink">account page</Link> to reconnect.</div>}
   <section className="panel overview-hero" aria-label="Continue learning and overall checklist progress">
     <div className="overview-continue">
       <div className="overview-kicker"><span className="overview-status-dot"/>{allDone?'Roadmap complete':next?'Up next':'Your curriculum'}</div>
       {nextModule&&<span className="overview-module-label">{nextModule.title}{next?.level&&<span className={'overview-difficulty '+next.level.toLowerCase()}>{next.level}</span>}</span>}
       <h2>{next?.title??(allDone?'You’ve completed the roadmap.':'Explore the curriculum')}</h2>
       <p>{next?'Continue from your first incomplete lesson.':allDone?'Revisit saved problems or practise in the Arena.':'Browse the learning path and pick a topic to study.'}</p>
       <div className="overview-hero-actions"><Link to={next?'/problem/'+next.problemId:allDone?'/practice':'/roadmap'} className="btn primary">{next?'Continue lesson':allDone?'Explore practice':'Open roadmap'}<Glyph name="arrow"/></Link><Link className="overview-account-link" to="/account">{user?'@'+user.login:'Guest workspace'}<span className="overview-sync-text">{syncLabel(snapshot)}</span></Link></div>
     </div>
     <div className="overview-progress">
       <div className="overview-progress-title">Overall progress</div>
       <div className="overview-ring" aria-label={data.done+' of '+data.total+' lessons marked complete'} role="img" style={{background:`conic-gradient(var(--accent) ${data.percent}%, var(--ring-track) 0)`}}><div><strong>{progressLabel}</strong><span>complete</span></div></div>
       <div className="overview-progress-count"><strong>{data.done}</strong><span> / {data.total} lessons checked</span></div>
       <small>Self-reported completion</small>
     </div>
   </section>
   <section className="overview-stats" aria-label="Learning statistics">
     <Stat label="Modules complete" value={<>{data.completeModules}<span> / {data.curriculum.length}</span></>} detail="Curriculum progress" icon="roadmap"/>
     <Stat label="Saved problems" value={data.bookmarks} detail="Bookmarked for practice" icon="bookmark"/>
     <Stat label="Revision notes" value={data.notes} detail="Lessons with personal notes" icon="note"/>
   </section>
   <div className="overview-body">
     <section className="overview-path">
       <div className="overview-section-heading"><div><h2>Learning path</h2><p>Module-by-module progress</p></div><Link to="/roadmap" className="textlink">All modules <Glyph name="chevron"/></Link></div>
       <div className="panel overview-modules">
         {data.path.map(m=>{const current=m.slug===nextModule?.slug;const finished=m.total>0&&m.done===m.total;const order=data.curriculum.findIndex(x=>x.slug===m.slug)+1;return <Link className={'overview-module-row'+(current?' is-current':'')} key={m.slug} to={'/learn/'+m.slug}>
           <span className={'overview-module-index'+(finished?' is-finished':'')}>{finished?<Glyph name="check"/>:String(order).padStart(2,'0')}</span>
           <span className="overview-module-copy"><strong>{m.title}</strong><small>{m.total} lessons{current?' · Current module':''}</small></span>
           <span className="overview-module-progress"><span>{m.done}/{m.total}</span><progress max={Math.max(1,m.total)} value={m.done} aria-label={m.title+' completion'}/></span>
           <span className="overview-chevron"><Glyph name="chevron"/></span>
         </Link>})}
       </div>
       <div className="overview-shortcuts">
         <Link to="/practice" className="panel overview-shortcut"><span className="overview-icon"><Glyph name="practice"/></span><span><strong>Practice library</strong><small>Find a problem</small></span><Glyph name="arrow"/></Link>
         <Link to="/playground" className="panel overview-shortcut"><span className="overview-icon"><Glyph name="code"/></span><span><strong>Coding Arena</strong><small>Compile and run C++</small></span><Glyph name="arrow"/></Link>
       </div>
     </section>
     <section className="overview-lab"><div className="overview-section-heading"><div><h2>Algorithm lab</h2><p>Explore how algorithms work</p></div><Link to="/visualize" className="textlink">Open lab <Glyph name="chevron"/></Link></div>{visualizer}</section>
   </div>
 </section>
}
