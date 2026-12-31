import { isAccountId } from '../account/user-id.ts'
import { isEvent,isObject,parseItem,parseSummary,validKey,validRevision } from './protocol.ts'
import type { Change,Item,Summary } from './protocol.ts'
import { cloudMetaPrefix,deviceKey,deviceEntries,fromRaw,toRaw,isArenaDocument } from './keys.ts'
import type { DeviceStorage } from './keys.ts'
type Meta={base:number;remote:number;hash:string;conflict:boolean}
const empty:Meta={base:0,remote:0,hash:'',conflict:false}
type Status='guest'|'connecting'|'syncing'|'synced'|'pending'|'offline'|'session-changed'|'blocked'
export type ConflictComparison={key:string;device:unknown;cloud:unknown;revision:number;deviceRaw:string|null;deviceValid:boolean}
export type CloudSnapshot={status:Status;pending:number;conflicts:string[];message:string;lastSync:number|null}
type Send=(url:string,init:RequestInit)=>Promise<Response>
type Lock=(run:()=>Promise<void>)=>Promise<void>
const canonical=(v:unknown)=>JSON.stringify(v)
async function fingerprint(v:unknown){
 const buffer=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical(v)))
 return Array.from(new Uint8Array(buffer),x=>x.toString(16).padStart(2,'0')).join('')
}
export function createCloudStore(scope:string,access:()=>DeviceStorage|undefined,send:Send,onSessionChanged=()=>{},applied=(_key:string)=>{},lock:Lock=run=>run(),browserOnly=false){
 const signed=isAccountId(scope),prefix=cloudMetaPrefix(scope),cursorKey=prefix+'cursor'
 let snapshot:CloudSnapshot={status:signed?'connecting':'guest',pending:0,conflicts:[],message:'',lastSync:null}
 let stopped=true,busy=false,requested=false,timer:ReturnType<typeof setTimeout>|undefined,controller:AbortController|undefined,generation=0
 const listeners=new Set<()=>void>(),watched=new Map<string,number>()
 const refresh=(patch:Partial<CloudSnapshot>)=>{snapshot={...snapshot,...patch};for(const fn of listeners)fn()}
 const local=()=>{const s=access();if(!s)throw Error('Browser storage unavailable. Your local data has not been uploaded.');return s}
 const metaKey=(key:string)=>prefix+'meta:'+key
 function readMeta(s:DeviceStorage,key:string):Meta{
  const raw=s.getItem(metaKey(key));if(raw===null)return {...empty}
  const v:unknown=JSON.parse(raw)
  if(!isObject(v)||!validRevision(v.base)||!validRevision(v.remote)||v.base>v.remote||typeof v.hash!=='string'||typeof v.conflict!=='boolean')throw Error('Unreadable synchronization metadata. Local files retained.')
  return {base:v.base,remote:v.remote,hash:v.hash,conflict:v.conflict}
 }
 function writeMeta(s:DeviceStorage,key:string,meta:Meta){s.setItem(metaKey(key),JSON.stringify(meta))}
 function current(g:number){if(stopped||g!==generation)throw Error('Sync interrupted')}
 async function request(method:string,query='',body?:unknown,g=generation):Promise<unknown>{
  current(g)
  const ctrl=controller;if(!ctrl)throw Error('Sync interrupted')
  const r=await send('/api/workspace'+query,{method,headers:{'X-DSAverse-User':scope,'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',signal:ctrl.signal,body:body===undefined?undefined:JSON.stringify(body)})
  current(g)
  if(r.status===401||r.status===409){refresh({status:'session-changed',message:'Session changed. Sign in to this account to resume.'});onSessionChanged();throw Error('session-changed')}
  if(r.status===507)throw Error('Cloud storage limit reached. Unsynced data remains on this device.')
  if(!r.ok)throw Error('Cloud workspace unavailable. Changes remain on this device.')
  return r.json()
 }
 function put(s:DeviceStorage,key:string,value:unknown,expected:string|null){
  const k=deviceKey(scope,key)
  if(s.getItem(k)!==expected)throw Error('A local edit changed during synchronization. Retrying safely.')
  const raw=toRaw(key,value)
  if(raw!==expected){s.setItem(k,raw);applied(k)}
 }
 async function accept(s:DeviceStorage,remote:Item,g:number){
  current(g)
  const key=remote.key,k=deviceKey(scope,key),meta=readMeta(s,key)
  // Ignore a stale response if another tab already observed a newer revision.
  if(remote.revision<meta.remote)return
  const raw=s.getItem(k),value=fromRaw(key,raw)
  if(isEvent(key)){
   // Immutable event IDs are deduplicated at the server. The first accepted
   // same-day review is authoritative, and every client displays that schedule.
   put(s,key,remote.value,raw)
   writeMeta(s,key,{base:remote.revision,remote:remote.revision,hash:'',conflict:false})
   return
  }
  const remoteHash=await fingerprint(remote.value)
  const localHash=value===undefined?'':await fingerprint(value)
  current(g)
  if(s.getItem(k)!==raw)throw Error('A local edit changed during synchronization. Retrying safely.')
  if(remote.revision<readMeta(s,key).remote)return
  if(raw!==null&&value===undefined){
   writeMeta(s,key,{...meta,remote:remote.revision,conflict:true});return
  }
  if(localHash===remoteHash||raw===null||(!meta.conflict&&meta.base>0&&meta.hash===localHash)){
   put(s,key,remote.value,raw)
   writeMeta(s,key,{base:remote.revision,remote:remote.revision,hash:remoteHash,conflict:false})
  }else if(remote.revision>meta.base||meta.conflict){
   writeMeta(s,key,{...meta,remote:remote.revision,conflict:true})
  }
 }
 async function pull(s:DeviceStorage,g:number){
  let after=Number(s.getItem(cursorKey)??'0')
  if(!validRevision(after))throw Error('Invalid synchronization cursor. Local files retained.')
  for(let page=0;page<130;page++){
   const response=await request('GET','?after='+after,undefined,g)
   if(!isObject(response)||!Array.isArray(response.items)||!validRevision(response.next)||typeof response.more!=='boolean')throw Error('Invalid workspace response')
   if(response.reset===true&&after>0&&response.next===0&&response.items.length===0){
    // A database restored to an older revision has a different synchronization
    // baseline. Forget only metadata; preserve all local values and re-compare.
    for(const key of metadata(s))s.removeItem(metaKey(key))
    s.setItem(cursorKey,'0');after=0;continue
   }
   let last=after
   for(const raw of response.items){
    const summary=parseSummary(raw)
    if(!summary||summary.revision<=last)throw Error('Invalid workspace change feed')
    await receive(s,summary,g);last=summary.revision
   }
   if(response.next!==last||response.more&&last===after)throw Error('Invalid workspace cursor')
   current(g);s.setItem(cursorKey,String(Math.max(last,Number(s.getItem(cursorKey)??'0'))))
   after=last
   if(!response.more)return
  }
  throw Error('More cloud changes are available. Retry to continue.')
 }
 async function receive(s:DeviceStorage,summary:Summary,g:number){
  if(isEvent(summary.key)||summary.key==='goal'){
   const remote=parseItem(summary);if(!remote)throw Error('Invalid cloud item')
   await accept(s,remote,g)
  }else{
   const meta=readMeta(s,summary.key)
   if(summary.revision>meta.remote)writeMeta(s,summary.key,{...meta,remote:summary.revision})
  }
 }
 async function fetchItem(key:string,g:number):Promise<Item|null>{
  const response=await request('GET','?key='+encodeURIComponent(key),undefined,g)
  if(!isObject(response))throw Error('Invalid workspace response')
  if(response.item===null)return null
  const item=parseItem(response.item)
  if(!item||item.key!==key)throw Error('Invalid workspace item')
  return item
 }
 async function upload(s:DeviceStorage,changes:Change[],g:number){
  const response=await request('PATCH','',{changes},g)
  if(!isObject(response)||!Array.isArray(response.items))throw Error('Incomplete synchronization response')
  const items=response.items.map(parseItem)
  if(items.some(x=>!x)||items.length!==changes.length||changes.some(c=>!items.some(x=>x?.key===c.key)))throw Error('Incomplete synchronization response')
  for(const c of changes){
   const remote=items.find(x=>x?.key===c.key)!
   current(g)
   if(isEvent(c.key)){await accept(s,remote,g);continue}
   const meta=readMeta(s,c.key)
   if(remote.revision<meta.remote)continue
   if(canonical(c.value)===canonical(remote.value)){
    // A newer local edit may have arrived while the request was in flight.
    // Acknowledge only the exact sent value; never replace that newer edit.
    const hash=await fingerprint(remote.value);current(g)
    if(remote.revision>=readMeta(s,c.key).remote)writeMeta(s,c.key,{base:remote.revision,remote:remote.revision,hash,conflict:false})
   }else await accept(s,remote,g)
  }
 }
 function metadata(s:DeviceStorage){
  const keys:string[]=[]
  for(let i=0;i<s.length;i++){const k=s.key(i);if(k?.startsWith(prefix+'meta:'))keys.push(k.slice((prefix+'meta:').length))}
  return keys.filter(validKey)
 }
 async function inspect(s:DeviceStorage){
  const {entries,invalid}=deviceEntries(s,scope),conflicts:string[]=[]
  let pending=invalid
  for(const [key,value] of entries){
   const meta=readMeta(s,key)
   if(meta.conflict){conflicts.push(key);continue}
   if(isEvent(key)?meta.base===0:meta.base===0||meta.hash!==await fingerprint(value))pending++
  }
  for(const key of metadata(s)){
   const meta=readMeta(s,key)
   if(meta.conflict&&!conflicts.includes(key))conflicts.push(key)
  }
  return {pending,conflicts:conflicts.sort(),invalid}
 }
 async function reconcile(s:DeviceStorage,g:number){
  await pull(s,g)
  const {entries}=deviceEntries(s,scope)
  // Draft bodies are fetched only for open or already local workspaces, not
  // thousands of drafts on a new device. The change feed contains their revisions.
  for(const key of new Set([...entries.keys(),...watched.keys()])){
   if(!validKey(key)||isEvent(key))continue
   const meta=readMeta(s,key),raw=s.getItem(deviceKey(scope,key))
   if(meta.remote>0&&(meta.remote>meta.base||raw===null)&&(!meta.conflict||watched.has(key))){
    const remote=await fetchItem(key,g);if(!remote)throw Error('Cloud item unavailable')
    await accept(s,remote,g)
   }
  }
  const batch:Change[]=[]
  for(const [key,value] of deviceEntries(s,scope).entries){
   current(g)
   const meta=readMeta(s,key)
   if(isEvent(key)){if(!meta.base){batch.push({key,value,base:0});if(batch.length===20){await upload(s,batch.splice(0),g)}};continue}
   if(meta.conflict)continue
   const raw=s.getItem(deviceKey(scope,key))
   const fresh=fromRaw(key,raw)
   if(fresh===undefined)continue
   const hash=await fingerprint(fresh);current(g)
   if(meta.base>0&&meta.hash===hash)continue
   if(s.getItem(deviceKey(scope,key))!==raw){requested=true;continue}
   if(readMeta(s,key).remote!==meta.remote){requested=true;continue}
   await upload(s,[{key,value:fresh,base:meta.base}],g)
  }
  if(batch.length)await upload(s,batch,g)
  // The dashboard's own retention policy removes old local events; discard
  // their acknowledgement metadata as well, without touching any cloud data.
  for(const key of metadata(s))if(isEvent(key)&&s.getItem(deviceKey(scope,key))===null)s.removeItem(metaKey(key))
 }
 async function run(task:(s:DeviceStorage,g:number)=>Promise<void>){
  if(!signed||stopped||busy)return
  busy=true;clearTimeout(timer);timer=undefined;const g=generation
  controller=new AbortController()
  const timeout=setTimeout(()=>controller?.abort(),120000)
  refresh({status:'syncing',message:''})
  try{
   await lock(async()=>{current(g);const s=local();await task(s,g);current(g);const result=await inspect(s);current(g)
    refresh({status:result.invalid?'blocked':result.pending||result.conflicts.length?'pending':'synced',pending:result.pending,conflicts:result.conflicts,message:result.invalid?'Some local data is unreadable or exceeds cloud limits. It has not been deleted.':result.conflicts.length?'Conflicting edits need your decision.':'',lastSync:Date.now()})
   })
  }catch(e){
   if(!stopped&&g===generation&&snapshot.status!=='session-changed'){
    let counts={pending:snapshot.pending,conflicts:snapshot.conflicts}
    try{const a=await inspect(local());counts={pending:a.pending,conflicts:a.conflicts}}catch{/* keep last known counts */}
    if(!stopped&&g===generation)refresh({...counts,status:'offline',message:e instanceof Error?e.message:'Cloud workspace unavailable'})
   }
  }finally{
   clearTimeout(timeout);controller=undefined;busy=false
   if(!stopped&&requested){requested=false;wake()}
  }
 }
 const sync=()=>run(reconcile)
 function wake(){
  if(!signed||stopped)return
  if(busy){requested=true;return}
  refresh({status:'pending'})
  if(browserOnly&&timer!==undefined)return
  clearTimeout(timer);timer=setTimeout(()=>{timer=undefined;void sync()},browserOnly?5000:750)
 }
 function watch(key:string){
  if(signed&&isArenaDocument(key)&&validKey(key)){watched.set(key,(watched.get(key)??0)+1);wake()}
  return()=>{const n=watched.get(key)??0;if(n<=1)watched.delete(key);else watched.set(key,n-1)}
 }
 async function compare(key:string):Promise<ConflictComparison>{
  if(!validKey(key)||isEvent(key)||stopped)throw Error('Conflict unavailable.')
  const g=generation,s=local(),meta=readMeta(s,key)
  if(!meta.conflict)throw Error('No current conflict.')
  const response=await send('/api/workspace?key='+encodeURIComponent(key),{method:'GET',headers:{'X-DSAverse-User':scope},credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000)})
  current(g)
  if(!response.ok)throw Error('Could not retrieve the cloud version.')
  const body:unknown=await response.json();current(g)
  const item=isObject(body)?parseItem(body.item):undefined
  if(!item||item.key!==key)throw Error('Cloud version unavailable.')
  const latest=readMeta(s,key)
  if(!latest.conflict||item.revision<latest.remote)throw Error('The conflict changed. Try comparing again.')
  if(item.revision>latest.remote)writeMeta(s,key,{...latest,remote:item.revision})
  const deviceRaw=s.getItem(deviceKey(scope,key)),value=fromRaw(key,deviceRaw)
  return {key,device:value??deviceRaw,cloud:item.value,revision:item.revision,deviceRaw,deviceValid:value!==undefined}
 }
 async function resolve(key:string,choice:'device'|'cloud',backup:(data:{key:string;device:unknown;cloud:unknown})=>void,expected:ConflictComparison){
  if(!validKey(key)||isEvent(key)||busy||stopped)return
  await run(async(s,g)=>{
   const meta=readMeta(s,key);if(!meta.conflict)throw Error('No current conflict')
   const remote=await fetchItem(key,g)
   if(!remote||remote.revision!==meta.remote){if(remote)await receive(s,{key,revision:remote.revision,value:remote.value},g);throw Error('The cloud version changed. Review the conflict again.')}
   const raw=s.getItem(deviceKey(scope,key)),value=fromRaw(key,raw)
   if(expected.key!==key||expected.revision!==remote.revision||expected.deviceRaw!==raw)throw Error('A version changed since comparison. Compare again before choosing.')
   if(choice==='device'&&value===undefined)throw Error('The device version is not uploadable. Download a backup first.')
   // Save both sides outside the edited storage key before making a choice.
   backup({key,device:value??raw,cloud:remote.value})
   if(choice==='device'){await upload(s,[{key,value,base:remote.revision}],g)}
   else{
    const hash=await fingerprint(remote.value);current(g)
    put(s,key,remote.value,raw);writeMeta(s,key,{base:remote.revision,remote:remote.revision,hash,conflict:false})
   }
  })
 }
 async function exportCloud(){
  if(!signed||stopped)throw Error('Sign in to export cloud data.')
  const g=generation,items=new Map<string,unknown>()
  const read=async(path:string)=>{
   current(g)
   const response=await send(path,{method:'GET',headers:{'X-DSAverse-User':scope},credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(30000)})
   current(g)
   if(!response.ok)throw Error('Cloud export unavailable. No device data was changed.')
   return response.json() as Promise<unknown>
  }
  let after=0,done=false
  for(let page=0;page<5000;page++){
   const data=await read('/api/workspace?export=1&after='+after)
   if(!isObject(data)||!Array.isArray(data.items)||!validRevision(data.next)||typeof data.more!=='boolean')throw Error('Invalid cloud export response.')
   let last=after
   for(const raw of data.items){
    const item=parseItem(raw);if(!item||item.revision<=last)throw Error('Invalid cloud export item.')
    items.set(item.key,item.value);last=item.revision
   }
   if(data.next!==last||data.more&&last===after)throw Error('Invalid cloud export cursor.')
   after=last
   if(!data.more){done=true;break}
  }
  if(!done)throw Error('The workspace changed too much during export. Try again.')
  const progress=await read('/api/progress')
  current(g)
  if(!isObject(progress)||!isObject(progress.state))throw Error('Invalid checklist export.')
  return {records:[...items].map(([key,value])=>({key,value})),checklist:progress.state}
 }
 return {getSnapshot:()=>snapshot,subscribe(fn:()=>void){listeners.add(fn);return()=>{listeners.delete(fn)}},
  start(){stopped=false;generation++;wake()},stop(){stopped=true;generation++;requested=false;clearTimeout(timer);timer=undefined;controller?.abort()},
  sync,wake,watch,compare,resolve,exportCloud,scope}
}
export type CloudStore=ReturnType<typeof createCloudStore>
export const cloudLabel=(s:CloudSnapshot)=>s.status==='guest'?'Guest · this browser':s.status==='synced'?'Workspace synced':s.status==='syncing'||s.status==='connecting'?'Syncing workspace…':s.status==='session-changed'?'Sign in to resume sync':s.conflicts.length?'Sync conflicts · review':s.status==='pending'?'Workspace changes queued':s.status==='blocked'?'Workspace needs attention':'Workspace offline'
