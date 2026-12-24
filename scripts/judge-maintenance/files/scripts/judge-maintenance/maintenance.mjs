// Explicit, bounded, single-host controller. No restore, delete, cloud provisioning or code execution.
import {fileURLToPath} from 'node:url'
import {join,resolve} from 'node:path'
import {config as opsConfig,fetchReport as opsFetch} from '../judge-operations/ops.mjs'
import {config as archiveConfig,fetchReport as archiveFetch} from '../judge-archive/archive.mjs'
import {DAY,sealKey,verifyBackup,openVerifiedBackup,integer} from './backup.mjs'
import {privateDir,readJson,atomicJson,locked,initialize,loadState} from './state.mjs'
const decimal=(v,fallback,min,max)=>{const n=v===undefined?fallback:/^[0-9]{1,4}$/.test(v)?Number(v):NaN;if(!integer(n,min,max))throw Error('invalid maintenance budget');return n}
function trustedOrigin(env){
 const raw=env.DSAVERSE_JUDGE_URL,u=new URL(raw??'')
 if(u.origin!==raw||u.username||u.password||!(u.protocol==='https:'||u.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(u.hostname)))throw Error('invalid origin')
 return raw
}
export function policy(env){
 return {enabled:env.JUDGE_MAINTENANCE_ENABLED==='true',archiveDaily:decimal(env.JUDGE_MAINTENANCE_ARCHIVE_DAILY,0,0,6000),repairDaily:decimal(env.JUDGE_MAINTENANCE_REPAIR_DAILY,0,0,300),batches:decimal(env.JUDGE_MAINTENANCE_BATCHES,1,1,12),reviewDays:decimal(env.JUDGE_MAINTENANCE_REVIEW_DAYS,14,7,365)}
}
const stopAlerts=new Set(['invalid-judge-configuration','no-enrolled-release','lease-anomaly','retention-index-missing'])
function checkedStatus(status,now){
 if(Math.abs(now-status.observedAt)>120000)throw Error('stale status')
 return status.judgeEnabled&&status.retentionIndex&&status.enrolledProblems>0&&status.expiry.leaseAnomalies===0&&status.limits!==null&&!status.alerts.some(x=>stopAlerts.has(x))
}
const summary=(p,s,extra={})=>({mode:'maintenance',enabled:p.enabled,archiveReserved:s.archiveReserved,repairReservedPerCategory:s.repairReserved,pending:s.pending!==null,hold:s.hold,...extra})
export async function cycle({env,dir,now=Date.now,ops=opsFetch,archive=archiveFetch,openBackup=openVerifiedBackup}){
 const p=policy(env),oc=opsConfig(env)
 return locked(dir,async()=>{
  let s=loadState(dir,oc.origin,now())
  const save=()=>atomicJson(dir,'state.json',s)
  if(s.pending||s.hold)return summary(p,s,{result:'held'})
  save()
  if(!p.enabled||p.archiveDaily===0&&p.repairDaily===0)return summary(p,s,{result:'disabled'})
  let status=await ops(oc,'status',{})
  if(!checkedStatus(status,now()))return summary(p,s,{result:'unhealthy',alerts:status.alerts})
  const archiveBudget=Math.max(0,p.archiveDaily-s.archiveReserved),repairBudget=Math.max(0,p.repairDaily-s.repairReserved)
  const expired=status.expiry.queuedExpired+status.expiry.runningExhausted+status.expiry.cancelledExpired
  const repairLimit=status.repairEnabled&&expired?Math.min(repairBudget,100):0
  const archiveAllowed=archiveBudget>0&&status.readyRunners>0&&!status.alerts.includes('queue-pressure')&&!status.alerts.includes('queue-delay')
  if(!archiveAllowed&&!repairLimit)return summary(p,s,{result:'idle-or-budget-exhausted',alerts:status.alerts})
  const ac=archiveAllowed?archiveConfig(env):null
  if(ac&&ac.origin!==oc.origin)throw Error('origin mismatch')
  const seal=readJson(join(dir,'backup-seal.json'))
  const backup=await openBackup({path:env.DSAVERSE_MAINTENANCE_BACKUP_DIR,seal,origin:oc.origin,key:sealKey(env),now:now()})
  let archived=0,repairChanged=0
  const reserve=(action,amount)=>{
   // Do not cross UTC day mid-cycle (next run resets clean daily counters).
   const t=now()
   if(t<s.lastAt||Math.floor(t/DAY)!==s.day||t-seal.backupAt>DAY)throw Error('clock/day or backup age changed')
   s.lastAt=t;s.pending={action,amount};s.hold='uncertain-mutation'
   if(action==='archive')s.archiveReserved+=amount
   else s.repairReserved+=amount
   save() // fsync before submitting the request, even if a network timeout follows.
  }
  const completed=()=>{s.pending=null;s.hold=null;save()}
  const hold=reason=>{s.hold=reason;save()}
  try{
   if(status.retained<seal.receipts){hold('backup-mismatch');return summary(p,s,{result:'held',archived,repairChanged})}
   if(repairLimit){
    reserve('repair',repairLimit)
    const r=await ops(oc,'repair',{limit:repairLimit,confirm:'repair-expired-only'})
    if(r.limitPerCategory!==repairLimit||Object.values(r.changed).some(v=>v===null)||r.remaining.leaseAnomalies!==0){hold('protocol-mismatch');return summary(p,s,{result:'held',archived,repairChanged})}
    repairChanged=Object.values(r.changed).reduce((a,b)=>a+b,0);completed()
   }
   if(ac){
    for(let i=0;i<p.batches&&s.archiveReserved<p.archiveDaily;i++){
     // Refresh readiness between batches; no archival under queue pressure.
     status=await ops(oc,'status',{})
     if(!checkedStatus(status,now())||status.readyRunners===0||status.alerts.includes('queue-pressure')||status.alerts.includes('queue-delay'))break
     // Do not proceed if receipt totals shrank from the verified independent backup.
     if(status.retained<seal.receipts){hold('backup-mismatch');return summary(p,s,{result:'held',archived,repairChanged})}
     const limit=Math.min(5,p.archiveDaily-s.archiveReserved)
     const plan=await archive(ac,'plan',{reviewDays:p.reviewDays})
     if(!plan.storageConfigured||!plan.reclaimEnabled||!plan.eligible||plan.reviewDays!==p.reviewDays||Math.abs(now()-plan.observedAt)>120000)break
     const result=await archive(ac,'candidates',{reviewDays:p.reviewDays,limit})
     const candidates=result.candidates
     if(candidates.length>limit){hold('protocol-mismatch');return summary(p,s,{result:'held',archived,repairChanged})}
     if(candidates.length===0)break
     if(!candidates.every(c=>backup.matches(c))){hold('backup-mismatch');return summary(p,s,{result:'held',archived,repairChanged})}
     reserve('archive',candidates.length)
     const r=await archive(ac,'apply-backed',{reviewDays:p.reviewDays,candidates,confirm:'archive-backed-source-only'})
     if(r.attempted!==candidates.length||r.reviewDays!==p.reviewDays){hold('protocol-mismatch');return summary(p,s,{result:'held',archived,repairChanged})}
     archived+=r.archived
     if(r.failed||r.uncertain){hold('verification-failed');return summary(p,s,{result:'held',archived,repairChanged})}
     completed()
     if(r.skipped)break // possible concurrent change; never substitute another receipt within this batch.
    }
   }
   return summary(p,s,{result:'completed',archived,repairChanged,alerts:status.alerts})
  }catch{
   // The persistent reservation is deliberately not cleared if a mutation might have reached the server.
   if(s.pending)return summary(p,s,{result:'held',archived,repairChanged})
   throw Error('maintenance check failed')
  }finally{backup.close()}
 })
}
export async function main(args,env=process.env){
 const p=policy(env),[command,...rest]=args
 if(command==='status'&&!rest.length){
  const report=await opsFetch(opsConfig(env),'status',{})
  console.log(JSON.stringify({mode:'maintenance-status',policy:p,judge:report},null,2));return
 }
 const origin=trustedOrigin(env),dir=privateDir(env.DSAVERSE_MAINTENANCE_STATE_DIR)
 if(command==='init'&&rest.join(' ')==='--confirm-single-host'){
  await locked(dir,()=>initialize(dir,origin));console.log('Maintenance state initialized; no remote mutation.');return
 }
 if(command==='verify-backup'&&rest.length===2&&rest[1]==='--confirm-independent-snapshot'){
  // RFC3339 UTC capture time; cannot turn a stale snapshot into a fresh one by re-verifying.
  const capture=rest[0]
  if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(capture))throw Error('UTC capture time required')
  const backupAt=Date.parse(capture)
  if(!Number.isFinite(backupAt)||new Date(backupAt).toISOString().replace('.000Z','Z')!==capture.replace('.000Z','Z'))throw Error('invalid UTC capture time')
  // Invalidate any prior grant before attempting a new one: a failed rehearsal cannot leave a valid-looking grant.
  await locked(dir,async()=>{
   atomicJson(dir,'backup-seal.json',{invalid:true})
   const verified=await verifyBackup({path:env.DSAVERSE_MAINTENANCE_BACKUP_DIR,origin,backupAt,archiveKey:env.JUDGE_ARCHIVE_KEY,key:sealKey(env)})
   atomicJson(dir,'backup-seal.json',verified)
   console.log(JSON.stringify({mode:'backup-verified',backupAt:verified.backupAt,receipts:verified.receipts,archived:verified.archived,hot:verified.hot,tableCount:verified.tableCount,snapshotBytes:verified.snapshotBytes,archiveBytes:verified.archiveBytes},null,2))
  });return
 }
 if(command==='inspect'&&!rest.length){
  const s=loadState(dir,origin,Date.now());console.log(JSON.stringify(summary(p,s,{result:'inspection'}),null,2));return
 }
 if(command==='acknowledge'&&rest.join(' ')==='--confirm-reviewed-do-not-refund'){
  await locked(dir,()=>{
   const t=Date.now(),s=loadState(dir,origin,t)
   if(!s.pending&&!s.hold)throw Error('no hold')
   s.pending=null;s.hold=null;s.lastAt=t;s.day=Math.floor(t/DAY)
   atomicJson(dir,'state.json',s)
   console.log('Hold acknowledged. Reservations preserved; verify current remote state before running again.')
  });return
 }
 if(command==='run'&&rest.join(' ')==='--confirm-scheduled-maintenance'){
  const report=await cycle({env,dir});console.log(JSON.stringify(report,null,2));if(report.result==='held'||report.result==='unhealthy')process.exitCode=2;return
 }
 throw Error('invalid maintenance command')
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1]))main(process.argv.slice(2)).catch(()=>{console.error('Maintenance stopped. Check private paths, trusted origin, credentials, backup verification, lock, policy and status. No source or credentials printed. See scripts/judge-maintenance/guide.md.');process.exitCode=1})
