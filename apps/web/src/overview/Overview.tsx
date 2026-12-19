import { ResumeLink } from '../navigation/ResumeLink'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useLearning } from '../learning-state'
import { useWorkspace } from '../account/Workspace'
import { formatCompletion, overviewModel } from './model'

function Glyph({name}:{name:'arrow'|'chevron'|'check'|'code'|'practice'}){
 const paths={
   arrow:'M5 12h14M13 6l6 6-6 6',
   chevron:'M9 6l6 6-6 6',
   check:'M4 12l5 5L20 6',
   code:'M3 4h18v16H3z M7 8l4 4-4 4 M13 16h4',
   practice:'M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16',
 }
 return <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}

export function Overview({visualizer}:{visualizer:ReactNode}){
 const {sheet,state,loading,error,storageError}=useLearning()
 const {status}=useWorkspace()
 const data=overviewModel(sheet,state)
 const {next,nextModule}=data
 const allDone=data.total>0&&data.done===data.total

 return <section className="page premium-overview">
   <header className="overview-heading">
     <div><h1>Overview</h1><p className="overview-context">{data.curriculum.length} modules <span aria-hidden="true">/</span> {data.total} lessons</p></div>
     <Link className="btn secondary overview-roadmap" to="/roadmap">View roadmap <Glyph name="arrow"/></Link>
   </header>

   {(loading||error||storageError)&&<div className="panel overview-notice" role="status">{storageError?'Browser storage is unavailable. ':''}{loading?'Loading curriculum…':error?'Source catalog unavailable. Showing curated lessons.':''}</div>}
   {status==='unavailable'&&<div className="panel overview-notice" role="status">Account connection unavailable. You can continue learning; check the <Link to="/account" className="textlink">account page</Link> to reconnect.</div>}

   <div className="overview-top">
     <section className="panel overview-resume" aria-labelledby="resume-title">
       <div className="overview-resume-heading">
         <span>{allDone?'Roadmap complete':next?'Continue learning':'Your curriculum'}</span>
         {nextModule&&<span className="overview-module-label">{nextModule.title}</span>}
       </div>
       <h2 id="resume-title">{next?.title??(allDone?'You’ve completed the roadmap.':'Explore the curriculum')}</h2>
       <div className="overview-resume-bottom">
         {next?.level&&<span className={'overview-difficulty '+next.level.toLowerCase()}><i/>{next.level}</span>}
         <Link to={next?'/problem/'+next.problemId:allDone?'/practice':'/roadmap'} className="btn primary">{next?'Resume lesson':allDone?'Explore practice':'Open roadmap'} <Glyph name="arrow"/></Link>
       </div>
     </section>

     <section className="panel overview-summary" aria-labelledby="progress-title">
       <div className="overview-summary-head">
         <h2 id="progress-title">Your progress</h2>
         <Link to="/dashboard" className="textlink" aria-label="View learning progress">Details <Glyph name="chevron"/></Link>
       </div>
       <div className="overview-distribution">
         <span><strong>{data.done}</strong> <span className="overview-outof">/ {data.total} lessons</span></span>
         <span className="overview-percent">{formatCompletion(data.percent)}</span>
       </div>
       <progress className="overview-total-progress" aria-label="Lessons marked complete" max={Math.max(1,data.total)} value={data.done}/>
       <span className="overview-progress-caption">Self-reported completion</span>
       <dl className="overview-summary-stats">
         <div><dt>Modules done</dt><dd>{data.completeModules}<span>/{data.curriculum.length}</span></dd></div>
         <div><dt>Saved</dt><dd>{data.bookmarks}</dd></div>
         <div><dt>Notes</dt><dd>{data.notes}</dd></div>
       </dl>
     </section>
   </div>

   <div className="overview-body">
     <section className="overview-path">
       <div className="overview-section-heading"><h2>Learning path</h2><Link to="/roadmap" className="textlink">All modules <Glyph name="chevron"/></Link></div>
       <div className="panel overview-modules">
         {data.path.map(m=>{
           const current=m.slug===nextModule?.slug
           const finished=m.total>0&&m.done===m.total
           const order=data.curriculum.findIndex(x=>x.slug===m.slug)+1
           return <Link className={'overview-module-row'+(current?' is-current':'')} key={m.slug} to={'/learn/'+m.slug}>
             <span className={'overview-module-index'+(finished?' is-finished':'')}>{finished?<Glyph name="check"/>:String(order).padStart(2,'0')}</span>
             <span className="overview-module-copy"><strong>{m.title}</strong><small>{current?(m.done>0?'In progress':'Up next'):finished?'Complete':m.total+' lessons'}</small></span>
             <span className="overview-module-progress"><span>{m.done}/{m.total}</span><progress max={Math.max(1,m.total)} value={m.done} aria-label={m.title+' completion'}/></span>
             <span className="overview-chevron"><Glyph name="chevron"/></span>
           </Link>
         })}
       </div>
       <div className="overview-shortcuts">
         <Link to="/practice" className="overview-shortcut"><Glyph name="practice"/><span>Practice library</span><Glyph name="arrow"/></Link>
         <ResumeLink to="/playground" className="overview-shortcut"><Glyph name="code"/><span>Coding Arena</span><Glyph name="arrow"/></ResumeLink>
       </div>
     </section>
     <section className="overview-lab">
       <div className="overview-section-heading"><h2>Algorithm Studio</h2><ResumeLink to="/visualize" className="textlink">Open studio <Glyph name="chevron"/></ResumeLink></div>
       {visualizer}
     </section>
   </div>
 </section>
}
