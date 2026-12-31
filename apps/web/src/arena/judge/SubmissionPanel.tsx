import { Link } from 'react-router'
import { ArenaIcon } from '../ArenaPanels'
import { active,statusDetail,statusLabels,sourceError } from './model'
import type { Pending,Submission } from './model'
import type { createJudgeStore,JudgeState } from './store'
import {judgeIndicator,verdictTone} from './presentation'
import {RememberedDetails} from '../../navigation/RememberedDetails'
import './submission.css'
type Store=ReturnType<typeof createJudgeStore>
const date=(n:number)=>new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(n)
const mode=(r:Submission)=>r.verification==='private-preview'?'Private preview':'Public pilot'
function Verdict({row}:{row:Submission}){
 const tone=verdictTone(row.status)
 return <span className={'arena-verdict is-'+tone}>{row.status==='accepted'&&<ArenaIcon name="check"/>}{active(row.status)&&<span className="judge-pulse"/>}{statusLabels[row.status]}</span>
}
function Recovery({p,storageId,disabled,busy,onRetry,onDiscard,onRestore,browserOnly=false}:{browserOnly?:boolean;p:Pending;storageId:string;disabled:boolean;busy:boolean;onRetry:()=>void;onDiscard:()=>void;onRestore:(source:string)=>void}){
 return <article className="judge-recovery">
  <div className="judge-recovery-head"><strong>Submission awaiting confirmation</strong><span className="mono">{date(p.createdAt)}</span></div>
  <p>The exact code and request ID are saved here. Retry uses the same ID, so a lost response does not create a duplicate.</p>
  <div className="judge-controls">
   <button type="button" className="btn secondary" disabled={disabled||browserOnly} title={browserOnly?'Private judging is disabled':undefined} onClick={onRetry}>Retry same request</button>
   <button type="button" className="btn secondary" disabled={busy} onClick={()=>onRestore(p.payload.source)}>Restore snapshot</button>
   <button type="button" className="btn secondary judge-discard" disabled={disabled} onClick={onDiscard}>Discard recovery</button>
  </div>
  <RememberedDetails memoryKey={`judge:${storageId}:recovery:${p.payload.requestId}`}><summary>View saved source</summary><pre tabIndex={0} aria-label="Saved submission source">{p.payload.source}</pre></RememberedDetails>
 </article>
}
export function SubmissionPanel({state,store,user,sessionReady,problem,storageId,draft,busy,onRestore,onLocalHistory,browserOnly=false}:{browserOnly?:boolean;state:JudgeState;store:Store|null;user:string|null;sessionReady:boolean;problem:string;storageId:string;draft:string;busy:boolean;onRestore:(source:string)=>void;onLocalHistory:()=>void}){
 const indicator=judgeIndicator(state,user,sessionReady,problem,browserOnly),enrollment=state.availability?.problems.find(r=>r.problemId===problem)
 const blocked=!store||!sessionReady||!!state.operation,detail=state.detail?.id===state.selectedId?state.detail:null
 const viewRow=state.rows.find(r=>r.id===state.selectedId)
 const selected=detail??viewRow
 return <div className="judge-panel">
  <div className="judge-panel-head">
   <div><div className="judge-title"><h2>Submissions</h2><span className={'judge-indicator is-'+indicator.tone}><i/>{indicator.label}</span></div>
    <p>{indicator.reason??(enrollment?(state.availability?.verification==='private-preview'?'Private preview':'Public pilot')+' · '+enrollment.totalCases+' test cases. Submitted code is a separate immutable snapshot.':'Server judge')}</p>
   </div>
   <button type="button" className="btn secondary judge-refresh" disabled={blocked||state.refreshing} aria-busy={state.refreshing} onClick={()=>void store?.refresh()}><ArenaIcon name="reset"/> Refresh</button>
  </div>
  {!user&&sessionReady&&!browserOnly&&<Link className="btn secondary judge-sign-in" to="/account">Sign in <ArenaIcon name="arrow"/></Link>}
  {user&&state.availability&&state.availability.ready&&state.availability.enabled&&enrollment&&<p className="judge-preview-note">Preview verdicts are server results, not official lesson completion. Local runs and roadmap progress are unchanged.</p>}
  {indicator.tone==='success'&&sourceError(draft,state.availability?.limits.sourceBytes)&&<p className="judge-muted">{sourceError(draft,state.availability?.limits.sourceBytes)}</p>}
  {state.error&&<div className="judge-alert" role="alert">{state.error}</div>}
  {state.message&&<div className="judge-notice" role="status">{state.message}</div>}
  {state.storageError&&<div className="judge-alert" role="alert">{state.storageError}</div>}
  {state.pending.map(p=><Recovery browserOnly={browserOnly} key={p.payload.requestId} p={p} storageId={storageId} disabled={blocked} busy={busy||!sessionReady} onRetry={()=>{if(!browserOnly)void store?.retry(p)}} onRestore={onRestore}
   onDiscard={()=>{if(window.confirm('Remove the local recovery snapshot? A submission may already exist on the server and will remain in history.'))store?.discard(p)}}/>)}
  {user&&<>
   <div className="judge-history-heading"><h3>Submission history</h3><span>{sessionReady&&state.lastChecked&&state.historyState==='ready'?'Updated '+date(state.lastChecked):!sessionReady||state.historyState==='error'?'Last known results':'Account history'}</span></div>
   {state.historyState==='error'&&<div className="judge-status-box" role="status"><strong>History unavailable</strong><p>{state.rows.length?'Showing last known results. Reconnect or refresh for the latest verdicts.':'No history could be loaded. Reconnect and refresh to try again.'}</p></div>}
   {state.historyState==='loading'&&!state.rows.length&&<div className="judge-status-box" role="status"><strong>Loading submission history…</strong><span className="judge-loading-line" aria-hidden="true"/></div>}
   {state.historyState==='ready'&&!state.rows.length&&<div className="judge-empty"><ArenaIcon name="history"/><strong>No submissions yet</strong><p>{indicator.tone==='success'?'Submit your current code to create your first server attempt.':'No server attempts have been recorded for this problem.'}</p><button type="button" className="btn secondary" onClick={onLocalHistory}>View local run history</button></div>}
   {!!state.rows.length&&<div className="judge-history-list" aria-label="Submitted attempts">
    {state.rows.map(row=><button type="button" className={'judge-history-row'+(state.selectedId===row.id?' is-selected':'')} key={row.id} aria-pressed={state.selectedId===row.id} onClick={()=>store?.select(row.id)}>
     <Verdict row={row}/><span className="judge-row-date">{date(row.createdAt)}</span><span className="judge-row-mode">{mode(row)}</span><ArenaIcon name="chevron"/>
    </button>)}
   </div>}
   {state.next&&<button type="button" className="btn secondary judge-load-more" disabled={blocked} onClick={()=>void store?.loadMore()}>{state.operation==='more'?'Loading…':'Load older submissions'}</button>}
   {selected&&<article className="judge-detail" aria-label="Selected submission">
    <header>
     <div><div role="status" aria-live="polite" aria-atomic="true"><Verdict row={selected}/></div><p>{mode(selected)} · {date(selected.createdAt)}</p></div>
     {active(selected.status)&&!browserOnly&&<button type="button" className="btn secondary" disabled={blocked} onClick={()=>{if(window.confirm('Cancel this server submission? The current isolated run may take a moment to stop.'))void store?.cancel(selected.id)}}>Cancel submission</button>}
    </header>
    <p>{statusDetail[selected.status]}</p>
    <div className="judge-detail-meta">
     <span><strong>Language</strong> C++20</span>
     <span><strong>Tests</strong> {selected.passedCases===null?selected.totalCases+' in release':selected.passedCases+'/'+selected.totalCases+' passed'}</span>
     {selected.timeMs!==null&&<span><strong>Wall time</strong> {selected.timeMs} ms</span>}
     <span><strong>Release</strong> <span className="mono judge-version">{selected.suiteVersion}</span></span>
    </div>
    {selected.verification==='private-preview'&&selected.status!=='accepted'&&<p className="judge-muted">Private case outputs and detailed failure counts are not exposed.</p>}
    {!detail&&state.detailState!=='error'&&<p className="judge-muted">Loading submitted source…</p>}
    {state.detailState==='error'&&<p className="judge-muted" role="status">The submitted source could not be refreshed. Use Refresh to recover it.</p>}
    {detail?.source!==undefined&&<>
     <div className="judge-source-actions"><span>{detail.source===draft?'Matches current draft':'Earlier code snapshot'}</span><button type="button" className="btn secondary" disabled={busy||detail.source===draft||!sessionReady} onClick={()=>onRestore(detail.source!)}>Restore code</button></div>
     <RememberedDetails key={detail.id} memoryKey={`judge:${storageId}:source:${detail.id}`} className="judge-source"><summary>Submitted source</summary><pre tabIndex={0} aria-label="Submitted C++ source">{detail.source}</pre></RememberedDetails>
    </>}
    <p className="judge-record-id mono">Submission {selected.id.slice(0,8)}</p>
   </article>}
  </>}
 </div>
}
