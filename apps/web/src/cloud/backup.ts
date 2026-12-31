import { isAccountId } from '../account/user-id.ts'
import { arenaId,isObject,normalValue,validKey } from './protocol.ts'
import { arenaScopeId,deviceEntries,deviceKey,toRaw,announceApplied,announceDirty } from './keys.ts'
import type { DeviceStorage } from './keys.ts'
import { boundedHistory,isHistoryRecord,storageKey } from '../arena/arena-model.ts'
import type { RunRecord } from '../arena/arena-model.ts'
export const BACKUP_LIMIT=50_000_000
type History={id:string;runs:RunRecord[]}
export type Backup={format:'dsaverse-workspace';version:1;scope:string;created:string;records:{key:string;value:unknown}[];checklist:Record<string,{done?:boolean;bookmark?:boolean;note?:string}>;history?:History[]}
export function deviceHistories(storage:DeviceStorage,scope:string){
 const histories:History[]=[],prefix='dsaverse-arena-v2:'+(scope==='guest'?'':scope+'|')
 let invalid=0
 for(let i=0;i<storage.length;i++){
  const key=storage.key(i);if(!key?.startsWith(prefix)||!key.endsWith(':history'))continue
  const id=key.slice(prefix.length,-8);if(!arenaId(id))continue
  try{
   const rows:unknown=JSON.parse(storage.getItem(key)??'null')
   if(!Array.isArray(rows)||!rows.every(isHistoryRecord)||boundedHistory(rows).length!==rows.length){invalid++;continue}
   if(rows.length)histories.push({id,runs:rows})
  }catch{invalid++}
 }
 return {histories,invalid}
}
export function importHistoryMissing(storage:DeviceStorage,scope:string,history:History[]){
 let added=0,skipped=0,failed=0
 for(const h of history){
  try{
   if(!arenaId(h.id)||!Array.isArray(h.runs)||!h.runs.every(isHistoryRecord)||boundedHistory(h.runs).length!==h.runs.length){failed++;continue}
   const key=storageKey(arenaScopeId(scope,h.id),'history')
   if(storage.getItem(key)!==null){skipped++;continue}
   storage.setItem(key,JSON.stringify(h.runs));added++
  }catch{failed++}
 }
 return {added,skipped,failed}
}
export function createBackup(storage:DeviceStorage,scope:string,checklist:Backup['checklist']):Backup{
 const {entries,invalid}=deviceEntries(storage,scope),h=deviceHistories(storage,scope)
 if(invalid||h.invalid)throw Error('Some device records are unreadable or too large. They remain untouched; resolve them before exporting.')
 return {format:'dsaverse-workspace',version:1,scope,created:new Date().toISOString(),records:[...entries].map(([key,value])=>({key,value})),checklist,history:h.histories}
}
export function parseBackup(raw:string,scope:string,known:ReadonlySet<string>):Backup{
 if(new TextEncoder().encode(raw).length>BACKUP_LIMIT)throw Error('Backup exceeds 50 MB.')
 const b:unknown=JSON.parse(raw)
 if(!isObject(b)||b.format!=='dsaverse-workspace'||b.version!==1||b.scope!==scope||typeof b.created!=='string'||!Array.isArray(b.records)||b.records.length>25000||!isObject(b.checklist))throw Error('This is not a compatible backup for the current account.')
 const seen=new Set<string>(),records:Backup['records']=[]
 for(const record of b.records){
  if(!isObject(record)||!validKey(record.key)||seen.has(record.key))throw Error('Invalid or duplicate backup record.')
  const value=normalValue(record.key,record.value);if(value===undefined)throw Error('Invalid backup value.')
  seen.add(record.key);records.push({key:record.key,value})
 }
 const checklist:Backup['checklist']={}
 for(const [key,row] of Object.entries(b.checklist)){
  if(!(known.has(key)||/^(source:|problem:).{1,900}$/.test(key))||!isObject(row)||Object.entries(row).some(([k,v])=>k==='note'?typeof v!=='string'||v.length>4000:!['done','bookmark'].includes(k)||typeof v!=='boolean'))throw Error('Invalid checklist backup.')
  checklist[key]=row
 }
 const history:History[]=[],historyIds=new Set<string>()
 if(b.history!==undefined){
  if(!Array.isArray(b.history)||b.history.length>2400)throw Error('Invalid local history backup.')
  for(const h of b.history){
   if(!isObject(h)||typeof h.id!=='string'||!arenaId(h.id)||historyIds.has(h.id)||!Array.isArray(h.runs)||!h.runs.every(isHistoryRecord)||boundedHistory(h.runs).length!==h.runs.length)throw Error('Invalid local run history.')
   historyIds.add(h.id);history.push({id:h.id,runs:h.runs})
  }
 }
 return {format:'dsaverse-workspace',version:1,scope,created:b.created,records,checklist,history}
}
/** Restore and guest import never replace a device record. Cloud CAS separately protects remote edits. */
export function importMissing(storage:DeviceStorage,scope:string,records:Backup['records'],notify=(key:string)=>announceApplied(key)){
 let added=0,skipped=0,failed=0
 for(const record of records){
  try{
   const value=normalValue(record.key,record.value)
   if(value===undefined){failed++;continue}
   const key=deviceKey(scope,record.key)
   if(storage.getItem(key)!==null){skipped++;continue}
   storage.setItem(key,toRaw(record.key,value));notify(key);added++
  }catch{failed++}
 }
 return {added,skipped,failed}
}
export function importGuestWorkspace(storage:DeviceStorage,scope:string){
 if(!isAccountId(scope))throw Error('Sign in to import.')
 const {entries,invalid}=deviceEntries(storage,'guest'),history=deviceHistories(storage,'guest')
 const r=importMissing(storage,scope,[...entries].map(([key,value])=>({key,value})))
 const h=importHistoryMissing(storage,scope,history.histories)
 announceDirty()
 return {added:r.added+h.added,skipped:r.skipped+h.skipped,failed:r.failed+h.failed+invalid+history.invalid}
}
export function downloadJson(name:string,data:unknown){
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 const link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
