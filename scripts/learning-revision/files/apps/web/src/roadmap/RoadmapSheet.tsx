import { recordCompleted, scopeFor } from '../learning/storage'
import { Fragment, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { useCatalog } from '../catalog'
import { modules } from '../curriculum'
import { editorials, problems } from '../arena/problems'
import { LessonPage } from './LessonPage'
import { parseLessonTab } from './lesson-model'
import { buildSheet } from './model'
import { useWorkspace } from '../account/Workspace'
import { syncLabel } from '../account/progress'
import { formatCompletion } from '../overview/model'
import { roadmapView } from './presentation'
import type { Filters, RowState, SheetRow } from './model'
import { ResourceCells } from './ResourceCells'
import { useSessionState } from '../navigation/useSessionState'
import { isFlags,isText,oneOf } from '../navigation/session'
import { RememberedRegion } from '../navigation/ScrollMemory'
import './sheet.css'

const defaults:Filters={query:'',module:'all',level:'all',status:'all'}
function isFilters(value:unknown):value is Filters{
 if(!value||typeof value!=='object')return false
 const f=value as Filters
 return isText(f.query)&&oneOf(['all',...modules.map(m=>m.slug)])(f.module)&&oneOf(['all','Foundation','Intermediate','Advanced','unrated'])(f.level)&&oneOf(['all','todo','done','bookmarked','ready','pending'])(f.status)
}

function SheetIcon({name}:{name:'search'|'arrow'|'chevron'|'close'|'expand'|'collapse'}){
 const paths={
   search:'M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15 M16 16l5 5',
   arrow:'M5 12h14M13 6l6 6-6 6',
   chevron:'M9 6l6 6-6 6',
   close:'M6 6l12 12M18 6 6 18',
   expand:'M8 9l4-4 4 4M8 15l4 4 4-4',
   collapse:'M8 5l4 4 4-4M8 19l4-4 4 4',
 }
 return <svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}

function Meter({done,total}:{done:number;total:number}){
 return <div className="sheet-meter"><progress value={done} max={Math.max(1,total)} aria-label={`${done} of ${total} marked complete`}/><span>{done}/{total}</span></div>
}

// Keep unsaved notes in this mounted account's memory only, including across Arena visits.
const openNotes = new WeakMap<object,{key:string;draft:string}>()
export function RoadmapSheet(){
 const {data,error}=useCatalog()
 const sheet=useMemo(()=>buildSheet(data?.items??[]),[data])
 const {snapshot,store,user,status}=useWorkspace()
 const {state,storageError}=snapshot
 const [filters,setFilters]=useSessionState('roadmap:filters',defaults,isFilters)
 const [expanded,setExpanded]=useSessionState<Record<string,boolean>>('roadmap:expanded',{},isFlags)
 const [groups,setGroups]=useSessionState<Record<string,boolean>>('roadmap:groups',{},isFlags)
 const [noteKey,setNoteKey]=useState<string|null>(()=>openNotes.get(store)?.key??null)
 const [draft,setDraft]=useState(()=>openNotes.get(store)?.draft??'')
 useLayoutEffect(()=>{
   if(noteKey)openNotes.set(store,{key:noteKey,draft})
   else openNotes.delete(store)
 },[noteKey,draft,store])
 const view=useMemo(()=>roadmapView(sheet,filters,state),[sheet,filters,state])
 const {filtered,totals,visible,visibleCount,next}=view
 const percent=totals.total?100*totals.done/totals.total:0

 function changeFilter<K extends keyof Filters>(field:K,value:Filters[K]){
   setFilters(f=>({...f,[field]:value}));setExpanded({});setGroups({})
 }
 function clearFilters(){setFilters(defaults);setExpanded({});setGroups({})}
 const problemByRow=useMemo(()=>new Map(sheet.flatMap(m=>m.rows.map(r=>[r.key,r.problemId] as const))),[sheet])
 function changeRow(rowKey:string,patch:RowState){
   const wasDone=!!store.getSnapshot().state[rowKey]?.done
   store.change(rowKey,patch)
   const id=problemByRow.get(rowKey)
   if(status!=='loading'&&patch.done===true&&!wasDone&&id&&store.getSnapshot().state[rowKey]?.done)recordCompleted(scopeFor(user?.id??null),id)
 }
 function expandAll(open:boolean){
   setExpanded(Object.fromEntries(sheet.map(m=>[m.module.slug,open])))
   setGroups(Object.fromEntries(sheet.flatMap(m=>m.groups.map(g=>[`${m.module.slug}/${g.name}`,open]))))
 }
 function openCurrentModule(){
   if(!next)return
   setExpanded(o=>({...o,[next.module]:true}))
   // After React applies the expansion, bring the module header into view.
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
     const target=document.getElementById(`sheet-${next.module}-header`)
     target?.scrollIntoView({block:'start',behavior:'auto'})
     target?.focus({preventScroll:true})
   }))
 }

 return <section className="page sheet-page" data-navigation-loading={!data&&!error?true:undefined}>
   <header className="sheet-page-heading">
     <div><h1>Roadmap</h1><p className="sheet-page-context">{modules.length} modules <span aria-hidden="true">/</span> {totals.total} lessons</p></div>
     {next&&<Link className="btn primary sheet-resume" to={`/problem/${next.problemId}`}>Continue learning <SheetIcon name="arrow"/></Link>}
   </header>

   <section className="panel sheet-progress-strip" aria-label="Overall roadmap progress">
     <div className="sheet-progress-main">
       <div className="sheet-progress-label"><span><strong>{totals.done}</strong> / {totals.total} marked complete</span><span className="sheet-percent">{formatCompletion(percent)}</span></div>
       <progress max={Math.max(1,totals.total)} value={totals.done} aria-label="Overall checklist progress"/>
     </div>
     <div className="sheet-progress-stat"><span>Modules done</span><strong>{view.completedModules}<small>/{modules.length}</small></strong></div>
     <div className="sheet-progress-stat"><span>Saved</span><strong>{totals.bookmarks}</strong></div>
     <div className="sheet-sync"><span className="sheet-caption">{syncLabel(snapshot)}</span>{user&&<button className="sheet-small" type="button" onClick={()=>void store.sync()} disabled={snapshot.status==='syncing'}>Sync</button>}</div>
   </section>

   {!data&&<div className="panel sheet-notice" role={error?'alert':'status'}>{error?'The imported source catalog is missing or invalid. Only curated lessons are shown. Run node scripts/ingest-dsa/ingest.mjs and refresh.':'Loading the imported source catalog… Showing curated lessons in the meantime.'}</div>}
   {storageError&&<p role="alert" className="error">Browser storage is unavailable. Unsynced changes may be lost on refresh.</p>}

   <div className="sheet-toolbar panel">
     <div className="sheet-filters">
       <div className="sheet-search">
         <SheetIcon name="search"/>
         <input className="sheet-search-input" aria-label="Search roadmap problems" placeholder="Search problems, modules, topics…" type="search" value={filters.query} onChange={e=>changeFilter('query',e.target.value)}/>
         {filters.query&&<button type="button" className="sheet-clear-search" aria-label="Clear search" onClick={()=>changeFilter('query','')}><SheetIcon name="close"/></button>}
       </div>
       <select aria-label="Filter module" value={filters.module} onChange={e=>changeFilter('module',e.target.value)}>
         <option value="all">All modules</option>{modules.map(m=><option value={m.slug} key={m.slug}>{m.title}</option>)}
       </select>
       <select aria-label="Filter difficulty" value={filters.level} onChange={e=>changeFilter('level',e.target.value)}>
         <option value="all">All difficulties</option>{['Foundation','Intermediate','Advanced','unrated'].map(l=><option key={l} value={l}>{l==='unrated'?'Unrated':l}</option>)}
       </select>
       <select aria-label="Filter checklist status" value={filters.status} onChange={e=>changeFilter('status',e.target.value)}>
         <option value="all">All statuses</option><option value="todo">Not completed</option><option value="done">Completed</option><option value="bookmarked">Bookmarked</option><option value="ready">Complete lessons</option><option value="pending">Content pending</option>
       </select>
     </div>
     <div className="sheet-toolbar-bottom">
       <span className="sheet-caption sheet-result-count" role="status" aria-live="polite">{filtered?`${visibleCount} of ${totals.total} entries · ${visible.length} modules`:`${totals.total} entries · ${visible.length} modules`}</span>
       <div className="actions">
         {next&&!filtered&&<button type="button" className="btn secondary sheet-current-button" onClick={openCurrentModule}>Current module <SheetIcon name="arrow"/></button>}
         <button type="button" className="btn secondary" onClick={()=>expandAll(true)}><SheetIcon name="expand"/> Expand all</button>
         <button type="button" className="btn secondary" onClick={()=>expandAll(false)}><SheetIcon name="collapse"/> Collapse all</button>
         {filtered&&<button type="button" className="btn secondary sheet-clear-filters" onClick={clearFilters}>Clear filters <SheetIcon name="close"/></button>}
       </div>
     </div>
   </div>

   <div className="sheet-list">
     {visible.map(m=>{
       const ms=m.summary
       const open=expanded[m.module.slug]??filtered
       const current=next?.module===m.module.slug
       const id=`sheet-${m.module.slug}`
       return <article className={`sheet-module panel${current?' sheet-current':''}`} key={m.module.slug}>
         <button id={`${id}-header`} type="button" className="sheet-module-toggle" aria-expanded={open} aria-controls={id} onClick={()=>setExpanded(o=>({...o,[m.module.slug]:!open}))}>
           <span className={`sheet-chevron ${open?'open':''}`} aria-hidden="true"><SheetIcon name="chevron"/></span>
           <span className="sheet-index mono">{String(modules.indexOf(m.module)+1).padStart(2,'0')}</span>
           <span className="sheet-module-name">
             <strong>{m.module.title}</strong>
             <small>{ms.total} {ms.total===1?'entry':'entries'}{current&&<span className="sheet-current-label"> · Current module</span>}{ms.total-ms.ready>0&&` · ${ms.total-ms.ready} source only`}{filtered&&` · ${m.shownCount} matching`}</small>
           </span>
           <Meter done={ms.done} total={ms.total}/>
         </button>
         <div className="sheet-module-content" id={id} hidden={!open}>
           {open&&<>
             <div className="sheet-module-meta"><span className="sheet-caption">{m.module.topics.join(' · ')}</span><Link className="textlink" to={`/learn/${m.module.slug}`}>Module overview <SheetIcon name="arrow"/></Link></div>
             {!m.groups.length&&<p className="sheet-caption">No imported entries for this module yet.</p>}
             {m.groups.map((g,i)=>{
               const groupKey=`${m.module.slug}/${g.name}`
               const groupOpen=groups[groupKey]??true
               const gs=g.summary
               const gid=`${id}-group-${i}`
               return <section className="sheet-group" key={groupKey}>
                 <button type="button" className="sheet-group-toggle" aria-expanded={groupOpen} aria-controls={gid} onClick={()=>setGroups(o=>({...o,[groupKey]:!groupOpen}))}>
                   <span className={`sheet-chevron ${groupOpen?'open':''}`} aria-hidden="true"><SheetIcon name="chevron"/></span>
                   <span className="sheet-group-name"><strong>{g.name}</strong>{filtered&&<small> · {g.rows.length} matching</small>}</span>
                   <Meter done={gs.done} total={gs.total}/>
                 </button>
                 <RememberedRegion memoryKey={JSON.stringify([groupKey,filters])} open={groupOpen} id={gid} hidden={!groupOpen} className="sheet-table-wrap" tabIndex={groupOpen?0:undefined} role="region" aria-label={`${m.module.title}: ${g.name} problem checklist`}>
                   {groupOpen&&<table className="sheet-table">
                     <colgroup><col className="sheet-col-check"/><col className="sheet-col-topic"/><col className="sheet-col-level"/><col className="sheet-col-video"/><col className="sheet-col-external"/><col className="sheet-col-practice"/><col className="sheet-col-notes"/><col className="sheet-col-save"/></colgroup>
                     <thead><tr><th scope="col">Done</th><th scope="col">Problem / topic</th><th scope="col">Difficulty</th><th scope="col" className="sheet-resource-heading">YouTube</th><th scope="col" className="sheet-resource-heading">LeetCode / GFG</th><th scope="col">Practice</th><th scope="col">Notes</th><th scope="col">Save</th></tr></thead>
                     <tbody>
                       {g.rows.map(row=>{
                         const s=state[row.key]??{}
                         return <Row key={row.key} row={row} state={s} isNext={row.key===next?.key} change={patch=>changeRow(row.key,patch)} noteOpen={noteKey===row.key} draft={draft} setDraft={setDraft} openNote={()=>{setNoteKey(row.key);setDraft(s.note??'')}} closeNote={()=>setNoteKey(null)}/>
                       })}
                     </tbody>
                   </table>}
                 </RememberedRegion>
               </section>
             })}
           </>}
         </div>
       </article>
     })}
     {!visible.length&&<div className="panel sheet-empty"><h2>No matching entries</h2><p className="sheet-caption">Choose another search or filter.</p><button type="button" className="btn secondary" onClick={clearFilters}>Clear filters</button></div>}
   </div>

   <p className="sheet-caption sheet-footnote">Completion checkboxes are self-reported, not verified submissions. Source-only entries are not yet complete practice lessons. {user?'Account checklist, notes and bookmarks sync to the cloud when online.':'Guest checklist, notes and bookmarks are stored in this browser.'}</p>
 </section>
}

function Row({row,state,isNext,change,noteOpen,draft,setDraft,openNote,closeNote}:{row:SheetRow;state:RowState;isNext:boolean;change:(p:RowState)=>void;noteOpen:boolean;draft:string;setDraft:(s:string)=>void;openNote:()=>void;closeNote:()=>void}){
 const p=row.problemId
 const path=p?`/problem/${p}`:''
 const editorRef=useRef<HTMLTextAreaElement>(null)
 const noteButtonRef=useRef<HTMLButtonElement>(null)
 function openEditor(){
   openNote()
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
     editorRef.current?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'})
     editorRef.current?.focus({preventScroll:true})
   }))
 }
 function closeEditor(){
   closeNote()
   requestAnimationFrame(()=>noteButtonRef.current?.focus())
 }
 return <Fragment>
   <tr className={`sheet-problem-row${state.done?' sheet-done':''}${isNext?' sheet-next':''}`}>
     <td><input type="checkbox" checked={!!state.done} onChange={e=>change({done:e.target.checked})} aria-label={`Mark ${row.title} ${state.done?'incomplete':'complete'}`}/></td>
     <th scope="row">
       <div className="sheet-row-title">{p?<Link to={path}>{row.title}</Link>:row.source?<Link to={`/source/${row.source.id}`}>{row.title}</Link>:row.title}</div>
       {isNext?<small className="sheet-next-label">Up next</small>:!p?<small className="sheet-pending">Content pending</small>:null}
     </th>
     <td>{row.level?<span className={`sheet-level ${row.level.toLowerCase()}`}>{row.level}</span>:<span className="sheet-caption">Unrated</span>}</td>
     <ResourceCells problemId={p} title={row.title}/>
     <td>{p?<Link className="sheet-action" to={`/playground?problem=${p}`} aria-label={`Solve ${row.title} in Coding Arena`}>Solve ↗</Link>:<span className="sheet-unavailable" title="Practice contract not authored">—</span>}</td>
     <td><button type="button" className={`sheet-small${state.note?' sheet-has-note':''}`} ref={noteButtonRef} aria-expanded={noteOpen} aria-label={`${state.note?'Edit':'Add'} notes for ${row.title}`} onClick={noteOpen?closeEditor:openEditor}>{state.note?'Edit':'Add'}</button></td>
     <td><button type="button" className={`sheet-small ${state.bookmark?'saved':''}`} aria-pressed={!!state.bookmark} aria-label={`${state.bookmark?'Remove bookmark for':'Bookmark'} ${row.title}`} onClick={()=>change({bookmark:!state.bookmark})}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill={state.bookmark?'currentColor':'none'} stroke="currentColor" strokeWidth="1.7"><path d="M6 4h12v17l-6-4-6 4z"/></svg></button></td>
   </tr>
   {noteOpen&&<tr className="sheet-note-row"><td colSpan={8}><div className="sheet-note"><label htmlFor="sheet-note-input">Personal notes — {row.title}</label><textarea ref={editorRef} id="sheet-note-input" value={draft} maxLength={4000} rows={4} onChange={e=>setDraft(e.target.value)} placeholder="What did you learn? What should you revise?"/><div className="actions"><button className="btn primary" type="button" onClick={()=>{change({note:draft});closeEditor()}}>Save note</button><button className="btn secondary" type="button" onClick={closeEditor}>Cancel</button><span className="sheet-caption">{draft.length}/4000</span></div></div></td></tr>}
 </Fragment>
}
export function RoadmapProblem(){
 const {id}=useParams()
 const [params,setParams]=useSearchParams()
 const p=problems.find(x=>x.id===id)
 const ed=p?editorials[p.id]:undefined
 const tab=parseLessonTab(params.get('tab'))
 if(!p||!ed)return <section className="page"><h1>Lesson not found</h1><Link className="btn secondary" to="/roadmap">Back to roadmap</Link></section>
 return <LessonPage key={p.id} problem={p} editorial={ed} initialTab={tab} initialApproach={params.get('approach')} onTabChange={(next,approach)=>setParams(current=>{const updated=new URLSearchParams(current);if(next==='statement')updated.delete('tab');else updated.set('tab',next);if(approach!==undefined)updated.set('approach',approach);return updated})}/>
}
