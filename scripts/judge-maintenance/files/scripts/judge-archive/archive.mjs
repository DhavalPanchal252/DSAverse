// Separate archive operator CLI. No source, key material, private tests or user identifiers are printed.
import {fileURLToPath} from 'node:url'
const uuid=s=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(s)
const token=/^[A-Za-z0-9_-]{43,128}$/
const int=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max
const decimal=s=>typeof s==='string'&&/^[0-9]{1,3}$/.test(s)?Number(s):NaN
const exact=(x,keys)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))
export function config(env){
 const url=new URL(env.DSAVERSE_JUDGE_URL??'')
 if(url.origin!==env.DSAVERSE_JUDGE_URL||url.username||url.password||!(url.protocol==='https:'||url.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(url.hostname)))throw Error('Invalid operator origin')
 const secret=env.JUDGE_ARCHIVE_TOKEN
 if(!token.test(secret??'')||[env.JUDGE_OPERATIONS_TOKEN,env.JUDGE_RUNNER_TOKEN,env.JUDGE_ARCHIVE_KEY].includes(secret))throw Error('Separate archive operator token required')
 return {origin:url.origin,token:secret}
}
export function argumentsFor(args){
 const [action,...rest]=args
 if(action==='plan'&&rest.length<=1){const reviewDays=rest.length?decimal(rest[0]):14;if(int(reviewDays,7,365))return {action,payload:{reviewDays}}}
 if(action==='apply'&&rest.length===3&&rest[2]==='--confirm-verified-source-only'){const reviewDays=decimal(rest[0]),limit=decimal(rest[1]);if(int(reviewDays,7,365)&&int(limit,1,5))return {action,payload:{reviewDays,limit,confirm:'archive-verified-source-only'}}}
 if(action==='verify'&&rest.length<=2){const limit=rest.length?decimal(rest[0]):10,after=rest.length===2?rest[1]:null;if(int(limit,1,10)&&(after===null||uuid(after)))return {action,payload:{after,limit}}}
 if(action==='restore'&&rest.length===2&&uuid(rest[0])&&rest[1]==='--confirm-verified-source-only')return {action,payload:{id:rest[0],confirm:'restore-verified-source-only'}}
 throw Error('Invalid archive command')
}
export function validateReport(action,r){
 let valid=false
 if(action==='plan'){
  const nums=['observedAt','reviewDays','eligible','receipts','archived','hot'],limits=['hotLimit','perUserHotLimit','receiptLimit','perUserReceiptLimit'],flags=['capacityExpanded','storageConfigured','reclaimEnabled','restoreEnabled']
  valid=exact(r,['mode',...nums,...limits,...flags])&&r.mode==='archive-plan'&&nums.every(k=>int(r[k]))&&int(r.reviewDays,7,365)&&r.receipts===r.hot+r.archived&&limits.every(k=>r[k]===null||int(r[k],1))&&flags.every(k=>typeof r[k]==='boolean')
 }else if(action==='candidates'){
  valid=exact(r,['mode','candidates'])&&r.mode==='archive-candidates'&&Array.isArray(r.candidates)&&r.candidates.length<=5&&r.candidates.every(c=>exact(c,['id','proof'])&&uuid(c.id)&&/^[0-9a-f]{64}$/.test(c.proof))&&new Set(r.candidates.map(c=>c.id)).size===r.candidates.length
 }else if(action==='apply'||action==='apply-backed'){
  const nums=['attempted','archived','skipped','failed','uncertain']
  valid=exact(r,['mode','observedAt','reviewDays',...nums])&&r.mode==='archive-apply'&&int(r.observedAt)&&int(r.reviewDays,7,365)&&nums.every(k=>int(r[k],0,5))&&r.attempted===r.archived+r.skipped+r.failed+r.uncertain
 }else if(action==='verify'){
  valid=exact(r,['mode','checked','verified','failed','next'])&&r.mode==='archive-verify'&&['checked','verified','failed'].every(k=>int(r[k],0,10))&&r.checked===r.verified+r.failed&&(r.next===null||uuid(r.next))
 }else if(action==='restore'){
  valid=exact(r,['mode','result'])&&r.mode==='archive-restore'&&['not-found','already-hot','restored','blocked-or-conflict','uncertain'].includes(r.result)
 }
 if(!valid)throw Error('Invalid archive response')
 return r
}
export async function fetchReport(cfg,action,payload,fetcher=fetch){
 const response=await fetcher(cfg.origin+'/api/judge/archive/'+action,{method:'POST',headers:{Authorization:'Bearer '+cfg.token,'Content-Type':'application/json'},body:JSON.stringify(payload),redirect:'error',signal:AbortSignal.timeout(45000)})
 if(!response.ok)throw Error('Archive API returned HTTP '+response.status)
 const reader=response.body?.getReader()
 if(!reader)throw Error('Empty archive response')
 let length=0;const chunks=[]
 try{while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>8192){await reader.cancel();throw Error('Oversized archive response')}chunks.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(length);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength}
 return validateReport(action,JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)))
}
async function main(){
 const {action,payload}=argumentsFor(process.argv.slice(2)),report=await fetchReport(config(process.env),action,payload)
 console.log(JSON.stringify(report,null,2))
 if(report.failed>0||report.uncertain>0||action==='restore'&&!['restored','already-hot'].includes(report.result))process.exitCode=2
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])main().catch(()=>{console.error('Archive command failed. Check origin, separate token, migration, storage, and explicit opt-in. Use plan [7-365 days] | apply <days> <1-5> --confirm-verified-source-only | verify [1-10] [cursor] | restore <receipt UUID> --confirm-verified-source-only. No response body printed.');process.exitCode=1})
