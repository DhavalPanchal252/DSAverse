import { isDraft,isCases,validKey,normalValue } from './protocol.ts'
export const cloudMetaPrefix=(scope:string)=>'dsaverse:cloud-workspace:v1:'+scope+':'
export const arenaScopeId=(scope:string,id:string)=>scope==='guest'?id:scope+'|'+id
const learning=(scope:string)=>'dsaverse:learning:v1:'+scope+':'
export function deviceKey(scope:string,key:string){
 if(key==='goal'||key.startsWith('event:'))return learning(scope)+key
 const id=arenaScopeId(scope,key.slice(key.indexOf(':')+1))
 return isDraft(key)?'dsaverse-arena-v1:'+id:'dsaverse-arena-v2:'+id+':cases'
}
export function logicalKey(scope:string,key:string):string|undefined{
 let result:string|undefined
 if(key.startsWith(learning(scope)))result=key.slice(learning(scope).length)
 const draft='dsaverse-arena-v1:',cases='dsaverse-arena-v2:',prefix=scope==='guest'?'':scope+'|'
 if(key.startsWith(draft+prefix))result='draft:'+key.slice((draft+prefix).length)
 if(key.startsWith(cases+prefix)&&key.endsWith(':cases'))result='cases:'+key.slice((cases+prefix).length,-6)
 return validKey(result)?result:undefined
}
export function fromRaw(key:string,raw:string|null){
 if(raw===null)return undefined
 try{return normalValue(key,isDraft(key)?raw:JSON.parse(raw))}catch{return undefined}
}
export const toRaw=(key:string,value:unknown)=>isDraft(key)?String(value):JSON.stringify(value)
export type DeviceStorage=Pick<Storage,'length'|'key'|'getItem'|'setItem'|'removeItem'>
export function deviceEntries(storage:DeviceStorage,scope:string){
 const entries=new Map<string,unknown>()
 let invalid=0
 for(let i=0;i<storage.length;i++){
  const rawKey=storage.key(i);if(!rawKey)continue
  const key=logicalKey(scope,rawKey);if(!key)continue
  const value=fromRaw(key,storage.getItem(rawKey))
  if(value===undefined){invalid++;continue}
  entries.set(key,value)
 }
 return {entries,invalid}
}
export function deviceStorage(){try{return window.localStorage}catch{return undefined}}
export const CLOUD_APPLIED='dsaverse:cloud-applied'
export const CLOUD_DIRTY='dsaverse:cloud-dirty'
export function announceDirty(){if(typeof window!=='undefined')window.dispatchEvent(new Event(CLOUD_DIRTY))}
export function announceApplied(key:string){if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent(CLOUD_APPLIED,{detail:key}))}
export const isArenaDocument=(key:string)=>isDraft(key)||isCases(key)
