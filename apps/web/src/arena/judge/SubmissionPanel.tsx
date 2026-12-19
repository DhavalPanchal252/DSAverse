import { Link } from 'react-router'
import { ArenaIcon } from '../ArenaPanels'
import { active,statusDetail,statusLabels,sourceError } from './model'
import type { Pending,Submission } from './model'
import type { createJudgeStore,JudgeState } from './store'
import {judgeIndicator} from './presentation'
import './submission.css'
type Store=ReturnType<typeof createJudgeStore>
const date=(n:number)=>new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(n)
const mode=(r:Submission)=>r.verification==='private-preview'?'Private preview':'Public pilot'
function Verdict({row}:{row:Submission}){
 const tone=row.status==='accepted'?'success':active(row.status)?'busy':row.status==='cancelled'||row.status==='judge-error'?'neutral':'error'
 return <span className={'arena-verdict is-'+tone}>{row.status==='accepted'&&<ArenaIcon name="check"/>}{active(row.status)&&<span className="judge-pulse"/>}{statusLabels[row.status]}</span>
}
function Recovery({p,disabled,busy,onRetry,onDiscard,onRestore}:{p:Pending;disabled:boolean;busy:boolean;onRetry:()=>void;onDiscard:()=>void;onRestore:(source:string)=>void}){
 return <article className="judge-recovery">
  <div className="judge-recovery-head"><strong>Submission awaiting confirmation</strong><span className="mono">{date(p.createdAt)}</span></div>
  <p>The exact code and request ID are saved here. Retry uses the same ID, so a lost response does not create a duplicate.</p>
  <div className="judge-controls">
   <button type="button" className="btn secondary" disabled={disabled} onClick={onRetry}>Retry same request</button>
   <button type="button" className="btn secondary" disabled={busy} onClick={()=>onRestore(p.payload.source)}>Restore snapshot</button>
   <button type="button" className="btn secondary judge-discard" disabled={disabled} onClick={onDiscard}>Discard recovery</button>
  </div>
  <details><summary>View saved source</summary><pre>{p.payload.source}</pre></details>
 </article>
}
export function SubmissionPanel({state,store,user,sessionReady,problem,draft,busy,onRestore}:{state:JudgeState;store:Store|null;user:string|null;sessionReady:boolean;problem:string;draft:string;busy:boolean;onRestore:(source:string)=>void}){
 const indicator=judgeIndicator(state,user,sessionReady,problem),enrollment=state.availability?.problems.find(r=>r.problemId===problem)
 const blocked=!store||!sessionReady||!!state.operation,detail=state.detail?.id===state.selectedId?state.detail:null
 const viewRow=state.rows.find(r=>r.id===state.selectedId)
 const selected=detail??viewRow
 return <div className="judge-panel">
  <div className="judge-panel-head">
   <div><div className="judge-title"><h2>Submissions</h2><span className={'judge-indicator is-'+indicator.tone}><i/>{indicator.label}</span></div>
    <p>{indicator.reason??(enrollment?(state.availability?.verification==='private-preview'?'Private preview':'Public pilot')+' · '+enrollment.totalCases+' test cases. Submitted code is a separate immutable snapshot.':'Server judge')}</p>
   </div>
   <button type="button" className="btn secondary judge-refresh" disabled={blocked} onClick={()=>void store?.refresh()}><ArenaIcon name="reset"/> Refresh</button>
  </div>
  {!user&&sessionReady&&<Link className="btn secondary judge-sign-in" to="/account">Sign in <ArenaIcon name="arrow"/></Link>}
  {user&&state.availability&&state.availability.ready&&state.availability.enabled&&enrollment&&<p className="judge-preview-note">Preview verdicts are server results, not official lesson completion. Local runs and roadmap progress are unchanged.</p>}
  {indicator.tone==='success'&&sourceError(draft,state.availability?.limits.sourceBytes)&&<p className="judge-muted">{sourceError(draft,state.availability?.limits.sourceBytes)}</p>}
  {state.error&&<div className="judge-alert" role="alert">{state.error}</div>}
  {state.message&&<div className="judge-notice" role="status">{state.message}</div>}
  {state.storageError&&<div className="judge-alert" role="alert">{state.storageError}</div>}
  {state.pending.map(p=><Recovery key={p.payload.requestId} p={p} disabled={blocked} busy={busy||!sessionReady} onRetry={()=>void store?.retry(p)} onRestore={onRestore}
   onDiscard={()=>{if(window.confirm('Remove the local recovery snapshot? A submission may already exist on the server and will remain in history.'))store?.discard(p)}}/>)}
  {user&&<>
   <div className="judge-history-heading"><h3>Submission history</h3><span>{sessionReady&&state.lastChecked&&state.historyState==='ready'?'Updated '+date(state.lastChecked):!sessionReady||state.historyState==='error'?'Last known results':'Account history'}</span></div>
   {state.historyState==='error'&&<p className="judge-muted">History could not be refreshed. Showing any last known results; reconnect to check the latest state.</p>}
   {state.historyState==='loading'&&!state.rows.length&&<p className="judge-muted" role="status">Loading submission history…</p>}
   {state.historyState==='ready'&&!state.rows.length&&<div className="judge-empty"><ArenaIcon name="history"/><strong>No submissions yet</strong><p>Submit your code when judging is available. Public runs remain under History.</p></div>}
   {!!state.rows.length&&<div className="judge-history-list" aria-label="Submitted attempts">
    {state.rows.map(row=><button type="button" className={'judge-history-row'+(state.selectedId===row.id?' is-selected':'')} key={row.id} aria-pressed={state.selectedId===row.id} onClick={()=>store?.select(row.id)}>
     <Verdict row={row}/><span className="judge-row-date">{date(row.createdAt)}</span><span className="judge-row-mode">{mode(row)}</span><ArenaIcon name="chevron"/>
    </button>)}
   </div>}
   {state.next&&<button type="button" className="btn secondary judge-load-more" disabled={blocked} onClick={()=>void store?.loadMore()}>{state.operation==='more'?'Loading…':'Load older submissions'}</button>}
   {selected&&<article className="judge-detail" aria-label="Selected submission">
    <header>
     <div><Verdict row={selected}/><p>{mode(selected)} · {date(selected.createdAt)}</p></div>
     {active(selected.status)&&<button type="button" className="btn secondary" disabled={blocked} onClick={()=>{if(window.confirm('Cancel this server submission? The current isolated run may take a moment to stop.'))void store?.cancel(selected.id)}}>Cancel submission</button>}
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
     <details className="judge-source"><summary>Submitted source</summary><pre>{detail.source}</pre></details>
    </>}
    <p className="judge-record-id mono">Submission {selected.id.slice(0,8)}</p>
   </article>}
  </>}
 </div>
}
