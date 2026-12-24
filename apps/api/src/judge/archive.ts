// Private, opt-in source compaction. Receipts remain in D1; there is no delete operation.
import type {AccountEnv,Database} from '../account.ts'
import {capacity,limits as L} from './releases.ts'
export interface ArchiveBucket {
 put(key:string,value:ArrayBuffer|Uint8Array,options:{onlyIf:Headers;httpMetadata:{contentType:string}}):Promise<unknown|null>
 get(key:string):Promise<{size:number;arrayBuffer():Promise<ArrayBuffer>}|null>
}
type Read=(req:Request,max?:number)=>Promise<unknown>
type Json=(data:unknown,status?:number)=>Response
export type ArchiveRow={id:string;user_id:string;source:string;source_hash:string;archive_key?:string|null;archived_at?:number|null;status?:string;created_at?:number;updated_at?:number}
const encoder=new TextEncoder(),DAY=86400000,MAX=L.sourceBytes+1+12+16
const uuid=(s:unknown):s is string=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(s)
const objectKeyPattern=/^judge-source-v1\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const hexKey=/^[0-9a-f]{64}$/
const token=/^[A-Za-z0-9_-]{43,128}$/
const integer=(v:unknown,min:number,max:number):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=min&&v<=max
const exact=(value:unknown,keys:string[]):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===keys.length&&keys.every(k=>Object.hasOwn(value,k))
const hex=async(value:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(value))),b=>b.toString(16).padStart(2,'0')).join('')
const digest=async(value:string)=>new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(value)))
async function equalSecret(a:string,b:string){const [x,y]=await Promise.all([digest(a),digest(b)]);let diff=0;for(let i=0;i<x.length;i++)diff|=x[i]^y[i];return diff===0}
export const archiveConfigured=(env:AccountEnv)=>!!env.JUDGE_SOURCE_ARCHIVE&&hexKey.test(env.JUDGE_ARCHIVE_KEY??'')&&![env.JUDGE_ARCHIVE_TOKEN,env.JUDGE_OPERATIONS_TOKEN,env.JUDGE_RUNNER_TOKEN].includes(env.JUDGE_ARCHIVE_KEY)
export async function archiveSchema(db:Database){
 return !!await db.prepare("SELECT name FROM sqlite_schema WHERE type='table' AND name='judge_archive_totals'").first()
}
export function archiveCapacityConfigured(env:AccountEnv){
 return env.JUDGE_ARCHIVE_CAPACITY==='true'&&env.JUDGE_CAPACITY_PROFILE==='classroom'&&env.JUDGE_MODE==='private-preview'&&archiveConfigured(env)
}
// Separate receipt cap for the opt-in classroom source-capacity mode; daily and active caps unchanged.
export const receiptFactor=4
export async function archivedCapacityReady(db:Database,env:AccountEnv){
 return archiveCapacityConfigured(env)&&await archiveSchema(db)&&!!await db.prepare('SELECT archived FROM judge_capacity_totals CROSS JOIN judge_archive_totals WHERE judge_capacity_totals.singleton=1 AND judge_archive_totals.singleton=1 AND archived BETWEEN 0 AND retained').first()
}
async function key(env:AccountEnv){
 if(!archiveConfigured(env))throw Error('Source archive not configured')
 const raw=Uint8Array.from(env.JUDGE_ARCHIVE_KEY!.match(/../g)!,b=>Number.parseInt(b,16))
 return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])
}
const aad=(row:ArchiveRow,objectKey:string)=>encoder.encode(JSON.stringify(['dsaverse-source-v1',row.id,row.user_id,row.source_hash,objectKey]))
async function checkSource(row:ArchiveRow,source:string){
 if(!uuid(row.id)||!hexKey.test(row.source_hash)||!source.trim()||source.includes('\0')||encoder.encode(source).length>L.sourceBytes||await hex(source)!==row.source_hash)throw Error('Source integrity mismatch')
}
async function encodeSource(env:AccountEnv,row:ArchiveRow,objectKey:string){
 await checkSource(row,row.source)
 const nonce=crypto.getRandomValues(new Uint8Array(12))
 const encrypted=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce,additionalData:aad(row,objectKey),tagLength:128},await key(env),encoder.encode(row.source)))
 const envelope=new Uint8Array(13+encrypted.length);envelope[0]=1;envelope.set(nonce,1);envelope.set(encrypted,13)
 return envelope
}
async function decodeSource(env:AccountEnv,row:ArchiveRow,objectKey:string){
 if(!archiveConfigured(env)||!objectKeyPattern.test(objectKey))throw Error('Source archive unavailable')
 const object=await env.JUDGE_SOURCE_ARCHIVE!.get(objectKey)
 if(!object||!integer(object.size,30,MAX))throw Error('Source archive unavailable')
 const data=new Uint8Array(await object.arrayBuffer())
 if(data.length!==object.size||data[0]!==1)throw Error('Invalid archive envelope')
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(1,13),additionalData:aad(row,objectKey),tagLength:128},await key(env),data.subarray(13))
 // Preserve leading BOM, exact newline and whitespace bytes.
 const source=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(plain)
 await checkSource(row,source)
 return source
}
// Called only after the owning user's authenticated receipt lookup. Missing/corrupt objects fail closed.
export async function receiptSource(env:AccountEnv,row:ArchiveRow){
 if(row.archive_key==null)return row.source
 if(row.source!==''||!integer(row.archived_at,0,Number.MAX_SAFE_INTEGER))throw Error('Invalid archived receipt')
 return decodeSource(env,row,row.archive_key)
}
// Automation receives only opaque receipt identifiers and a digest of immutable receipt identity.
type BackedCandidate={id:string;proof:string}
type CandidateRow=ArchiveRow & {request_id:string}
const proof=(row:CandidateRow)=>hex(JSON.stringify(['dsaverse-backup-candidate-v1',row.id,row.user_id,row.request_id,row.source_hash,row.created_at]))
const candidateList=(x:unknown):x is BackedCandidate[]=>Array.isArray(x)&&x.length>=1&&x.length<=5&&x.every(v=>exact(v,['id','proof'])&&uuid(v.id)&&typeof v.proof==='string'&&hexKey.test(v.proof))&&new Set(x.map(v=>v.id)).size===x.length
const eligible="archive_key IS NULL AND status NOT IN ('queued','running') AND lease_id IS NULL AND lease_until IS NULL AND updated_at<=? AND created_at<=? AND length(source)>0"
const count=async(db:Database,sql:string,...args:(string|number)[])=>{
 const row=await db.prepare(sql).bind(...args).first<{n:number}>()
 if(!row||!integer(row.n,0,Number.MAX_SAFE_INTEGER))throw Error('Invalid archive count')
 return row.n
}
const changes=(r:unknown)=>{const x=r as {meta?:{changes?:number};changes?:number};const n=x?.meta?.changes??x?.changes;return n===1?1:n===0?0:null}
async function totals(db:Database,env:AccountEnv){
 const row=await db.prepare('SELECT retained,archived FROM judge_capacity_totals CROSS JOIN judge_archive_totals WHERE judge_capacity_totals.singleton=1 AND judge_archive_totals.singleton=1').first<{retained:number;archived:number}>()
 if(!row||!integer(row.retained,0,Number.MAX_SAFE_INTEGER)||!integer(row.archived,0,row.retained))throw Error('Invalid archive counters')
 const q=capacity(env),expanded=await archivedCapacityReady(db,env)
 return {receipts:row.retained,archived:row.archived,hot:row.retained-row.archived,capacityExpanded:expanded,hotLimit:q?.globalHistory??null,perUserHotLimit:q?.history??null,receiptLimit:q?q.globalHistory*(expanded?receiptFactor:1):null,perUserReceiptLimit:q?q.history*(expanded?receiptFactor:1):null}
}
async function plan(db:Database,env:AccountEnv,now:number,days:number){
 const cutoff=now-days*DAY
 const n=await count(db,'SELECT count(*) AS n FROM judge_submissions WHERE '+eligible,cutoff,cutoff)
 return {mode:'archive-plan',observedAt:now,reviewDays:days,eligible:n,...await totals(db,env),storageConfigured:archiveConfigured(env),reclaimEnabled:env.JUDGE_ARCHIVE_RECLAIM==='true',restoreEnabled:env.JUDGE_ARCHIVE_RESTORE==='true'}
}
async function previewCandidates(db:Database,now:number,days:number,limit:number){
 const cutoff=now-days*DAY
 const rows=(await db.prepare('SELECT id,user_id,request_id,source_hash,created_at FROM judge_submissions WHERE '+eligible+' ORDER BY updated_at,id LIMIT ?').bind(cutoff,cutoff,limit).all<CandidateRow>()).results
 return {mode:'archive-candidates',candidates:await Promise.all(rows.map(async row=>({id:row.id,proof:await proof(row)})))}
}
async function compact(db:Database,env:AccountEnv,now:number,days:number,limit:number,backed?:BackedCandidate[]){
 const cutoff=now-days*DAY
 const select='SELECT id,user_id,request_id,source,source_hash,status,created_at,updated_at FROM judge_submissions WHERE '+eligible
 const candidates=(await (backed?db.prepare(select+' AND id IN ('+backed.map(()=>'?').join(',')+') ORDER BY updated_at,id LIMIT ?').bind(cutoff,cutoff,...backed.map(c=>c.id),limit):db.prepare(select+' ORDER BY updated_at,id LIMIT ?').bind(cutoff,cutoff,limit)).all<CandidateRow>()).results
 let archived=0,skipped=backed?backed.length-candidates.length:0,failed=0,uncertain=0
 for(const row of candidates){
  // Never substitute another candidate if the backed receipt no longer matches.
  if(backed){const digest=await proof(row);if(!backed.some(c=>c.id===row.id&&c.proof===digest)){skipped++;continue}}
  // Random opaque object key, conditional create; do not remove or overwrite objects on ambiguous failures.
  const objectKey='judge-source-v1/'+crypto.randomUUID()
  try{
   const envelope=await encodeSource(env,row,objectKey)
   const result=await env.JUDGE_SOURCE_ARCHIVE!.put(objectKey,envelope,{onlyIf:new Headers({'If-None-Match':'*'}),httpMetadata:{contentType:'application/octet-stream'}})
   if(!result)throw Error('Archive object collision')
   if(await decodeSource(env,row,objectKey)!==row.source)throw Error('Archive readback mismatch')
  }catch{failed++;continue}
  let result:unknown
  try{
   // Atomic CAS. Source and original receipt fields are unchanged until verified readback succeeds.
   result=await db.prepare('UPDATE judge_submissions SET source=\'\',archive_key=?,archived_at=? WHERE id=? AND user_id=? AND request_id=? AND source_hash=? AND source=? AND status=? AND updated_at=? AND created_at=? AND '+eligible).bind(objectKey,now,row.id,row.user_id,row.request_id,row.source_hash,row.source,row.status!,row.updated_at!,row.created_at!,cutoff,cutoff).run()
  }catch{/* outcome may be unknown; reconcile the actual pointer without deleting anything */}
  try{
   // D1 and SQLite adapters can report trigger writes differently; verify the actual committed pointer.
   const after=await db.prepare('SELECT archive_key,archived_at,source FROM judge_submissions WHERE id=?').bind(row.id).first<{archive_key:string|null;archived_at:number|null;source:string}>()
   if(after?.archive_key===objectKey&&after.archived_at===now&&after.source==='')archived++
   else if(changes(result)===0)skipped++
   else uncertain++
  }catch{uncertain++}
 }
 return {mode:'archive-apply',observedAt:now,reviewDays:days,attempted:backed?.length??candidates.length,archived,skipped,failed,uncertain}
}
async function verify(db:Database,env:AccountEnv,after:string|null,limit:number){
 // The cursor is an opaque-in-use receipt UUID, never a learner identifier or source. Only the archive operator receives it.
 const rows=(await db.prepare('SELECT id,user_id,source,source_hash,archive_key,archived_at FROM judge_submissions WHERE archive_key IS NOT NULL AND id>? ORDER BY id LIMIT ?').bind(after??'',limit+1).all<ArchiveRow>()).results
 let verified=0,failed=0
 for(const row of rows.slice(0,limit))try{await receiptSource(env,row);verified++}catch{failed++}
 return {mode:'archive-verify',checked:verified+failed,verified,failed,next:rows.length>limit?rows[limit-1].id:null}
}
async function restore(db:Database,env:AccountEnv,id:string){
 const row=await db.prepare('SELECT id,user_id,source,source_hash,archive_key,archived_at FROM judge_submissions WHERE id=?').bind(id).first<ArchiveRow>()
 if(!row)return {mode:'archive-restore',result:'not-found'}
 if(row.archive_key==null)return {mode:'archive-restore',result:'already-hot'}
 const source=await receiptSource(env,row),q=capacity(env)
 if(!q)throw Error('Invalid capacity configuration')
 // Retain the encrypted object even after restoring; no object deletion.
 const result=await db.prepare("UPDATE judge_submissions SET source=?,archive_key=NULL,archived_at=NULL WHERE id=? AND archive_key=? AND source_hash=? AND source='' AND status NOT IN ('queued','running') AND lease_id IS NULL AND lease_until IS NULL AND (SELECT count(*) FROM judge_submissions WHERE user_id=? AND archive_key IS NULL)<? AND (SELECT retained-archived FROM judge_capacity_totals CROSS JOIN judge_archive_totals WHERE judge_capacity_totals.singleton=1 AND judge_archive_totals.singleton=1)<?").bind(source,id,row.archive_key,row.source_hash,row.user_id,q.history,q.globalHistory).run()
 const after=await db.prepare('SELECT source,source_hash,archive_key,archived_at FROM judge_submissions WHERE id=?').bind(id).first<{source:string;source_hash:string;archive_key:string|null;archived_at:number|null}>()
 return {mode:'archive-restore',result:after?.archive_key===null&&after.archived_at===null&&after.source===source&&after.source_hash===row.source_hash?'restored':changes(result)===0?'blocked-or-conflict':'uncertain'}
}
export async function archiveApi(req:Request,env:AccountEnv,read:Read,json:Json):Promise<Response>{
 const error=(message:string,status:number)=>json({error:message},status)
 const configured=env.JUDGE_ARCHIVE_TOKEN
 if(!configured||!token.test(configured)||configured===env.JUDGE_OPERATIONS_TOKEN||configured===env.JUDGE_RUNNER_TOKEN)return error('Archive operator is not configured.',503)
 const supplied=req.headers.get('Authorization')?.match(/^Bearer ([A-Za-z0-9_-]{43,128})$/)?.[1],url=new URL(req.url)
 if(!supplied||!(url.protocol==='https:'||url.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(url.hostname))||!await equalSecret(supplied,configured))return error('Archive operator authorization required.',401)
 if(req.method!=='POST'||url.search)return error('Route not found.',404)
 if(!env.DB)return error('Archive storage unavailable.',503)
 const db=env.DB,now=Date.now()
 let payload:unknown
 try{payload=await read(req,1024)}catch{return error('Invalid archive payload.',400)}
 try{
  if(!await archiveSchema(db))return error('Apply migration 0007 before archive operations.',503)
  if(url.pathname==='/api/judge/archive/plan'){
   if(!exact(payload,['reviewDays'])||!integer(payload.reviewDays,7,365))return error('Invalid archive age.',400)
   return json(await plan(db,env,now,payload.reviewDays))
  }
  if(url.pathname==='/api/judge/archive/apply'){
   if(!exact(payload,['reviewDays','limit','confirm'])||!integer(payload.reviewDays,7,365)||!integer(payload.limit,1,5)||payload.confirm!=='archive-verified-source-only')return error('Explicit bounded archive confirmation required.',400)
   if(env.JUDGE_ARCHIVE_RECLAIM!=='true')return error('Archive reclamation disabled.',403)
   if(!archiveConfigured(env))return error('Archive object storage not configured.',503)
   return json(await compact(db,env,now,payload.reviewDays,payload.limit))
  }
  if(url.pathname==='/api/judge/archive/candidates'||url.pathname==='/api/judge/archive/apply-backed'){
   if(env.JUDGE_ARCHIVE_AUTOMATION!=='true'||env.JUDGE_ARCHIVE_RECLAIM!=='true')return error('Scheduled archive disabled.',403)
   if(!archiveConfigured(env))return error('Archive object storage not configured.',503)
   if(url.pathname.endsWith('/candidates')){
    if(!exact(payload,['reviewDays','limit'])||!integer(payload.reviewDays,7,365)||!integer(payload.limit,1,5))return error('Invalid candidate request.',400)
    return json(await previewCandidates(db,now,payload.reviewDays,payload.limit))
   }
   if(!exact(payload,['reviewDays','candidates','confirm'])||!integer(payload.reviewDays,7,365)||!candidateList(payload.candidates)||payload.confirm!=='archive-backed-source-only')return error('Explicit backed candidates required.',400)
   return json(await compact(db,env,now,payload.reviewDays,payload.candidates.length,payload.candidates))
  }
  if(url.pathname==='/api/judge/archive/verify'){
   if(!exact(payload,['after','limit'])||!(payload.after===null||uuid(payload.after))||!integer(payload.limit,1,10))return error('Invalid verification payload.',400)
   if(!archiveConfigured(env))return error('Archive object storage not configured.',503)
   return json(await verify(db,env,payload.after,payload.limit))
  }
  if(url.pathname==='/api/judge/archive/restore'){
   if(!exact(payload,['id','confirm'])||!uuid(payload.id)||payload.confirm!=='restore-verified-source-only')return error('Explicit restore confirmation required.',400)
   if(env.JUDGE_ARCHIVE_RESTORE!=='true')return error('Archive restoration disabled.',403)
   if(!archiveConfigured(env))return error('Archive object storage not configured.',503)
   return json(await restore(db,env,payload.id))
  }
  return error('Route not found.',404)
 }catch{return error('Archive operation unavailable; source and receipt integrity must be checked before retrying.',503)}
}
