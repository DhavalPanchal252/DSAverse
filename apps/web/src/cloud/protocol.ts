/** Wire contract shared by the browser and the authenticated API. No credentials or compiler results. */
import { eventKey, isActivity, validGoal } from '../learning/model.ts'
import type { Activity } from '../learning/model.ts'
export const MAX_VALUE_BYTES=950_000
export const MAX_BATCH_BYTES=1_500_000
export const PAGE_SIZE=200
export type Change={key:string;value:unknown;base:number}
export type Item={key:string;revision:number;value:unknown}
export type Summary={key:string;revision:number;value?:unknown}
export const isObject=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
const id=/^[\w-]{1,128}$/
export const arenaId=(v:string)=>id.test(v)
export const isEvent=(key:string)=>key.startsWith('event:')
export const isDraft=(key:string)=>key.startsWith('draft:')
export const isCases=(key:string)=>key.startsWith('cases:')
export const validKey=(key:unknown):key is string=>typeof key==='string'&&key.length<=270&&(key==='goal'||(isDraft(key)||isCases(key))&&arenaId(key.slice(key.indexOf(':')+1))||/^event:(?:run:[\w-]{1,100}|(?:complete|review):\d{4}-\d{2}-\d{2}:[\w-]{1,128})$/.test(key))
export const validRevision=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0
const str=(v:unknown,n:number):v is string=>typeof v==='string'&&v.length<=n
const bytes=(v:unknown)=>new TextEncoder().encode(JSON.stringify(v)).length
/** Return a new allowlisted value, dropping no unknown user fields silently. */
export function normalValue(key:string,value:unknown):unknown|undefined{
 if(!validKey(key))return
 if(key==='goal')return validGoal(value)?value:undefined
 if(isDraft(key))return str(value,131072)&&bytes(value)<=MAX_VALUE_BYTES?value:undefined
 if(isCases(key)){
  if(!isObject(value)||Object.keys(value).some(k=>!['cases','active'].includes(k))||!Array.isArray(value.cases)||value.cases.length<1||value.cases.length>10||typeof value.active!=='string')return
  const cases=[]
  const seen=new Set<string>()
  for(const c of value.cases){
   if(!isObject(c)||Object.keys(c).some(k=>!['id','name','input','expected','disabledExpected'].includes(k))||!str(c.id,100)||!c.id||seen.has(c.id)||!str(c.name,100)||!str(c.input,16384)||!(c.expected===null||str(c.expected,32768))||!(c.disabledExpected===undefined||str(c.disabledExpected,32768)))return
   seen.add(c.id);cases.push({id:c.id,name:c.name,input:c.input,expected:c.expected,...c.disabledExpected===undefined?{}:{disabledExpected:c.disabledExpected}})
  }
  if(!seen.has(value.active))return
  const result={cases,active:value.active};return bytes(result)<=MAX_VALUE_BYTES?result:undefined
 }
 if(!isActivity(value)||'event:'+eventKey(value)!==key)return
 const e=value as Activity
 const common={kind:e.kind,day:e.day,at:e.at,problem:e.problem}
 const clean=e.kind==='complete'?common:e.kind==='run'?{...common,id:e.id,outcome:e.outcome}:{...common,rating:e.rating,interval:e.interval,due:e.due}
 return Object.keys(value).every(k=>Object.hasOwn(clean,k))?clean:undefined
}
export function parseChanges(body:unknown):Change[]|null{
 if(!isObject(body)||!Array.isArray(body.changes)||body.changes.length<1||body.changes.length>20)return null
 const seen=new Set<string>(),changes:Change[]=[]
 for(const c of body.changes){
  if(!isObject(c)||!validKey(c.key)||seen.has(c.key)||!validRevision(c.base)||isEvent(c.key)&&c.base!==0)return null
  const value=normalValue(c.key,c.value);if(value===undefined)return null
  seen.add(c.key);changes.push({key:c.key,base:c.base,value})
 }
 return changes
}
export function parseItem(v:unknown):Item|undefined{
 if(!isObject(v)||!validKey(v.key)||!validRevision(v.revision)||v.revision===0)return
 const value=normalValue(v.key,v.value)
 if(value!==undefined)return {key:v.key,revision:v.revision,value}
}
export function parseSummary(v:unknown):Summary|undefined{
 if(!isObject(v)||!validKey(v.key)||!validRevision(v.revision)||v.revision===0)return
 if(isEvent(v.key)||v.key==='goal')return parseItem(v)
 return {key:v.key,revision:v.revision}
}
