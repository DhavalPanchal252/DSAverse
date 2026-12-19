import type { RunRecord } from '../arena/arena-model.ts'
import type { SheetRow, SheetState, SheetModule } from '../roadmap/model.ts'

export const HISTORY_DAYS = 365
export const MAX_EVENTS = 8000
export const DEFAULT_GOAL = 3
export type Rating = 'again' | 'hard' | 'good' | 'easy'
export type Outcome = 'samples-passed' | 'checked-passed' | 'unchecked' | 'wrong' | 'compile-error' | 'runtime-error' | 'timeout' | 'failed' | 'cancelled'
type Base = { day: string; at: number }
export type Completion = Base & { kind: 'complete'; problem: string }
export type Attempt = Base & { kind: 'run'; problem: string | null; id: string; outcome: Outcome }
export type Review = Base & { kind: 'review'; problem: string; rating: Rating; interval: number; due: string }
export type Activity = Completion | Attempt | Review
export type RecordEntry = { key: string; event: Activity }

export const ratings: Rating[] = ['again','hard','good','easy']
export const outcomeLabels: Record<Outcome,string> = {
  'samples-passed':'Public samples passed','checked-passed':'Custom checks passed','unchecked':'Unchecked execution',
  'wrong':'Wrong output','compile-error':'Compilation error','runtime-error':'Runtime error','timeout':'Timed out',
  'failed':'Execution failed','cancelled':'Cancelled',
}
const positive = new Set<Outcome>(['samples-passed','checked-passed'])
const problemPattern = /^[a-zA-Z0-9_-]{1,128}$/
const datePattern = /^\d{4}-\d{2}-\d{2}$/
const pad = (n:number)=>String(n).padStart(2,'0')
// Capture the calendar date at the time of the action, in the learner's current local timezone.
export function localDay(date = new Date()) {
  return String(date.getFullYear()).padStart(4,'0')+'-'+pad(date.getMonth()+1)+'-'+pad(date.getDate())
}
export function validDay(value: unknown): value is string {
  if (typeof value !== 'string' || !datePattern.test(value)) return false
  const time = Date.parse(value+'T00:00:00Z')
  return Number.isFinite(time) && new Date(time).toISOString().slice(0,10)===value
}
export function shiftDay(day:string, delta:number) {
  const date = new Date(day+'T00:00:00Z')
  date.setUTCDate(date.getUTCDate()+delta)
  return date.toISOString().slice(0,10)
}
export function dayDifference(a:string,b:string) {
  return Math.round((Date.parse(a+'T00:00:00Z')-Date.parse(b+'T00:00:00Z'))/86400000)
}
export const validGoal = (v:unknown):v is number => typeof v==='number' && Number.isInteger(v) && v>=1 && v<=20
export function isActivity(v:unknown):v is Activity {
  if (!v || typeof v!=='object' || Array.isArray(v)) return false
  const e=v as Activity
  if (!validDay(e.day) || typeof e.at!=='number' || !Number.isSafeInteger(e.at) || e.at<0 || e.at>8640000000000000) return false
  const problem=typeof e.problem==='string' && problemPattern.test(e.problem)
  if(e.kind==='complete')return problem
  if(e.kind==='run')return (problem||e.problem===null)&&typeof e.id==='string'&&/^[\w-]{1,100}$/.test(e.id)&&typeof e.outcome==='string'&&Object.hasOwn(outcomeLabels,e.outcome)
  return e.kind==='review'&&problem&&ratings.includes(e.rating)&&Number.isInteger(e.interval)&&e.interval>=1&&e.interval<=90&&validDay(e.due)&&dayDifference(e.due,e.day)===e.interval
}
export const eventKey=(e:Activity)=>e.kind==='run'?'run:'+e.id:e.kind+':'+e.day+':'+e.problem
export function attemptOutcome(run:RunRecord):Outcome {
  if(run.status==='cancelled')return 'cancelled'
  if(run.status==='timed-out')return 'timeout'
  if(run.status==='compile-error')return 'compile-error'
  if(run.status!=='finished'||run.results.length===0||run.results.some(r=>r===null))return 'failed'
  if(run.results.some(r=>r?.verdict==='runtime-error'))return 'runtime-error'
  if(run.results.some(r=>r?.verdict==='wrong'))return 'wrong'
  if(run.results.some(r=>r?.verdict==='completed'))return 'unchecked'
  return run.kind==='samples'?'samples-passed':'checked-passed'
}
export function latestReview(events:Activity[],problem:string,today:string) {
  return events.filter((e):e is Review=>e.kind==='review'&&e.problem===problem&&e.day<=today)
    .sort((a,b)=>b.day.localeCompare(a.day)||b.at-a.at)[0]
}
export function reviewInterval(previous:Review|undefined,rating:Rating) {
  const n=previous?.interval??0
  if(rating==='again')return 1
  if(rating==='hard')return Math.max(2,Math.min(14,Math.round(n*1.2)))
  if(rating==='good')return Math.max(3,Math.min(60,Math.round(n*2)))
  return Math.max(7,Math.min(90,Math.round(n*3)))
}
export function makeReview(events:Activity[],problem:string,rating:Rating,date:Date):Review|null {
  const day=localDay(date),previous=latestReview(events,problem,day)
  // One scheduled review per local day. Reopening a solved problem does not advance the interval.
  if(previous&&previous.due>day)return null
  const interval=reviewInterval(previous,rating)
  return {kind:'review',problem,rating,day,at:date.getTime(),interval,due:shiftDay(day,interval)}
}
export function retainedEntries(entries:RecordEntry[], today:string) {
  const cut=shiftDay(today,-(HISTORY_DAYS-1))
  const sorted=[...entries].sort((a,b)=>b.event.day.localeCompare(a.event.day)||b.event.at-a.event.at||a.key.localeCompare(b.key))
  // Preserve the current revision schedule even if its activity event ages out.
  const latest=new Set<string>(),keep=new Set<string>()
  for(const {key,event} of sorted)if(event.kind==='review'&&event.day<=today&&!latest.has(event.problem)){latest.add(event.problem);keep.add(key)}
  let count=0
  for(const {key,event} of sorted)if(event.day>=cut&&event.day<=today&&count<MAX_EVENTS){keep.add(key);count++}
  let future=0;for(const {key,event} of sorted)if(event.day>today&&future++<MAX_EVENTS/10)keep.add(key)
  return sorted.filter(e=>keep.has(e.key))
}
export function dayStats(events:Activity[],today:string,known:ReadonlySet<string>) {
  const cut=shiftDay(today,-(HISTORY_DAYS-1))
  const map=new Map<string,{lessons:Set<string>;runs:number;reviews:number;completed:Set<string>;actions:number}>()
  for(const e of events){
    if(e.day<cut||e.day>today||e.kind==='run'&&e.outcome==='cancelled')continue
    const d=map.get(e.day)??{lessons:new Set<string>(),runs:0,reviews:0,completed:new Set<string>(),actions:0}
    if(e.problem&&known.has(e.problem))d.lessons.add(e.problem)
    if(e.kind==='run')d.runs++
    else if(e.kind==='review')d.reviews++
    else if(known.has(e.problem))d.completed.add(e.problem)
    d.actions++;map.set(e.day,d)
  }
  const days=[...map.keys()].sort()
  let best=0,chain=0,last=''
  for(const day of days){chain=last&&dayDifference(day,last)===1?chain+1:1;best=Math.max(best,chain);last=day}
  let current=0,cursor=map.has(today)?today:shiftDay(today,-1)
  while(map.has(cursor)){current++;cursor=shiftDay(cursor,-1)}
  return {map,best,current,activeDays:days.length}
}
export function recentAttempts(events:Activity[],today:string) {
  const start=shiftDay(today,-29)
  return events.filter((e):e is Attempt=>e.kind==='run'&&e.day>=start&&e.day<=today&&e.outcome!=='cancelled')
}
export function revisionQueue(rows:SheetRow[],state:SheetState,events:Activity[],today:string) {
  const reviews=new Map<string,Review>(), attempts=new Map<string,Attempt>()
  const recent=recentAttempts(events,today)
  for(const e of events)if(e.kind==='review'&&e.day<=today){
    const old=reviews.get(e.problem);if(!old||old.day<e.day||old.day===e.day&&old.at<e.at)reviews.set(e.problem,e)
  }
  for(const e of recent)if(e.problem){
    const old=attempts.get(e.problem);if(!old||old.at<e.at)attempts.set(e.problem,e)
  }
  return rows.flatMap(row=>{
    const id=row.problemId;if(!id)return []
    const review=reviews.get(id),attempt=attempts.get(id),saved=state[row.key]
    if(!review&&!saved?.done&&!saved?.bookmark&&!attempt)return []
    const due=!review||review.due<=today
    const reason=review?(due?'Review due':'Scheduled'):saved?.done?'Completed · first review':saved?.bookmark?'Bookmarked':attempt&&(positive.has(attempt.outcome)||attempt.outcome==='unchecked')?'Recent practice':'Needs practice'
    return [{id,row,review,attempt,due,reason}]
  }).sort((a,b)=>Number(b.due)-Number(a.due)||(a.review?.due??today).localeCompare(b.review?.due??today)||Number(!!b.attempt&&!positive.has(b.attempt.outcome))-Number(!!a.attempt&&!positive.has(a.attempt.outcome))||a.row.title.localeCompare(b.row.title))
}
export function topicStats(sheet:SheetModule[],state:SheetState,events:Activity[],today:string) {
  const attempts=recentAttempts(events,today)
  return sheet.map(m=>{
    const ids=new Set(m.rows.flatMap(r=>r.problemId?[r.problemId]:[]))
    const latest=new Map<string,Attempt>()
    for(const e of attempts)if(e.problem&&ids.has(e.problem)&&(!latest.has(e.problem)||latest.get(e.problem)!.at<e.at))latest.set(e.problem,e)
    const checked=[...latest.values()].filter(e=>e.outcome!=='unchecked')
    const passed=checked.filter(e=>positive.has(e.outcome)).length
    const done=m.rows.filter(r=>state[r.key]?.done).length
    return {slug:m.module.slug,title:m.module.title,total:m.rows.length,done,attempted:latest.size,checked:checked.length,passed}
  })
}
