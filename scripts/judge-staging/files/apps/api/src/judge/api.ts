import type {AccountEnv,Database} from '../account.ts'
import {receiptSource,archivedCapacityReady,receiptFactor} from './archive.ts'
import {admissionsPaused} from '../deployment.ts'
import {selectedRegistry,validSelection,limits as L,capacity} from './releases.ts'
import {registryKey,sameRegistry,privateVersion,validatePrivateRegistry} from './registry.ts'
type Read=(req:Request,max?:number)=>Promise<unknown>
type Json=(data:unknown,status?:number)=>Response
type Row={id:string;user_id:string;archive_key?:string|null;archived_at?:number|null;request_id:string;problem_id:string;suite_version:string;suite_digest:string;language:string;source:string;source_hash:string;status:string;created_at:number;updated_at:number;attempts:number;runner_id:string|null;lease_id:string|null;lease_until:number|null;finished_lease:string|null;passed_cases:number|null;total_cases:number;time_ms:number|null}
const verdicts=['accepted','wrong-answer','compile-error','runtime-error','time-limit','memory-limit','output-limit','judge-error']
const uuid=(x:unknown):x is string=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(x)
const runnerId=(x:unknown):x is string=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(x)
const exact=(x:unknown,keys:string[]):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))
const int=(x:unknown,min:number,max:number):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=min&&x<=max
const sha=async(s:string)=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))
const hash=async(s:string)=>Array.from(await sha(s),x=>x.toString(16).padStart(2,'0')).join('')
const enabled=(env:AccountEnv)=>env.JUDGE_ENABLED==='true'&&validSelection(env)&&capacity(env)!==null&&/^[A-Za-z0-9_-]{43,128}$/.test(env.JUDGE_RUNNER_TOKEN??'')
function safeUrl(url:string){const u=new URL(url);return u.protocol==='https:'||u.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(u.hostname)}
async function runnerAuth(req:Request,env:AccountEnv){
 const token=req.headers.get('Authorization')?.match(/^Bearer ([A-Za-z0-9_-]{43,128})$/)?.[1]
 if(!token||!enabled(env)||!safeUrl(req.url))return false
 const a=await sha(token),b=await sha(env.JUDGE_RUNNER_TOKEN!);let diff=0
 for(let i=0;i<a.length;i++)diff|=a[i]^b[i]
 return diff===0
}
function view(r:Row,detail=false){const isPrivate=privateVersion.test(r.suite_version);return {id:r.id,requestId:r.request_id,problemId:r.problem_id,suiteVersion:r.suite_version,language:r.language,status:r.status,verification:isPrivate?'private-preview':'pilot',createdAt:r.created_at,updatedAt:r.updated_at,passedCases:isPrivate&&r.status!=='accepted'?null:r.passed_cases,totalCases:r.total_cases,timeMs:isPrivate?null:r.time_ms,...detail?{source:r.source}:{}}}
const detail=async(r:Row,env:AccountEnv)=>view({...r,source:await receiptSource(env,r)},true)
const err=(json:Json,message:string,status:number)=>json({error:message},status)
async function body(req:Request,read:Read,max=65536){try{return await read(req,max)}catch{return null}}
async function sweep(db:Database,now:number,user?:string){
 const where=user===undefined?'':' AND user_id=?',args=user===undefined?[]:[user]
 if(user!==undefined&&!await db.prepare("SELECT id FROM judge_submissions WHERE user_id=? AND status IN ('queued','running') LIMIT 1").bind(user).first())return
 // Keep history reads account-scoped; the global sweeps use indexed active rows only.
 const update="UPDATE judge_submissions SET status='judge-error',updated_at=?,lease_id=NULL,lease_until=NULL,runner_id=NULL WHERE "
 await db.batch([
  db.prepare(update+"status='queued' AND created_at<=?"+where).bind(now,now-L.queueMs,...args),
  db.prepare(update+"status='running' AND lease_until<=? AND (attempts>=? OR created_at<=?)"+where).bind(now,now,L.maxAttempts,now-L.queueMs,...args),
  ...user===undefined?[db.prepare("UPDATE judge_submissions SET runner_id=NULL,lease_id=NULL,lease_until=NULL WHERE status='cancelled' AND lease_id IS NOT NULL AND lease_until<=?").bind(now)]:[]
 ])
}
async function ready(db:Database,now:number,key:string){return !!await db.prepare('SELECT runner_id FROM judge_runners WHERE release_set=? AND last_seen>? LIMIT 1').bind(key,now-L.heartbeatMs).first()}
const byId=(db:Database,id:string,user:string)=>db.prepare('SELECT * FROM judge_submissions WHERE id=? AND user_id=?').bind(id,user).first<Row>()
export async function judgeApi(req:Request,db:Database,user:string,env:AccountEnv,read:Read,json:Json):Promise<Response>{
 const u=new URL(req.url),path=u.pathname,method=req.method,now=Date.now(),on=enabled(env),quota=capacity(env)??L,config=path==='/api/judge/problems'||path==='/api/judge/submissions'&&method==='POST'?await selectedRegistry(db,env):null,releases=config?.releases??[],key=config?.key??''
 if(path==='/api/judge/problems'&&method==='GET'){const available=on&&!admissionsPaused(env)&&(env.JUDGE_ARCHIVE_CAPACITY!=='true'||await archivedCapacityReady(db,env));return json({enabled:available,ready:available&&releases.length>0&&await ready(db,now,key),verification:config?.verification??'unconfigured',problems:releases.map(({problemId,version,totalCases})=>({problemId,version,totalCases})),limits:{sourceBytes:L.sourceBytes,activePerUser:L.activePerUser,history:quota.history,perMinute:quota.perMinute,perDay:quota.perDay}})}
 if(path==='/api/judge/submissions'&&method==='POST'){
  const data=await body(req,read,200000)
  if(!exact(data,['requestId','problemId','language','source'])||!uuid(data.requestId)||typeof data.problemId!=='string'||data.language!=='cpp20'||typeof data.source!=='string'||!data.source.trim()||data.source.includes('\0')||new TextEncoder().encode(data.source).length>L.sourceBytes)return err(json,'Invalid submission payload.',400)
  const digest=await hash(data.source),find=()=>db.prepare('SELECT * FROM judge_submissions WHERE user_id=? AND request_id=?').bind(user,data.requestId as string).first<Row>()
  const replay=async(r:Row)=>r.problem_id===data.problemId&&r.language===data.language&&r.source_hash===digest?json({submission:await detail(r,env)},200):err(json,'Request ID already used for another submission.',409)
  const old=await find();if(old)return replay(old)
  if(admissionsPaused(env))return err(json,'New judge submissions are paused for maintenance.',503)
  if(config?.verification==='private-preview'&&!releases.length)return err(json,'No matching private release runner is registered.',503)
  if(!config)return err(json,'Judge release configuration is invalid.',503)
  const release=releases.find(r=>r.problemId===data.problemId)
  if(!release)return err(json,'This problem is not enrolled in the configured judge release.',422)
  if(!on)return err(json,'Judge is disabled.',503)
  const expanded=env.JUDGE_ARCHIVE_CAPACITY==='true'
  if(expanded&&!await archivedCapacityReady(db,env))return err(json,'Archive capacity configuration unavailable.',503)
  const extraLimits=expanded?' AND (SELECT count(*) FROM judge_submissions WHERE user_id=? AND archive_key IS NULL)<? AND (SELECT retained-archived FROM judge_capacity_totals CROSS JOIN judge_archive_totals WHERE judge_capacity_totals.singleton=1 AND judge_archive_totals.singleton=1)<?':''
  await sweep(db,now)
  const id=crypto.randomUUID()
  // All quotas and readiness are part of the same atomic INSERT; no read/check/write race.
  await db.prepare(`INSERT INTO judge_submissions(id,user_id,request_id,problem_id,suite_version,suite_digest,language,source,source_hash,status,created_at,updated_at,total_cases)
    SELECT ?,?,?,?,?,?,?,?,?,'queued',?,?,?
    WHERE EXISTS(SELECT 1 FROM judge_runners WHERE release_set=? AND last_seen>?)
    AND (SELECT count(*) FROM judge_submissions WHERE user_id=? AND status IN ('queued','running'))<?
    AND (SELECT count(*) FROM judge_submissions WHERE status IN ('queued','running'))<?
    AND (SELECT count(*) FROM judge_submissions WHERE user_id=? AND created_at>?)<?
    AND (SELECT count(*) FROM judge_submissions WHERE user_id=? AND created_at>?)<?
    AND (SELECT count(*) FROM judge_submissions WHERE user_id=?)<?
    AND (SELECT count(*) FROM judge_submissions WHERE created_at>?)<?
    AND (SELECT retained FROM judge_capacity_totals WHERE singleton=1)<?
    ${extraLimits}
    ON CONFLICT(user_id,request_id) DO NOTHING`).bind(id,user,data.requestId,release.problemId,release.version,release.digest,'cpp20',data.source,digest,now,now,release.totalCases,key,now-L.heartbeatMs,user,quota.activePerUser,quota.globalActive,user,now-60000,quota.perMinute,user,now-86400000,quota.perDay,user,quota.history*(expanded?receiptFactor:1),now-86400000,quota.globalPerDay,quota.globalHistory*(expanded?receiptFactor:1),...expanded?[user,quota.history,quota.globalHistory]:[]).run()
  const row=await find()
  if(row)return row.id===id?json({submission:await detail(row,env)},201):replay(row)
  if(!await ready(db,now,key))return err(json,'Judge runner is unavailable.',503)
  return err(json,'Submission quota reached (active, rate, or retained history limit). Try later or contact the operator.',429)
 }
 if(path==='/api/judge/submissions'&&method==='GET'){
  if(on)await sweep(db,now,user)
  const before=u.searchParams.get('before')
  let time=Number.MAX_SAFE_INTEGER,id='ffffffff-ffff-ffff-ffff-ffffffffffff'
  if(before!==null){const parts=before.split(':');time=Number(parts[0]);id=parts[1];if(parts.length!==2||!int(time,0,Number.MAX_SAFE_INTEGER)||!uuid(id))return err(json,'Invalid history cursor.',400)}
  const problem=u.searchParams.get('problemId')
  if(problem!==null&&!/^[a-z0-9][a-z0-9-]{0,127}$/.test(problem))return err(json,'Invalid problem filter.',400)
  const rows=(await (problem===null
   ?db.prepare('SELECT id,request_id,problem_id,suite_version,language,status,created_at,updated_at,passed_cases,total_cases,time_ms FROM judge_submissions WHERE user_id=? AND (created_at<? OR (created_at=? AND id<?)) ORDER BY created_at DESC,id DESC LIMIT 21').bind(user,time,time,id)
   :db.prepare('SELECT id,request_id,problem_id,suite_version,language,status,created_at,updated_at,passed_cases,total_cases,time_ms FROM judge_submissions WHERE user_id=? AND problem_id=? AND (created_at<? OR (created_at=? AND id<?)) ORDER BY created_at DESC,id DESC LIMIT 21').bind(user,problem,time,time,id)).all<Row>()).results
  const page=rows.slice(0,20),last=page.at(-1)
  return json({submissions:page.map(r=>view(r)),next:rows.length>20&&last?last.created_at+':'+last.id:null})
 }
 // Read-only reconciliation of a lost POST acknowledgement. Never creates a new submission.
 const requestMatch=path.match(/^\/api\/judge\/submissions\/request\/([^/]+)$/)
 if(requestMatch&&method==='GET'&&uuid(requestMatch[1])){
  if(on)await sweep(db,now,user)
  const row=await db.prepare('SELECT * FROM judge_submissions WHERE user_id=? AND request_id=?').bind(user,requestMatch[1]).first<Row>()
  return row?json({submission:await detail(row,env)}):err(json,'Submission receipt not found.',404)
 }
 const match=path.match(/^\/api\/judge\/submissions\/([^/]+)(\/cancel)?$/)
 if(!match||!uuid(match[1]))return err(json,'Route not found.',404)
 if(on)await sweep(db,now,user)
 if(match[2]&&method==='POST'){
  // Classroom cancellation is immediately visible, but an in-flight sandbox still
  // occupies its physical runner and learner slot until acknowledgement or expiry.
  const hold=env.JUDGE_CAPACITY_PROFILE==='classroom'?1:0
  await db.prepare("UPDATE judge_submissions SET status='cancelled',updated_at=?,lease_id=CASE WHEN ?=1 AND status='running' THEN lease_id ELSE NULL END,lease_until=CASE WHEN ?=1 AND status='running' THEN lease_until ELSE NULL END,runner_id=CASE WHEN ?=1 AND status='running' THEN runner_id ELSE NULL END WHERE id=? AND user_id=? AND status IN ('queued','running')").bind(now,hold,hold,hold,match[1],user).run()
  const row=await byId(db,match[1],user)
  return !row?err(json,'Submission not found.',404):row.status==='cancelled'?json({submission:await detail(row,env)}):err(json,'Submission is already terminal.',409)
 }
 if(!match[2]&&method==='GET'){const row=await byId(db,match[1],user);return row?json({submission:await detail(row,env)}):err(json,'Submission not found.',404)}
 return err(json,'Route not found.',404)
}
export async function runnerApi(req:Request,env:AccountEnv,read:Read,json:Json):Promise<Response>{
 if(!enabled(env)||!env.DB)return err(json,'Judge is disabled.',503)
 if(!await runnerAuth(req,env))return err(json,'Runner authentication required.',401)
 if(req.method!=='POST')return err(json,'Route not found.',404)
 const db=env.DB,now=Date.now(),quota=capacity(env)!,path=new URL(req.url).pathname,data=await body(req,read,24000)
 try{
  if(path==='/api/judge/runner/heartbeat'){
   if(!exact(data,['runnerId','suites'])||!runnerId(data.runnerId))return err(json,'Runner suite manifest mismatch.',409)
   const config=await selectedRegistry(db,env)
   if(!config)return err(json,'Judge release configuration is invalid.',503)
   const suites=config.verification==='private-preview'?validatePrivateRegistry(data.suites):config.releases
   if(!suites||!(config.verification==='private-preview'?await registryKey(suites)===config.key:sameRegistry(data.suites,suites)))return err(json,'Runner suite manifest mismatch.',409)
   // Commit only operator-pinned metadata, never test inputs or expected outputs.
   await db.batch([db.prepare('DELETE FROM judge_runners WHERE last_seen<=?').bind(now-L.heartbeatMs),
     db.prepare('INSERT INTO judge_release_catalog(release_set,registry_json,created_at) VALUES(?,?,?) ON CONFLICT(release_set) DO UPDATE SET registry_json=excluded.registry_json WHERE registry_json<>excluded.registry_json').bind(config.key,JSON.stringify(suites),now),
     db.prepare('INSERT INTO judge_runners(runner_id,last_seen,release_set) VALUES(?,?,?) ON CONFLICT(runner_id) DO UPDATE SET last_seen=excluded.last_seen,release_set=excluded.release_set').bind(data.runnerId,now,config.key)])
   return json({ok:true})
  }
  if(path==='/api/judge/runner/metrics'){
   if(!exact(data,[]))return err(json,'Invalid metrics payload.',400)
   const config=await selectedRegistry(db,env)
   if(!config)return err(json,'Judge release configuration is invalid.',503)
   const counts=await db.prepare("SELECT status,count(*) AS count FROM judge_submissions WHERE status IN ('queued','running') GROUP BY status").all<{status:string;count:number}>()
   const oldest=await db.prepare("SELECT min(created_at) AS oldest FROM judge_submissions WHERE status='queued'").first<{oldest:number|null}>()
   const runners=await db.prepare("SELECT count(*) AS count FROM judge_runners WHERE release_set=? AND last_seen>?").bind(config.key,now-L.heartbeatMs).first<{count:number}>()
   const recent=await db.prepare("SELECT status,count(*) AS count FROM judge_submissions WHERE created_at>? GROUP BY status").bind(now-86400000).all<{status:string;count:number}>()
   const held=await db.prepare("SELECT count(*) AS count FROM judge_submissions WHERE status='cancelled' AND lease_id IS NOT NULL AND lease_until>?").bind(now).first<{count:number}>()
   const retained=await db.prepare("SELECT retained FROM judge_capacity_totals WHERE singleton=1").first<{retained:number}>()
   if(!retained)return err(json,'Judge capacity migration required.',503)
   const queued=counts.results.find(x=>x.status==='queued')?.count??0,running=counts.results.find(x=>x.status==='running')?.count??0
   return json({profile:env.JUDGE_CAPACITY_PROFILE??'pilot',queued,running,heldCancelled:held?.count??0,oldestQueuedMs:oldest?.oldest==null?null:Math.max(0,now-oldest.oldest),readyRunners:runners?.count??0,retained:retained.retained,recent24h:recent.results,limits:{active:quota.globalActive,daily:quota.globalPerDay,history:quota.globalHistory*(await archivedCapacityReady(db,env)?receiptFactor:1)}})
  }
  if(path==='/api/judge/runner/claim'){
   if(!exact(data,['runnerId'])||!runnerId(data.runnerId))return err(json,'Invalid runner payload.',400)
   const config=await selectedRegistry(db,env)
   if(!config||!config.releases.length)return err(json,'Runner release registration required.',409)
   const {releases,key}=config
   if(!await db.prepare('SELECT runner_id FROM judge_runners WHERE runner_id=? AND release_set=? AND last_seen>?').bind(data.runnerId,key,now-L.heartbeatMs).first())return err(json,'Runner heartbeat required.',409)
   await sweep(db,now)
   const lease=crypto.randomUUID()
   // Each runner is single-slot. Expired leases may be reclaimed; only a current lease may finish.
   await db.prepare(`UPDATE judge_submissions SET status='running',runner_id=?,lease_id=?,lease_until=?,updated_at=?,attempts=attempts+1
     WHERE id=(SELECT id FROM judge_submissions WHERE (status='queued' OR (status='running' AND lease_until<=?)) AND attempts<? AND (?=0 OR NOT EXISTS(SELECT 1 FROM judge_submissions AS active
       WHERE active.user_id=judge_submissions.user_id AND active.status IN ('running','cancelled') AND active.lease_id IS NOT NULL AND active.lease_until>?))
       AND EXISTS(SELECT 1 FROM json_each(?) AS release
       WHERE json_extract(release.value,'$.problemId')=judge_submissions.problem_id
       AND json_extract(release.value,'$.version')=judge_submissions.suite_version
       AND json_extract(release.value,'$.digest')=judge_submissions.suite_digest
       AND json_extract(release.value,'$.totalCases')=judge_submissions.total_cases)
       ORDER BY created_at,id LIMIT 1)
     AND NOT EXISTS(SELECT 1 FROM judge_submissions WHERE runner_id=? AND status IN ('running','cancelled') AND lease_id IS NOT NULL AND lease_until>?)
     AND EXISTS(SELECT 1 FROM judge_runners WHERE runner_id=? AND release_set=? AND last_seen>?)`).bind(data.runnerId,lease,now+L.leaseMs,now,now,L.maxAttempts,env.JUDGE_CAPACITY_PROFILE==='classroom'?1:0,now,JSON.stringify(releases),data.runnerId,now,data.runnerId,key,now-L.heartbeatMs).run()
   const r=await db.prepare('SELECT * FROM judge_submissions WHERE lease_id=?').bind(lease).first<Row>()
   return json({job:r?{submissionId:r.id,leaseId:lease,leaseUntil:r.lease_until,problemId:r.problem_id,version:r.suite_version,digest:r.suite_digest,language:r.language,source:r.source,totalCases:r.total_cases}:null})
  }
  if(path==='/api/judge/runner/finish'){
   if(!exact(data,['runnerId','submissionId','leaseId','verdict','passedCases','totalCases','timeMs'])||!runnerId(data.runnerId)||!uuid(data.submissionId)||!uuid(data.leaseId)||typeof data.verdict!=='string'||!verdicts.includes(data.verdict)||!int(data.totalCases,1,1000)||!int(data.passedCases,0,data.totalCases)||!int(data.timeMs,0,120000)||(data.verdict==='accepted')!==(data.passedCases===data.totalCases)||(data.verdict==='compile-error'||data.verdict==='judge-error')&&data.passedCases!==0)return err(json,'Invalid verdict payload.',400)
   const row=await db.prepare('SELECT * FROM judge_submissions WHERE id=?').bind(data.submissionId).first<Row>()
   if(!row||row.total_cases!==data.totalCases)return err(json,'Unknown job or suite mismatch.',409)
   const same=(r:Row)=>r.runner_id===data.runnerId&&r.finished_lease===data.leaseId&&r.status===data.verdict&&r.passed_cases===data.passedCases&&r.time_ms===data.timeMs
   if(same(row))return json({ok:true})
   if(row.status==='cancelled'){
    // A late terminal receipt must never change a cancelled result. It may only
    // acknowledge physical completion of its own held lease.
    await db.prepare("UPDATE judge_submissions SET runner_id=NULL,lease_id=NULL,lease_until=NULL WHERE id=? AND status='cancelled' AND runner_id=? AND lease_id=?").bind(data.submissionId,data.runnerId,data.leaseId).run()
    return err(json,'Lease expired, cancelled, or already resolved.',409)
   }
   await db.prepare("UPDATE judge_submissions SET status=?,passed_cases=?,time_ms=?,updated_at=?,finished_lease=lease_id,lease_id=NULL,lease_until=NULL WHERE id=? AND status='running' AND runner_id=? AND lease_id=? AND lease_until>? AND total_cases=?").bind(data.verdict,data.passedCases,data.timeMs,now,data.submissionId,data.runnerId,data.leaseId,now,data.totalCases).run()
   const after=await db.prepare('SELECT * FROM judge_submissions WHERE id=?').bind(data.submissionId).first<Row>()
   if(after&&same(after))return json({ok:true})
   if(after?.status==='cancelled')await db.prepare("UPDATE judge_submissions SET runner_id=NULL,lease_id=NULL,lease_until=NULL WHERE id=? AND status='cancelled' AND runner_id=? AND lease_id=?").bind(data.submissionId,data.runnerId,data.leaseId).run()
   return err(json,'Lease expired, cancelled, or already resolved.',409)
  }
  return err(json,'Route not found.',404)
 }catch{return err(json,'Judge storage temporarily unavailable.',503)}
}
