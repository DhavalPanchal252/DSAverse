import { parseState, storageKey } from '../roadmap/model'
import type { RowState, SheetState } from '../roadmap/model'

export type Mutation = { id:string; key:string; patch:RowState; mode:'edit'|'import'; created:number }
export type SyncStatus = 'guest'|'loading'|'syncing'|'synced'|'offline'|'session-changed'
export type ProgressSnapshot = {state:SheetState;status:SyncStatus;pending:number;storageError:boolean}
export const outboxPrefix=(uid:string)=>`dsaverse:outbox:v1:${uid}:`
const cacheKey=(uid:string)=>`dsaverse:cloud-cache:v1:${uid}`
const rowKey=(s:string)=>s.startsWith('source:')||s.startsWith('problem:')
const changed=(p:RowState)=>p.done===true||p.bookmark===true||!!p.note?.trim()
export function guestRows(state:SheetState,known:ReadonlySet<string>){
 return Object.entries(state).filter(([key,p])=>known.has(key)&&changed(p))
}
export function applyPending(base:SheetState,mutations:Mutation[]):SheetState{
 const state={...base}
 for(const m of mutations){if(m.mode==='import'&&Object.hasOwn(state,m.key))continue;state[m.key]={...state[m.key],...m.patch}}
 return state
}
function validMutation(value:unknown):value is Mutation{
 if(!value||typeof value!=='object')return false
 const m=value as Mutation
 return typeof m.id==='string'&&/^[\da-f-]{36}$/i.test(m.id)&&typeof m.key==='string'&&rowKey(m.key)&&!!m.patch&&typeof m.patch==='object'&&!Array.isArray(m.patch)&&Object.entries(m.patch).length>0&&Object.entries(m.patch).every(([k,v])=>k==='note'?typeof v==='string'&&v.length<=4000:(k==='done'||k==='bookmark')&&typeof v==='boolean')&&['edit','import'].includes(m.mode)&&Number.isFinite(m.created)
}
export class ProgressStore{
 private listeners=new Set<()=>void>()
 private base:SheetState={}
 private guestPending:SheetState={}
 private memory=new Map<string,Mutation>()
 private snapshot:ProgressSnapshot
 private busy=false
 private stopped=false
 private failedStorage=false
 private lastCreated=0
 private timer:ReturnType<typeof setTimeout>|undefined
 private etag:string|undefined
 private readonly browserOnly:boolean
 private controller:AbortController|undefined
 readonly uid:string|null
 readonly storage:Storage
 readonly send:typeof fetch
 readonly onSessionChanged:()=>void
 constructor(uid:string|null,storage:Storage,send:typeof fetch,onSessionChanged:()=>void,browserOnly=false){
   this.browserOnly=browserOnly;this.uid=uid;this.storage=storage;this.send=send;this.onSessionChanged=onSessionChanged
   this.base=this.read(uid?cacheKey(uid):storageKey(null))??{}
   this.snapshot={state:this.base,status:uid?'loading':'guest',pending:0,storageError:this.failedStorage}
   this.publish(this.snapshot.status)
 }
 private read(key:string):SheetState|undefined{try{return parseState(this.storage.getItem(key))}catch{this.failedStorage=true;return undefined}}
 private write(key:string,value:unknown){try{this.storage.setItem(key,JSON.stringify(value));return true}catch{this.failedStorage=true;return false}}
 private pending(){
   const items=new Map(this.memory)
   if(this.uid)try{
     const prefix=outboxPrefix(this.uid)
     for(let i=0;i<this.storage.length;i++){
       const key=this.storage.key(i);if(!key?.startsWith(prefix))continue
       try{const raw:unknown=JSON.parse(this.storage.getItem(key)??'null');if(validMutation(raw)&&key===prefix+raw.id)items.set(raw.id,raw)}catch{this.failedStorage=true}
     }
   }catch{this.failedStorage=true}
   return [...items.values()].sort((a,b)=>a.created-b.created||a.id.localeCompare(b.id))
 }
 private publish(status:SyncStatus=this.snapshot.status){
   const pending=this.pending()
   this.snapshot={state:applyPending(this.base,pending),status,pending:pending.length,storageError:this.failedStorage}
   for(const notify of this.listeners)notify()
 }
 getSnapshot=()=>this.snapshot
 subscribe=(notify:()=>void)=>{this.listeners.add(notify);return()=>{this.listeners.delete(notify)}}
 private enqueue(key:string,patch:RowState,mode:Mutation['mode']){
   if(!this.uid)return
   const m={id:crypto.randomUUID(),key,patch,mode,created:this.lastCreated=Math.max(Date.now(),this.lastCreated+1)}
   // Each operation has its own storage key; tabs never overwrite each other's queues.
   if(!this.write(outboxPrefix(this.uid)+m.id,m))this.memory.set(m.id,m)
 }
 private refreshGuest(){
   const key=storageKey(null),latest=this.read(key)
   // A failed read is not an empty database. Preserve the last known state.
   // Merge pending local edits into a successful read, including other tabs' edits.
   if(latest!==undefined)this.base=latest
   const edits=Object.entries(this.guestPending)
   if(edits.length){
     const state={...this.base}
     for(const [row,patch] of edits)state[row]={...state[row],...patch}
     this.base=state
     // Do not overwrite unknown stored state after a failed read. Retry on recovery.
     if(latest!==undefined&&this.write(key,state)){this.guestPending={};this.failedStorage=false}
   }else if(latest!==undefined)this.failedStorage=false
   this.publish('guest')
 }
 change=(key:string,patch:RowState)=>{
   if(!rowKey(key))return
   if(!this.uid){
     this.guestPending={...this.guestPending,[key]:{...this.guestPending[key],...patch}}
     this.refreshGuest();return
   }
   this.enqueue(key,patch,'edit');this.publish();this.schedule()
 }
 restoreMissing=(rows:SheetState,known:ReadonlySet<string>)=>{
   let count=0
   for(const [key,patch] of Object.entries(rows)){
     if(!known.has(key)||Object.hasOwn(this.getSnapshot().state,key)||!Object.keys(patch).length)continue
     if(this.uid)this.enqueue(key,patch,'import')
     else this.change(key,patch)
     count++
   }
   if(this.uid){this.publish();this.schedule()}
   return count
 }
 importGuest=(known:ReadonlySet<string>)=>{
   if(!this.uid)return 0
   const rows=guestRows(this.read(storageKey(null))??{},known)
   for(const [key,p] of rows)this.enqueue(key,p,'import')
   this.publish();this.schedule();return rows.length
 }
 private schedule(){if(this.browserOnly&&this.timer!==undefined)return;clearTimeout(this.timer);this.timer=setTimeout(()=>{this.timer=undefined;void this.sync()},this.browserOnly?3000:180)}
 refreshFromStorage=()=>{
   if(this.uid){this.etag=undefined;const latest=this.read(cacheKey(this.uid));if(latest!==undefined)this.base=latest;this.publish();if(this.snapshot.pending)this.schedule()}
   else this.refreshGuest()
 }
 start(){this.stopped=false;if(this.uid)this.schedule()}
 stop(){this.stopped=true;clearTimeout(this.timer);this.timer=undefined;this.controller?.abort()}
 sync=async()=>{
   if(!this.uid||this.busy||this.stopped)return
   this.busy=true;clearTimeout(this.timer);this.timer=undefined;this.publish('syncing')
   const ctrl=new AbortController();this.controller=ctrl
   const timeout=setTimeout(()=>ctrl.abort(),15000)
   const headers={'X-DSAverse-User':this.uid,'Content-Type':'application/json'}
   const request=async(method:string,body?:unknown)=>{
     const validator=method==='GET'?this.etag:undefined
     const res=await this.send('/api/progress',{method,headers:{...headers,...validator?{'If-None-Match':validator}:{}},body:body?JSON.stringify(body):undefined,credentials:'same-origin',cache:'no-store',signal:ctrl.signal})
     if(res.status===401||res.status===409){this.publish('session-changed');this.onSessionChanged();throw new Error('session-changed')}
     if(res.status===304){if(!validator||this.etag!==validator||res.headers.get('ETag')!==validator)throw new Error('Progress snapshot changed; retry synchronization');return {unchanged:true}}
     if(!res.ok)throw new Error('Sync failed')
     const data=await res.json()
     if(method==='GET'){const tag=res.headers.get('ETag');return {data,tag:tag&&/^"progress-(?:empty-v1|v1-[a-f0-9]{32})"$/.test(tag)?tag:undefined}}
     return data
   }
   try{
     // Send at most 20 per request. A receipt makes a retry after lost acknowledgement safe.
     // Capture only the operations already queued; new changes are sent by the next sync.
     const queue=this.pending()
     for(let i=0;i<queue.length;i+=20){
       if(this.stopped)return
       const batch=queue.slice(i,i+20)
       const r=await request('PATCH',{changes:batch.map(({id,key,patch,mode})=>({id,key,patch,mode}))})
       if(!Array.isArray(r.accepted)||batch.some(m=>!r.accepted.includes(m.id)))throw new Error('Incomplete acknowledgement')
       if(this.stopped)return
       this.etag=undefined;this.base=applyPending(this.base,batch);this.write(cacheKey(this.uid),this.base)
       for(const m of batch){
         this.memory.delete(m.id)
         try{this.storage.removeItem(outboxPrefix(this.uid)+m.id)}catch{this.failedStorage=true}
       }
       this.publish('syncing')
     }
     const r=await request('GET')
     if(this.stopped)return
     if(!r.unchanged){const state=r.data?.state;if(!state||typeof state!=='object'||Array.isArray(state))throw new Error('Invalid progress response');this.base=parseState(JSON.stringify(state));this.etag=r.tag;this.write(cacheKey(this.uid),this.base)}
     this.publish('synced')
   }catch(e){
     if(!this.stopped&&!(e instanceof Error&&e.message==='session-changed'))this.publish('offline')
   }finally{
     clearTimeout(timeout);this.busy=false
     if(!this.stopped&&this.snapshot.status==='synced'&&this.pending().length)this.schedule()
   }
 }
}
export const syncLabel=(s:ProgressSnapshot)=>s.status==='guest'?'Guest · this browser':s.status==='synced'?(s.pending?'Changes queued':'Synced to cloud'):s.status==='syncing'||s.status==='loading'?'Syncing…':s.status==='session-changed'?'Session changed · sign in again':s.pending?'Offline · changes queued':'Offline · last saved progress'
