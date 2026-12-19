import { useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { Link } from 'react-router'
import { useLearning } from '../learning-state'
import { useWorkspace } from '../account/Workspace'
import { cloudLabel } from '../cloud/store'
import { syncLabel } from '../account/progress'
import { modules } from '../curriculum'
import { useSessionState } from '../navigation/useSessionState'
import { isPage, isText, oneOf } from '../navigation/session'
import { RememberedRegion } from '../navigation/ScrollMemory'
import { ResumeLink } from '../navigation/ResumeLink'
import { useLearningActivity } from './useLearningActivity'
import { dayStats, dayDifference, shiftDay, validDay, revisionQueue, recentAttempts, topicStats, latestReview, reviewInterval, ratings, outcomeLabels } from './model'
import type { Activity, Rating } from './model'
import type { SheetRow } from '../roadmap/model'
import './learning.css'

const sections=['overview','revision','activity','saved'] as const
type Section=typeof sections[number]
const sectionLabels:Record<Section,string>={overview:'Overview',revision:'Revision queue',activity:'Activity log',saved:'Saved & completed'}
const ratingLabels:Record<Rating,string>={again:'Again',hard:'Hard',good:'Good',easy:'Easy'}
const ratingHelp:Record<Rating,string>={again:'Could not recall',hard:'Needed help',good:'Recalled the approach',easy:'Solved confidently'}
const dateLabel=(day:string)=>new Date(day+'T12:00:00Z').toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const shortDay=(day:string)=>new Date(day+'T12:00:00Z').toLocaleDateString(undefined,{day:'numeric',month:'short',timeZone:'UTC'})
const rowLink=(row:SheetRow)=>row.problemId?'/problem/'+row.problemId:row.source?'/source/'+row.source.id:'/roadmap'
const arenaLink=(id:string)=>'/playground?problem='+id
const levelText=(row:SheetRow)=>row.level??'Unrated'
const pct=(n:number,d:number)=>d?Math.round(100*n/d):0
const dayUnits=(n:number)=>n===1?'1 day':n+' days'

function Icon({name}:{name:'target'|'calendar'|'chart'|'bookmark'|'arrow'|'check'|'clock'|'code'}){
 const paths={target:'M12 2a10 10 0 1 0 .01 20A10 10 0 0 0 12 2m0 4a6 6 0 1 0 .01 12A6 6 0 0 0 12 6m0 4a2 2 0 1 0 .01 4A2 2 0 0 0 12 10',calendar:'M4 5h16v16H4z M4 10h16M8 3v4m8-4v4',chart:'M4 4v16h16M8 15l4-4 3 2 5-7',bookmark:'M6 4h12v17l-6-4-6 4z',arrow:'M4 12h15m-6-6 6 6-6 6',check:'m5 12 4 4 10-10',clock:'M12 2a10 10 0 1 0 .01 20A10 10 0 0 0 12 2m0 4v6l4 3',code:'m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18'}
 return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>
}
function Empty({title,children}:{title:string;children:ReactNode}){
 return <div className="learn-empty"><Icon name="calendar"/><strong>{title}</strong><p>{children}</p></div>
}
function Pager({count,page,setPage,size=10}:{count:number;page:number;setPage:(page:number)=>void;size?:number}){
 const max=Math.max(1,Math.ceil(count/size)),current=Math.min(page,max)
 return <div className="learn-pager"><span>{count?((current-1)*size+1)+'–'+Math.min(current*size,count)+' of '+count:'0 entries'}</span><div><button type="button" className="btn secondary" disabled={current===1} onClick={()=>setPage(current-1)}>Previous</button><button type="button" className="btn secondary" disabled={current===max} onClick={()=>setPage(current+1)}>Next</button></div></div>
}
function LabelledModule({value,onChange}:{value:string;onChange:(value:string)=>void}){
 return <select aria-label="Filter learning module" value={value} onChange={e=>onChange(e.target.value)}><option value="all">All modules</option>{modules.map(m=><option key={m.slug} value={m.slug}>{m.title}</option>)}</select>
}

function Heatmap({scope,activity,today}:{scope:string;activity:ReturnType<typeof dayStats>;today:string}){
 const [weeks,setWeeks]=useSessionState(scope+':weeks',26,(v):v is number=>typeof v==='number'&&[13,26,52].includes(v))
 const [selected,setSelected]=useSessionState(scope+':activity-day',today,validDay)
 const weekday=(new Date(today+'T00:00:00Z').getUTCDay()+6)%7
 const start=shiftDay(today,-(weeks-1)*7-weekday)
 const dates=Array.from({length:weeks*7},(_,i)=>shiftDay(start,i))
 const day=selected>=start&&selected<=today?selected:today,info=activity.map.get(day)
 const refs=useRef(new Map<string,HTMLButtonElement>())
 function key(e:KeyboardEvent<HTMLButtonElement>,d:string){
   const delta={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1}[e.key]
   if(delta===undefined&&e.key!=='Home'&&e.key!=='End')return
   e.preventDefault()
   const target=e.key==='Home'?start:e.key==='End'?today:shiftDay(d,delta??0)
   if(target>=start&&target<=today){setSelected(target);refs.current.get(target)?.focus()}
 }
 return <section className="panel learn-panel learn-activity">
   <header className="learn-section-heading"><div><h2>Learning activity</h2><p>{activity.activeDays} active {activity.activeDays===1?'day':'days'} in recorded history</p></div><select aria-label="Activity calendar range" value={weeks} onChange={e=>setWeeks(Number(e.target.value))}><option value={13}>13 weeks</option><option value={26}>26 weeks</option><option value={52}>52 weeks</option></select></header>
   <div className="learn-calendar-range"><span>{shortDay(start)} – {dateLabel(today)}</span><div className="learn-legend"><span>Less</span>{[0,1,2,3,4].map(n=><i key={n} className={'heat-'+n}/>)}<span>More</span></div></div>
   <RememberedRegion memoryKey={scope+':heat:'+weeks} className="learn-calendar-scroll">
    <div className="learn-calendar"><div className="learn-week labels"><span>Mon</span><span/><span>Wed</span><span/><span>Fri</span><span/><span>Sun</span></div><div className="learn-heat-grid" style={{gridTemplateColumns:'repeat('+weeks+', minmax(11px, 21px))'}}>
     {dates.map(d=>{
      const count=activity.map.get(d)?.actions??0, intensity=count===0?0:count===1?1:count<=3?2:count<=6?3:4
      return d>today?<span key={d} className="learn-heat-future"/>:<button key={d} ref={node=>{if(node)refs.current.set(d,node);else refs.current.delete(d)}} type="button" className={'learn-heat-cell heat-'+intensity+(d===day?' selected':'')} aria-pressed={d===day} aria-label={dateLabel(d)+', '+count+' recorded actions'} title={dateLabel(d)+' · '+count+' actions'} tabIndex={d===day?0:-1} onClick={()=>setSelected(d)} onKeyDown={e=>key(e,d)}/>
     })}
    </div></div>
   </RememberedRegion>
   <div className="learn-day-detail" aria-live="polite"><div><small>Selected day</small><strong>{dateLabel(day)}{day===today?' · Today':''}</strong></div><div><strong>{info?.lessons.size??0}</strong><small>Lessons practiced</small></div><div><strong>{info?.runs??0}</strong><small>Arena runs</small></div><div><strong>{info?.reviews??0}</strong><small>Reviews</small></div></div>
   <p className="learn-footnote">Each square counts recorded completion actions, Arena runs and reviews. Cancelled runs do not count. Use arrow keys to inspect a date.</p>
 </section>
}

type Queue=ReturnType<typeof revisionQueue>
function RevisionList({scope,queue,today,events,rate,ready}:{scope:string;queue:Queue;today:string;events:Activity[];rate:(id:string,rating:Rating)=>boolean;ready:boolean}){
 const [mode,setMode]=useSessionState(scope+':revision-mode','due',oneOf(['due','all','upcoming'] as const))
 const [search,setSearch]=useSessionState(scope+':revision-search','',isText)
 const [module,setModule]=useSessionState(scope+':revision-module','all',oneOf(['all',...modules.map(m=>m.slug)]))
 const [page,setPage]=useSessionState(scope+':revision-page',1,isPage)
 const [selected,setSelected]=useSessionState(scope+':revision-selected','',isText)
 const [message,setMessage]=useState('')
 const filtered=queue.filter(q=>(mode==='all'||mode==='due'&&q.due||mode==='upcoming'&&!q.due)&&(module==='all'||q.row.module===module)&&q.row.title.toLowerCase().includes(search.trim().toLowerCase()))
 const current=Math.min(page,Math.max(1,Math.ceil(filtered.length/10)))
 function submit(id:string,r:Rating){
  if(rate(id,r)){setSelected('');setMessage('Review recorded. The next date is available in Upcoming.')}
  else setMessage('This lesson already has a scheduled review. Your existing schedule is unchanged.')
 }
 return <section className="panel learn-panel learn-queue">
  <header className="learn-section-heading"><div><h2>Spaced repetition</h2><p>Revisit a lesson, then rate how well you recalled its approach.</p></div><span className="learn-count">{queue.filter(q=>q.due).length} due</span></header>
  <div className="learn-filter-bar"><div className="learn-segments" aria-label="Revision status">{(['due','all','upcoming'] as const).map(m=><button type="button" key={m} aria-pressed={mode===m} onClick={()=>{setMode(m);setPage(1)}}>{m==='due'?'Due now':m==='all'?'All lessons':'Upcoming'}</button>)}</div><input type="search" aria-label="Search revision queue" placeholder="Find lesson…" maxLength={200} value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/><LabelledModule value={module} onChange={m=>{setModule(m);setPage(1)}}/></div>
  {message&&<p role="status" className="learn-feedback">{message}</p>}
  {!filtered.length?<Empty title={mode==='due'&&!search&&module==='all'?'You’re caught up':'No matching lessons'}>{mode==='due'&&!search&&module==='all'?'Complete, bookmark or practice a lesson to start your revision queue. Scheduled lessons appear here when due.':'Try a different filter or search.'} <Link to="/roadmap" className="textlink">Explore roadmap →</Link></Empty>:<div className="learn-queue-list">
   {filtered.slice((current-1)*10,current*10).map(q=>{
    const previous=latestReview(events,q.id,today),open=selected===q.id&&q.due
    const overdue=previous?dayDifference(today,previous.due):0
    return <article key={q.id} className={'learn-queue-row'+(open?' is-open':'')}>
     <div className="learn-queue-line"><div className="learn-queue-title"><Link to={rowLink(q.row)}>{q.row.title}</Link><small>{modules.find(m=>m.slug===q.row.module)?.title} · {levelText(q.row)} · {q.reason}</small></div>
     <div className={'learn-due'+(q.due?' is-due':'')}><strong title={previous?dateLabel(previous.due):undefined}>{previous?(overdue>0?dayUnits(overdue)+' overdue':overdue===0?'Due today':shortDay(previous.due)):'Ready to review'}</strong><small>{previous?'Last: '+ratingLabels[previous.rating]:'First review'}</small></div>
     <div className="learn-row-actions"><Link className="btn secondary" to={arenaLink(q.id)} aria-label={'Practice '+q.row.title}>Practice <Icon name="code"/></Link>{q.due&&<button className="btn primary" type="button" aria-expanded={open} aria-label={'Rate recall for '+q.row.title} disabled={!ready} onClick={()=>setSelected(open?'':q.id)}>{open?'Close':'Rate recall'}</button>}</div></div>
     {open&&<div className="learn-rating"><div><strong>How well did you recall this solution?</strong><p>Choose after your review. The next review date is calculated from today.</p></div><div className="learn-rating-grid">{ratings.map(r=>{const days=reviewInterval(previous,r);return <button key={r} type="button" className={'learn-rate '+r} onClick={()=>submit(q.id,r)}><strong>{ratingLabels[r]}</strong><span>{ratingHelp[r]}</span><small>In {dayUnits(days)}</small></button>})}</div></div>}
    </article>
   })}
  </div>}
  <Pager count={filtered.length} page={current} setPage={setPage}/>
  <p className="learn-footnote">Intervals adapt to your own recall ratings, from 1 to 90 days. Completed and bookmarked lessons and recent practice enter the queue. Rating never changes the roadmap checklist.</p>
 </section>
}

function ActivityList({scope,events,today,rows}:{scope:string;events:Activity[];today:string;rows:SheetRow[]}){
 const [filter,setFilter]=useSessionState(scope+':log-filter','all',oneOf(['all','run','review','complete'] as const))
 const [page,setPage]=useSessionState(scope+':log-page',1,isPage)
 const known=new Map(rows.flatMap(r=>r.problemId?[[r.problemId,r] as const]:[]))
 const filtered=events.filter(e=>e.day<=today&&dayDifference(today,e.day)<365&&(filter==='all'||e.kind===filter))
 const current=Math.min(page,Math.max(1,Math.ceil(filtered.length/12)))
 return <section className="panel learn-panel"><header className="learn-section-heading"><div><h2>Activity log</h2><p>Recorded learning activity since the tracking update.</p></div><select aria-label="Filter learning activity" value={filter} onChange={e=>{setFilter(e.target.value);setPage(1)}}><option value="all">All actions</option><option value="run">Arena runs</option><option value="review">Reviews</option><option value="complete">Marked complete</option></select></header>
  {!filtered.length?<Empty title="No recorded activity yet">Your new completion actions, reviews and Arena runs will appear here.</Empty>:<div>{filtered.slice((current-1)*12,current*12).map(e=>{
    const row=e.problem?known.get(e.problem):undefined,label=e.kind==='run'?outcomeLabels[e.outcome]:e.kind==='review'?'Recall: '+ratingLabels[e.rating]:'Marked complete'
    return <div className="learn-log-row" key={e.kind+':'+e.day+':'+(e.kind==='run'?e.id:e.problem)}><span className="learn-log-icon"><Icon name={e.kind==='run'?'code':e.kind==='review'?'calendar':'check'}/></span><div>{row?<Link to={rowLink(row)}>{row.title}</Link>:<strong>{e.problem??'Free or imported workspace'}</strong>}<small>{label}{e.kind==='review'?' · next '+shortDay(e.due):''}</small></div><time dateTime={e.day}>{dateLabel(e.day)}</time></div>
  })}</div>}
  <Pager count={filtered.length} page={current} setPage={setPage} size={12}/>
 </section>
}
function TopicTable({scope,topics}:{scope:string;topics:ReturnType<typeof topicStats>}){
 const [sort,setSort]=useSessionState(scope+':topics-sort','curriculum',oneOf(['curriculum','coverage','attention'] as const))
 const ordered=[...topics].sort((a,b)=>sort==='coverage'?pct(b.done,b.total)-pct(a.done,a.total):sort==='attention'?(b.checked-b.passed)-(a.checked-a.passed)||b.checked-a.checked:0)
 return <section className="panel learn-panel"><header className="learn-section-heading"><div><h2>Topic progress</h2><p>Checklist coverage and recent practice outcomes</p></div><select aria-label="Sort topic progress" value={sort} onChange={e=>setSort(e.target.value)}><option value="curriculum">Curriculum order</option><option value="coverage">Highest completion</option><option value="attention">Needs practice</option></select></header>
  <RememberedRegion className="learn-table-scroll" memoryKey={scope+':topics-table'}><table className="learn-topic-table"><thead><tr><th scope="col">Module</th><th scope="col">Checklist</th><th scope="col">Recent practice</th><th scope="col">Practice signal</th></tr></thead><tbody>{ordered.map(t=><tr key={t.slug}><th scope="row"><Link to={'/learn/'+t.slug}>{t.title}</Link></th><td><div className="learn-coverage"><progress max={Math.max(1,t.total)} value={t.done} aria-label={t.title+' completion'}/><span>{t.done}/{t.total}</span></div></td><td>{t.attempted} {t.attempted===1?'lesson':'lessons'}</td><td>{!t.checked?<span className="learn-neutral">No evaluated runs</span>:<><span className={t.passed===t.checked?'learn-positive':t.passed<t.checked?'learn-attention':''}>{t.passed}/{t.checked} latest evaluated runs passed</span>{t.checked<3&&<small className="learn-neutral">Limited evidence</small>}</>}</td></tr>)}</tbody></table></RememberedRegion>
  <p className="learn-footnote">Uses the latest evaluated or attempted run per practiced lesson in the last 30 days. Unchecked runs do not count as passed. Public and custom outcomes are practice feedback; they do not measure mastery.</p>
 </section>
}
function SavedLists({scope,rows,state,mode,setMode}:{scope:string;rows:SheetRow[];state:ReturnType<typeof useLearning>['state'];mode:string;setMode:(mode:string)=>void}){
 const [query,setQuery]=useSessionState(scope+':saved-search','',isText)
 const [page,setPage]=useSessionState(scope+':saved-page',1,isPage)
 const filtered=rows.filter(r=>(mode==='bookmarks'?state[r.key]?.bookmark:mode==='notes'?state[r.key]?.note?.trim():state[r.key]?.done)&&r.title.toLowerCase().includes(query.trim().toLowerCase()))
 const current=Math.min(page,Math.max(1,Math.ceil(filtered.length/12)))
 return <section className="panel learn-panel"><header className="learn-section-heading"><div><h2>Your learning library</h2><p>Uses your existing synced checklist, notes and bookmarks.</p></div></header><div className="learn-filter-bar"><div className="learn-segments">{(['bookmarks','notes','completed'] as const).map(m=><button key={m} type="button" aria-pressed={mode===m} onClick={()=>{setMode(m);setPage(1)}}>{m==='bookmarks'?'Bookmarks':m==='notes'?'Notes':'Completed'}</button>)}</div><input aria-label="Search saved lessons" type="search" placeholder="Search lessons…" value={query} maxLength={200} onChange={e=>{setQuery(e.target.value);setPage(1)}}/></div>
  {!filtered.length?<Empty title="No matching lessons">Save a problem, write a note or mark it complete from the roadmap.</Empty>:filtered.slice((current-1)*12,current*12).map(r=><div key={r.key} className="learn-saved-row"><div><Link to={rowLink(r)}>{r.title}</Link><small>{modules.find(m=>m.slug===r.module)?.title}</small>{mode==='notes'&&<p>{state[r.key]?.note}</p>}</div>{r.problemId&&<Link className="btn secondary" to={arenaLink(r.problemId)}>Practice</Link>}</div>)}
  <Pager count={filtered.length} page={current} setPage={setPage} size={12}/>
 </section>
}

export function LearningDashboard(){
 const {scope,store,snapshot,ready}=useLearningActivity()
 if(!ready)return <div className="panel learn-panel" data-navigation-loading="true" role="status">Loading your learning workspace…</div>
 return <DashboardContent key={scope} scope={'learning:'+scope} snapshot={snapshot} ready={ready} rate={store.rate} setGoal={store.setGoal}/>
}
function DashboardContent({scope,snapshot,ready,rate,setGoal}:{scope:string;snapshot:ReturnType<typeof useLearningActivity>['snapshot'];ready:boolean;rate:(id:string,rating:Rating)=>boolean;setGoal:(n:number)=>void}){
 const {rows,sheet,state,total,loading,error,storageError,snapshot:progress}=useLearning()
 const {user,cloudSnapshot}=useWorkspace()
 const {events,today,goal}=snapshot
 const [tab,setTab]=useSessionState<Section>(scope+':section','overview',(v):v is Section=>typeof v==="string"&&sections.includes(v as Section))
 const [savedMode,setSavedMode]=useSessionState(scope+':saved-mode','bookmarks',oneOf(['bookmarks','notes','completed']))
 const known=useMemo(()=>new Set(rows.flatMap(r=>r.problemId?[r.problemId]:[])),[rows])
 const activity=useMemo(()=>dayStats(events,today,known),[events,today,known])
 const queue=useMemo(()=>revisionQueue(rows,state,events,today),[rows,state,events,today])
 const topics=useMemo(()=>topicStats(sheet,state,events,today),[sheet,state,events,today])
 const due=queue.filter(q=>q.due).length, doneToday=activity.map.get(today)?.lessons.size??0
 const runs=recentAttempts(events,today),sampleRuns=runs.filter(r=>r.outcome==='samples-passed').length
 const next=rows.find(r=>r.problemId&&!state[r.key]?.done)
 const bookmarks=rows.filter(r=>state[r.key]?.bookmark).length, notes=rows.filter(r=>state[r.key]?.note?.trim()).length
 return <div className="learn-dashboard" data-navigation-loading={!ready||loading?true:undefined}>
  <div className="learn-sync"><span><i className="learn-sync-dot"/>{syncLabel(progress)}</span><span>{user?<Link to="/account">Activity & revision · {cloudLabel(cloudSnapshot)}</Link>:'Activity & revision · this browser'}</span>{(!ready||loading)&&<span role="status">Loading learning data…</span>}</div>
  {(storageError||snapshot.storageError)&&<p role="alert" className="learn-warning">Browser storage is unavailable or contains unreadable data. Some activity may be missing or saved only in this tab. Keep it open until storage recovers.</p>}
  {error&&<p role="status" className="learn-warning">Source catalog unavailable. Checklist coverage uses the reviewed curriculum.</p>}
  <div className="learn-kpis">
   <article className="panel learn-kpi"><div><span>Checklist completed</span><Icon name="chart"/></div><strong>{total.done}<small> / {total.total}</small></strong><progress max={Math.max(1,total.total)} value={total.done} aria-label="Checklist completion"/><small>{total.done>0&&pct(total.done,total.total)===0?'<1':pct(total.done,total.total)}% · self-reported</small></article>
   <article className="panel learn-kpi"><div><span>Today's goal</span><Icon name="target"/></div><strong>{doneToday}<small> / {goal} lessons</small></strong><progress max={goal} value={Math.min(doneToday,goal)} aria-label="Daily learning goal"/><label className="learn-goal-label"><span>{doneToday>=goal?'Goal reached':'Daily target'}</span><select aria-label="Daily learning goal target" disabled={!ready} value={goal} onChange={e=>setGoal(Number(e.target.value))}>{Array.from({length:20},(_,i)=>i+1).map(n=><option key={n} value={n}>{n} {n===1?'lesson':'lessons'}</option>)}</select></label></article>
   <article className="panel learn-kpi"><div><span>Current streak</span><Icon name="calendar"/></div><strong>{activity.current}<small> {activity.current===1?'day':'days'}</small></strong><small>Best recorded · {dayUnits(activity.best)}</small><small className="learn-neutral">Active days, including today or yesterday</small></article>
   <article className="panel learn-kpi"><div><span>Reviews due</span><Icon name="clock"/></div><strong>{due}<small> {due===1?'lesson':'lessons'}</small></strong><button className="learn-text-action" type="button" onClick={()=>setTab('revision')}>Open revision queue <Icon name="arrow"/></button><small>{queue.length-due} scheduled</small></article>
  </div>
  <section className="panel learn-resume"><div><small>Continue learning</small><strong>{next?.title??'Explore the curriculum'}</strong><p>{next?'Next incomplete reviewed lesson':'Your checklist is complete.'}</p></div><Link className="btn primary" to={next?rowLink(next):'/roadmap'}>Open lesson <Icon name="arrow"/></Link><ResumeLink to="/playground" className="btn secondary">Resume Arena</ResumeLink></section>
  <nav className="learn-tabs" aria-label="Learning dashboard sections">{sections.map(s=><button type="button" key={s} aria-pressed={s===tab} onClick={()=>setTab(s)}>{sectionLabels[s]}{s==='revision'&&due>0&&<span>{due}</span>}</button>)}</nav>
  {tab==='overview'&&<>
   <div className="learn-overview-grid"><Heatmap scope={scope} activity={activity} today={today}/><section className="panel learn-panel learn-activity-summary"><header className="learn-section-heading"><div><h2>Practice insights</h2><p>Last 30 days</p></div><Icon name="code"/></header><div className="learn-mini-metric"><strong>{runs.length}</strong><span>Arena runs</span></div><div className="learn-mini-metric"><strong>{sampleRuns}</strong><span>Public sample suites passed</span></div><div className="learn-mini-metric"><strong>{new Set(runs.flatMap(r=>r.problem?[r.problem]:[])).size}</strong><span>Distinct lessons practiced in Arena</span></div><button type="button" className="learn-text-action" onClick={()=>setTab('activity')}>View activity log <Icon name="arrow"/></button></section></div>
   <div className="panel learn-library-strip"><button type="button" onClick={()=>{setSavedMode('bookmarks');setTab('saved')}}><Icon name="bookmark"/><span>{bookmarks} {bookmarks===1?'bookmark':'bookmarks'}</span><Icon name="arrow"/></button><button type="button" onClick={()=>{setSavedMode('notes');setTab('saved')}}><Icon name="check"/><span>{notes} {notes===1?'lesson':'lessons'} with notes</span><Icon name="arrow"/></button></div>
   <TopicTable scope={scope} topics={topics}/>
  </>}
  {tab==='revision'&&<RevisionList scope={scope} queue={queue} today={today} events={events} rate={rate} ready={ready}/>}
  {tab==='activity'&&<ActivityList scope={scope} events={events} today={today} rows={rows}/>}
  {tab==='saved'&&<SavedLists scope={scope} rows={rows} state={state} mode={savedMode} setMode={setSavedMode}/>}
  <p className="learn-footnote">Daily targets count distinct lessons with a recorded completion, non-cancelled Arena run or recall review. Earlier completion dates are unknown. Activity history is limited to 365 days and recent recorded events; current revision schedules are retained.</p>
 </div>
}
