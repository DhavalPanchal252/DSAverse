// Operator-only diagnostics and bounded repair. Never exports, deletes or compacts student data.
import type {AccountEnv,Database} from '../account.ts'
import {archiveSchema,archivedCapacityReady,receiptFactor} from './archive.ts'
import {capacity,limits as L,selectedRegistry,validSelection} from './releases.ts'
type Read=(req:Request,max?:number)=>Promise<unknown>
type Json=(data:unknown,status?:number)=>Response
const DAY=86400000
const secret=/^[A-Za-z0-9_-]{43,128}$/
const statuses=['queued','running','accepted','wrong-answer','compile-error','runtime-error','time-limit','memory-limit','output-limit','judge-error','cancelled']
const exact=(x:unknown,keys:string[]):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))
const int=(x:unknown,min:number,max:number):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=min&&x<=max
const safeOrigin=(url:string)=>{const u=new URL(url);return u.protocol==='https:'||u.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(u.hostname)}
async function sameSecret(a:string,b:string){
 const digest=async(s:string)=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))
 const [x,y]=await Promise.all([digest(a),digest(b)])
 let diff=0;for(let i=0;i<x.length;i++)diff|=x[i]^y[i]
 return diff===0
}
const count=async(db:Database,sql:string,...args:(number|string)[])=>{
 const row=await db.prepare(sql).bind(...args).first<{n:number}>()
 if(!row||!int(row.n,0,Number.MAX_SAFE_INTEGER))throw Error('Invalid count')
 return row.n
}
const countWhere=(db:Database,where:string,...args:(number|string)[])=>count(db,'SELECT count(*) AS n FROM judge_submissions WHERE '+where,...args)
// Same expiry rules as the existing judge sweep. Running jobs still eligible for a retry are not terminalized.
const oldQueued="status='queued' AND created_at<=? AND lease_id IS NULL AND lease_until IS NULL AND runner_id IS NULL"
const exhausted="status='running' AND lease_id IS NOT NULL AND runner_id IS NOT NULL AND lease_until<=? AND (attempts>=? OR created_at<=?)"
const retryable="status='running' AND lease_id IS NOT NULL AND runner_id IS NOT NULL AND lease_until<=? AND attempts<? AND created_at>?"
const heldExpired="status='cancelled' AND lease_id IS NOT NULL AND runner_id IS NOT NULL AND lease_until<=?"
const anomalyWhere="status IN ('queued','running','cancelled') AND ((status='running' AND (lease_id IS NULL OR lease_until IS NULL OR runner_id IS NULL)) OR (status='queued' AND (lease_id IS NOT NULL OR lease_until IS NOT NULL OR runner_id IS NOT NULL)) OR (status='cancelled' AND ((lease_id IS NULL AND lease_until IS NOT NULL) OR (lease_id IS NOT NULL AND (lease_until IS NULL OR runner_id IS NULL)))))"
const reviewWhere="status NOT IN ('queued','running') AND lease_id IS NULL AND lease_until IS NULL AND updated_at<=? AND created_at<=?"
async function expired(db:Database,now:number){
 const indexed=await retentionIndex(db)
 const [queuedExpired,runningExhausted,runningRetryable,cancelledExpired,leaseAnomalies]=await Promise.all([
  countWhere(db,oldQueued,now-L.queueMs),
  countWhere(db,exhausted,now,L.maxAttempts,now-L.queueMs),
  countWhere(db,retryable,now,L.maxAttempts,now-L.queueMs),
  countWhere(db,heldExpired,now),
  count(db,"SELECT count(*) AS n FROM judge_submissions"+(indexed?" INDEXED BY judge_lease_anomaly_review":"")+" WHERE "+anomalyWhere)
 ])
 return {queuedExpired,runningExhausted,runningRetryable,cancelledExpired,leaseAnomalies}
}
async function retentionIndex(db:Database){
 return await count(db,"SELECT count(*) AS n FROM sqlite_schema WHERE type='index' AND name IN ('judge_retention_review','judge_lease_anomaly_review')")===2
}
function changes(result:unknown){
 const r=result as {meta?:{changes?:unknown};changes?:unknown}|null
 const n=r?.meta?.changes??r?.changes
 return int(n,0,100)?n:null
}
async function repair(db:Database,now:number,limit:number){
 // Atomic D1 batch, bounded per category. Predicates are also part of the UPDATE itself.
 // No deletion, no attempt reset, no changes to timestamps of retryable jobs or held live leases.
 const terminal="UPDATE judge_submissions SET status='judge-error',updated_at=?,lease_id=NULL,lease_until=NULL,runner_id=NULL WHERE "
 const where=(condition:string,order:string)=>condition+" AND id IN (SELECT id FROM judge_submissions WHERE "+condition+" ORDER BY "+order+",id LIMIT ?)"
 const argsQ=[now-L.queueMs],argsR=[now,L.maxAttempts,now-L.queueMs],argsC=[now]
 const result=await db.batch([
  db.prepare(terminal+where(oldQueued,'created_at')).bind(now,...argsQ,...argsQ,limit),
  db.prepare(terminal+where(exhausted,'lease_until')).bind(now,...argsR,...argsR,limit),
  db.prepare("UPDATE judge_submissions SET runner_id=NULL,lease_id=NULL,lease_until=NULL WHERE "+where(heldExpired,'lease_until')).bind(...argsC,...argsC,limit)
 ])
 return {mode:'repair-expired-only',observedAt:now,limitPerCategory:limit,changed:{queued:changes(result[0]),running:changes(result[1]),cancelled:changes(result[2])},remaining:await expired(db,now)}
}
async function snapshot(db:Database,env:AccountEnv,now:number){
 const quota=capacity(env),selection=validSelection(env)?await selectedRegistry(db,env):null
 const expanded=await archivedCapacityReady(db,env)
 const archiveReady=env.JUDGE_ARCHIVE_CAPACITY!=='true'||expanded
 const judgeEnabled=archiveReady&&env.JUDGE_ENABLED==='true'&&!!quota&&!!selection&&secret.test(env.JUDGE_RUNNER_TOKEN??'')
 const rows=(await db.prepare("SELECT status,count(*) AS n FROM judge_submissions WHERE status IN ('queued','running') GROUP BY status").all<{status:string;n:number}>()).results
 const queued=rows.find(r=>r.status==='queued')?.n??0,running=rows.find(r=>r.status==='running')?.n??0
 const oldest=await db.prepare("SELECT min(created_at) AS oldest FROM judge_submissions WHERE status='queued'").first<{oldest:number|null}>()
 const fresh=selection?await count(db,'SELECT count(*) AS n FROM judge_runners WHERE release_set=? AND last_seen>?',selection.key,now-L.heartbeatMs):0
 const stale=await count(db,'SELECT count(*) AS n FROM judge_runners WHERE last_seen<=?',now-L.heartbeatMs)
 const held=await countWhere(db,"status='cancelled' AND lease_id IS NOT NULL AND lease_until>?",now)
 const retained=await db.prepare('SELECT retained FROM judge_capacity_totals WHERE singleton=1').first<{retained:number}>()
 if(!retained||!int(retained.retained,0,Number.MAX_SAFE_INTEGER))throw Error('Capacity migration required')
 const recent=(await db.prepare('SELECT status,count(*) AS count FROM judge_submissions WHERE created_at>? GROUP BY status').bind(now-DAY).all<{status:string;count:number}>()).results
 if(!recent.every(r=>statuses.includes(r.status)&&int(r.count,0,Number.MAX_SAFE_INTEGER)))throw Error('Invalid metrics')
 const daily=recent.reduce((sum,r)=>sum+r.count,0),expiry=await expired(db,now)
 const alerts:string[]=[]
 const oldestQueuedMs=oldest?.oldest==null?null:Math.max(0,now-oldest.oldest)
 if(!judgeEnabled)alerts.push('judge-disabled')
 if(!selection||!quota||!archiveReady)alerts.push('invalid-judge-configuration')
 if(judgeEnabled&&!selection?.releases.length)alerts.push('no-enrolled-release')
 if(judgeEnabled&&fresh===0)alerts.push('no-ready-runner')
 if(oldestQueuedMs!==null&&oldestQueuedMs>=120000)alerts.push('queue-delay')
 if(expiry.queuedExpired||expiry.runningExhausted||expiry.cancelledExpired)alerts.push('expired-repair-needed')
 if(expiry.runningRetryable)alerts.push('retryable-lease')
 if(expiry.leaseAnomalies)alerts.push('lease-anomaly')
 if(recent.some(r=>r.status==='judge-error'&&r.count>0))alerts.push('recent-judge-error')
 const limits=quota?{active:quota.globalActive,daily:quota.globalPerDay,history:quota.globalHistory*(expanded?receiptFactor:1),perUserHistory:quota.history*(expanded?receiptFactor:1)}:null
 const headroom=limits?Math.max(0,limits.history-retained.retained):null
 // Snapshot timestamps are observational; concurrent API writes can occur between reads.
 const remainingDays=headroom!==null&&daily>0?Math.floor(headroom/daily):null
 if(limits){
  if(queued+running>=limits.active*0.8)alerts.push('queue-pressure')
  if(daily>=limits.daily*0.8)alerts.push('daily-pressure')
  if(retained.retained>=limits.history*0.8)alerts.push('history-pressure')
  if(remainingDays!==null&&remainingDays<=7)alerts.push('history-runway')
  if(!headroom)alerts.push('history-limit')
 }
 let sourceCapacity:undefined|{hot:number;archived:number;hotLimit:number;hotHeadroom:number;estimatedHotDays:number|null}
 if(expanded&&quota){
  // Read both counters in one query; the normal retained field continues to count receipts.
  const c=await db.prepare('SELECT retained,archived FROM judge_capacity_totals CROSS JOIN judge_archive_totals WHERE judge_capacity_totals.singleton=1 AND judge_archive_totals.singleton=1').first<{retained:number;archived:number}>()
  if(!c||!int(c.retained,0,Number.MAX_SAFE_INTEGER)||!int(c.archived,0,c.retained))throw Error('Archive counters unavailable')
  const hot=c.retained-c.archived,hotHeadroom=Math.max(0,quota.globalHistory-hot),estimatedHotDays=daily>0?Math.floor(hotHeadroom/daily):null
  sourceCapacity={hot,archived:c.archived,hotLimit:quota.globalHistory,hotHeadroom,estimatedHotDays}
  if(hot>=quota.globalHistory*0.8)alerts.push('hot-pressure')
  if(estimatedHotDays!==null&&estimatedHotDays<=7)alerts.push('hot-runway')
  if(!hotHeadroom)alerts.push('hot-limit')
 }
 const migrated=await retentionIndex(db)
 if(!migrated)alerts.push('retention-index-missing')
 return {mode:'status',observedAt:now,judgeEnabled,profile:quota?(env.JUDGE_CAPACITY_PROFILE??'pilot'):null,enrolledProblems:selection?.releases.length??0,queued,running,heldCancelled:held,readyRunners:fresh,staleRunners:stale,oldestQueuedMs,retained:retained.retained,daily,recent24h:recent.map(({status,count})=>({status,count})),limits,historyHeadroom:headroom,estimatedFullDays:remainingDays,expiry,retentionIndex:migrated,repairEnabled:env.JUDGE_OPERATIONS_REPAIR==='true',alerts,...sourceCapacity?{sourceCapacity}:{}}
}
async function retention(db:Database,env:AccountEnv,now:number,days:number){
 // Explicit full-history review, not part of frequent status polling.
 const cutoff=now-days*DAY
 const eligible=await countWhere(db,reviewWhere+(await archiveSchema(db)?' AND archive_key IS NULL':''),cutoff,cutoff)
 const counts=await db.prepare('SELECT (SELECT count(*) FROM judge_submissions) AS measured,retained AS reported FROM judge_capacity_totals WHERE singleton=1').first<{measured:number;reported:number}>()
 if(!counts||!int(counts.measured,0,Number.MAX_SAFE_INTEGER)||!int(counts.reported,0,Number.MAX_SAFE_INTEGER))throw Error('Capacity migration required')
 const quota=capacity(env)
 const receiptLimit=quota?quota.history*(await archivedCapacityReady(db,env)?receiptFactor:1):0
 const perUser=quota?await db.prepare('SELECT coalesce(max(n),0) AS maxRetained,coalesce(sum(CASE WHEN n>=? THEN 1 ELSE 0 END),0) AS nearLimit,coalesce(sum(CASE WHEN n>=? THEN 1 ELSE 0 END),0) AS atLimit FROM (SELECT count(*) AS n FROM judge_submissions GROUP BY user_id)').bind(Math.ceil(receiptLimit*0.8),receiptLimit).first<{maxRetained:number;nearLimit:number;atLimit:number}>():null
 return {mode:'retention-review',observedAt:now,reviewDays:days,cutoff,eligible,measured:counts.measured,reported:counts.reported,perUser,retention:'preserve-all',deletionEnabled:false}
}
export async function operationsApi(req:Request,env:AccountEnv,read:Read,json:Json):Promise<Response>{
 const err=(message:string,status:number)=>json({error:message},status)
 const configured=env.JUDGE_OPERATIONS_TOKEN
 // Separate bearer credential; runner/student cookies cannot authorize even read access.
 if(!configured||!secret.test(configured)||configured===env.JUDGE_RUNNER_TOKEN)return err('Operations are not configured.',503)
 const supplied=req.headers.get('Authorization')?.match(/^Bearer ([A-Za-z0-9_-]{43,128})$/)?.[1]
 if(!supplied||!safeOrigin(req.url)||!await sameSecret(supplied,configured))return err('Operations authorization required.',401)
 const path=new URL(req.url)
 if(req.method!=='POST'||path.search)return err('Route not found.',404)
 if(!env.DB)return err('Operations storage unavailable.',503)
 const db=env.DB,now=Date.now()
 let data:unknown
 try{data=await read(req,1024)}catch{return err('Invalid operations payload.',400)}
 try{
  if(path.pathname==='/api/judge/ops/status'){
   if(!exact(data,[]))return err('Invalid operations payload.',400)
   return json(await snapshot(db,env,now))
  }
  if(path.pathname==='/api/judge/ops/retention'){
   if(!exact(data,['reviewDays'])||!int(data.reviewDays,7,365))return err('Invalid retention review window.',400)
   if(!await retentionIndex(db))return err('Apply the operations index migration before retention review.',503)
   return json(await retention(db,env,now,data.reviewDays))
  }
  if(path.pathname==='/api/judge/ops/repair'){
   if(!exact(data,['confirm','limit'])||data.confirm!=='repair-expired-only'||!int(data.limit,1,100))return err('Explicit bounded repair confirmation required.',400)
   if(env.JUDGE_OPERATIONS_REPAIR!=='true')return err('Operations repair is disabled.',403)
   return json(await repair(db,now,data.limit))
  }
  return err('Route not found.',404)
 }catch{return err('Operations storage temporarily unavailable.',503)}
}
