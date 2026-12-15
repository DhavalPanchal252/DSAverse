import { createContext, useContext, useMemo } from 'react'
import { Link } from 'react-router'
import { useCatalog } from './catalog'
import { buildSheet, parseState, stats, storageKey } from './roadmap/model'
import type { SheetRow } from './roadmap/model'
export const LearningScope = createContext<string|null>(null)
export function useLearning(){
 const uid=useContext(LearningScope);const {data,error}=useCatalog()
 const sheet=useMemo(()=>buildSheet(data?.items??[]),[data]);const rows=sheet.flatMap(m=>m.rows)
 let state:ReturnType<typeof parseState>={};let storageError=false
 try{state=parseState(localStorage.getItem(storageKey(uid)))}catch{storageError=true}
 return {sheet,rows,state,total:stats(rows,state),loading:!data&&!error,error,storageError}
}
function rowLink(r:SheetRow){return r.problemId?`/problem/${r.problemId}`:r.source?`/source/${r.source.id}`:'/roadmap'}
export function ProgressOverview({compact=false}:{compact?:boolean}){
 const {sheet,rows,state,total,loading,error,storageError}=useLearning()
 const next=rows.find(r=>r.problemId&&!state[r.key]?.done);const saved=rows.filter(r=>state[r.key]?.bookmark);const notes=rows.filter(r=>state[r.key]?.note?.trim());const completed=rows.filter(r=>state[r.key]?.done)
 const pct=total.total?Math.round(total.done/total.total*100):0
 return <section className="learning-summary" aria-label="Roadmap checklist progress">
  {(loading||error||storageError)&&<p className="muted" role="status">{storageError?'Browser storage is unavailable. ':''}{loading?'Loading full curriculum…':error?'Full catalog unavailable; counts cover curated lessons only.':''}</p>}
  <div className="panel learning-kpis"><div><small>Marked complete</small><strong>{total.done}<span> / {total.total}</span></strong><progress max={Math.max(1,total.total)} value={total.done} aria-label="Overall completion"/></div><div><small>Completion</small><strong>{pct}%</strong><span>Self-reported checklist</span></div><div><small>Bookmarks</small><strong>{saved.length}</strong><span>Saved for later</span></div><div><small>Revision notes</small><strong>{notes.length}</strong><span>Problems with notes</span></div></div>
  <div className="panel learning-next"><div><small>Continue learning</small><strong>{next?.title??'Explore the curriculum'}</strong><span>{next?'Next incomplete reviewed lesson':'No incomplete reviewed lesson in the current catalog'}</span></div><Link className="btn primary" to={next?rowLink(next):'/roadmap'}>Open lesson →</Link></div>
  {!compact&&<div className="learning-details"><section className="panel learning-module-progress"><h2>Module checklist</h2>{sheet.map(m=>{const s=stats(m.rows,state);return <div className="learning-module-row" key={m.module.slug}><Link to={`/learn/${m.module.slug}`}>{m.module.title}</Link><progress max={Math.max(1,s.total)} value={s.done} aria-label={`${m.module.title}: ${s.done} of ${s.total}`}/><span>{s.done}/{s.total}</span></div>})}</section><div className="learning-lists">{[{title:'Bookmarked problems',items:saved,empty:'Bookmark problems in the roadmap to revisit them.',showNote:false},{title:'Revision notes',items:notes,empty:'Add a note in the roadmap to build a revision list.',showNote:true},{title:'Completed problems',items:completed,empty:'Mark a problem complete in the roadmap to see it here.',showNote:false}].map(g=><section className="panel learning-items" key={g.title}><h2>{g.title} <span className="muted">{g.items.length}</span></h2>{g.items.length?g.items.slice(0,12).map(r=><div className="learning-item" key={r.key}><Link to={rowLink(r)}>{r.title} →</Link>{g.showNote&&<p>{state[r.key]?.note}</p>}</div>):<p className="muted">{g.empty}</p>}{g.items.length>12&&<p className="muted">Showing 12 of {g.items.length}. <Link className="textlink" to="/roadmap">Open roadmap</Link></p>}</section>)}</div></div>}
  <p className="muted">Checklist, notes and bookmarks are stored in this browser; completion is not a verified mastery score.</p>
 </section>
}
