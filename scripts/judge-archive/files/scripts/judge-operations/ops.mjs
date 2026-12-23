// One-shot operator CLI and bounded read-only watch. No credentials, raw response or user identifiers are logged.
import {fileURLToPath} from 'node:url'
import {setTimeout as sleep} from 'node:timers/promises'
const secret=/^[A-Za-z0-9_-]{43,128}$/
const integer=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max
const nullableInt=v=>v===null||integer(v)
const exact=(x,keys)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))
const statuses=new Set(['queued','running','accepted','wrong-answer','compile-error','runtime-error','time-limit','memory-limit','output-limit','judge-error','cancelled'])
const alertCodes=new Set(['judge-disabled','invalid-judge-configuration','no-enrolled-release','no-ready-runner','queue-delay','expired-repair-needed','retryable-lease','lease-anomaly','recent-judge-error','queue-pressure','daily-pressure','history-pressure','history-runway','history-limit','retention-index-missing','hot-pressure','hot-runway','hot-limit'])
const critical=new Set(['invalid-judge-configuration','no-enrolled-release','no-ready-runner','lease-anomaly','history-limit','retention-index-missing','hot-limit'])
const expiryKeys=['queuedExpired','runningExhausted','runningRetryable','cancelledExpired','leaseAnomalies']
const validExpiry=v=>exact(v,expiryKeys)&&expiryKeys.every(k=>integer(v[k]))
const bool=v=>typeof v==='boolean'
export function config(env){
 const raw=env.DSAVERSE_JUDGE_URL
 const u=new URL(raw??'')
 if(u.origin!==raw||u.username||u.password||!(u.protocol==='https:'||u.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(u.hostname)))throw Error('Configure the trusted HTTPS judge origin (loopback HTTP only)')
 const token=env.JUDGE_OPERATIONS_TOKEN
 if(!secret.test(token??'')||token===env.JUDGE_RUNNER_TOKEN)throw Error('Configure a distinct protected operations token')
 return {origin:u.origin,token}
}
export function argumentsFor(args){
 const [action,...rest]=args
 const decimal=s=>typeof s==='string'&&/^[0-9]{1,4}$/.test(s)?Number(s):NaN
 if(action==='status'&&!rest.length)return {action:'status',payload:{}}
 if(action==='watch'&&rest.length<=1){const seconds=rest.length?decimal(rest[0]):300;if(integer(seconds,60,3600))return {action:'watch',payload:{},seconds}}
 if(action==='retention'&&rest.length<=1){const reviewDays=rest.length?decimal(rest[0]):14;if(integer(reviewDays,7,365))return {action:'retention',payload:{reviewDays}}}
 if(action==='repair'&&rest[0]==='--confirm-expired-only'&&rest.length<=2){const limit=rest.length===2?decimal(rest[1]):50;if(integer(limit,1,100))return {action:'repair',payload:{confirm:'repair-expired-only',limit}}}
 throw Error('Usage: node scripts/judge-operations/ops.mjs status | watch [60-3600 seconds] | retention [7-365 days] | repair --confirm-expired-only [1-100]')
}
export function validateReport(action,r){
 let valid=false
 if(action==='status'){
  const nums=['observedAt','enrolledProblems','queued','running','heldCancelled','readyRunners','staleRunners','retained','daily']
  const keys=['mode',...nums,'judgeEnabled','profile','oldestQueuedMs','recent24h','limits','historyHeadroom','estimatedFullDays','expiry','retentionIndex','repairEnabled','alerts']
  const hasSource=!!r&&Object.hasOwn(r,'sourceCapacity')
  const source=hasSource?r.sourceCapacity:null
  valid=exact(r,hasSource?[...keys,'sourceCapacity']:keys)&&(!hasSource||exact(source,['hot','archived','hotLimit','hotHeadroom','estimatedHotDays'])&&['hot','archived','hotHeadroom'].every(k=>integer(source[k]))&&integer(source.hotLimit,1)&&nullableInt(source.estimatedHotDays))&&r.mode==='status'&&nums.every(k=>integer(r[k]))&&bool(r.judgeEnabled)&&[null,'pilot','classroom'].includes(r.profile)&&nullableInt(r.oldestQueuedMs)&&Array.isArray(r.recent24h)&&r.recent24h.length<=statuses.size&&new Set(r.recent24h.map(x=>x?.status)).size===r.recent24h.length&&r.recent24h.every(x=>exact(x,['status','count'])&&statuses.has(x.status)&&integer(x.count))&&(r.limits===null||exact(r.limits,['active','daily','history','perUserHistory'])&&Object.values(r.limits).every(v=>integer(v,1)))&&nullableInt(r.historyHeadroom)&&nullableInt(r.estimatedFullDays)&&validExpiry(r.expiry)&&bool(r.retentionIndex)&&bool(r.repairEnabled)&&Array.isArray(r.alerts)&&r.alerts.length<=alertCodes.size&&new Set(r.alerts).size===r.alerts.length&&r.alerts.every(x=>alertCodes.has(x))
 }else if(action==='retention'){
  valid=exact(r,['mode','observedAt','reviewDays','cutoff','eligible','measured','reported','perUser','retention','deletionEnabled'])&&r.mode==='retention-review'&&integer(r.observedAt)&&integer(r.reviewDays,7,365)&&integer(r.cutoff)&&['eligible','measured','reported'].every(k=>integer(r[k]))&&(r.perUser===null||exact(r.perUser,['maxRetained','nearLimit','atLimit'])&&Object.values(r.perUser).every(v=>integer(v)))&&r.retention==='preserve-all'&&r.deletionEnabled===false
 }else if(action==='repair'){
  valid=exact(r,['mode','observedAt','limitPerCategory','changed','remaining'])&&r.mode==='repair-expired-only'&&integer(r.observedAt)&&integer(r.limitPerCategory,1,100)&&exact(r.changed,['queued','running','cancelled'])&&Object.values(r.changed).every(v=>v===null||integer(v,0,r.limitPerCategory))&&validExpiry(r.remaining)
 }
 if(!valid)throw Error('Invalid operations report; no response data printed')
 return r
}
export async function fetchReport(cfg,action,payload,fetcher=fetch){
 const response=await fetcher(cfg.origin+'/api/judge/ops/'+action,{method:'POST',headers:{Authorization:'Bearer '+cfg.token,'Content-Type':'application/json'},body:JSON.stringify(payload),redirect:'error',signal:AbortSignal.timeout(15000)})
 if(!response.ok)throw Error('Operations API returned HTTP '+response.status)
 // Cap even a misconfigured upstream response, without logging its content.
 const reader=response.body?.getReader()
 if(!reader)throw Error('Empty operations response')
 let length=0;const chunks=[]
 try{while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>16384){await reader.cancel();throw Error('Operations response too large')}chunks.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(length);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength}
 return validateReport(action,JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)))
}
async function main(){
 const options=argumentsFor(process.argv.slice(2)),cfg=config(process.env)
 if(options.action!=='watch'){
  const result=await fetchReport(cfg,options.action,options.payload)
  console.log(JSON.stringify(result,null,2))
  if(options.action==='status'&&result.alerts.some(a=>critical.has(a)))process.exitCode=2
  return
 }
 const abort=new AbortController()
 const stop=()=>abort.abort()
 process.once('SIGINT',stop);process.once('SIGTERM',stop)
 try{
  while(!abort.signal.aborted){
   try{const report=await fetchReport(cfg,'status',{});console.log(JSON.stringify(report))}
   catch{console.error(JSON.stringify({mode:'watch',observedAt:Date.now(),alert:'operations-unreachable'}))}
   if(!abort.signal.aborted)await sleep(options.seconds*1000,undefined,{signal:abort.signal}).catch(e=>{if(e.name!=='AbortError')throw e})
  }
 }finally{process.off('SIGINT',stop);process.off('SIGTERM',stop)}
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])main().catch(()=>{console.error('Operations command failed. Use status | watch [60-3600 seconds] | retention [7-365 days] | repair --confirm-expired-only [1-100]. Check trusted origin, credentials, readiness and migration. No response body printed.');process.exitCode=1})
