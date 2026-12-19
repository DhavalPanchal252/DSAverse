import {active,enrollmentReason,matchReceipt,mergeRows,newer,sourceError,uuid} from './model.ts'
import type {Availability,Pending,Submission} from './model.ts'
import type {JudgeClient} from './client.ts'
import {describeFailure,JudgeHttpError} from './client.ts'
import type {pendingStorage} from './pending.ts'
export type JudgeState={
 availability:Availability|null;availabilityState:'loading'|'ready'|'error'
 refreshing:boolean;rows:Submission[];historyState:'loading'|'ready'|'error';next:string|null
 selectedId:string;detail:Submission|null;detailState:'idle'|'loading'|'ready'|'error'
 pending:Pending[];storageError:string;operation:''|'submit'|'retry'|'cancel'|'more';message:string;error:string;lastChecked:number|null
}
export const emptyJudgeState:JudgeState={availability:null,availabilityState:'loading',refreshing:false,rows:[],historyState:'loading',next:null,selectedId:'',detail:null,detailState:'idle',pending:[],storageError:'',operation:'',message:'',error:'',lastChecked:null}
type Options={user:string;problem:string;client:JudgeClient;storage:ReturnType<typeof pendingStorage>;selected?:string;onAuth?:()=>void;now?:()=>number;makeId?:()=>string;lock?:<T>(run:()=>Promise<T>)=>Promise<T>}
export function createJudgeStore({user,problem,client,storage,selected='',onAuth=()=>{},now=Date.now,makeId=()=>crypto.randomUUID(),lock=run=>run()}:Options){
 let state:JudgeState={...emptyJudgeState,selectedId:uuid(selected)?selected:''}
 let live=false,epoch=0,read:AbortController|null=null,write:AbortController|null=null,paged=false,focusRequest=''
 const listeners=new Set<()=>void>()
 const getSnapshot=()=>state
 const subscribe=(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn)}}
 function patch(next:Partial<JudgeState>){state={...state,...next};for(const fn of listeners)fn()}
 const current=(turn:number)=>live&&turn===epoch
 const validRead=(turn:number,ctrl:AbortController)=>current(turn)&&read===ctrl&&!ctrl.signal.aborted
 function auth(e:unknown){if(e instanceof JudgeHttpError&&(e.status===401||e.status===409))onAuth()}
 function reloadPending(){
  try{patch({pending:storage.read().items,storageError:''})}
  catch{patch({storageError:'Submission recovery storage is unavailable or invalid. Keep your saved code; new submissions are blocked.'})}
 }
 function receive(row:Submission,choose=false){
  const selectedId=choose||!state.selectedId?row.id:state.selectedId
  const rows=mergeRows(state.rows,[row])
  const listRow=rows.find(r=>r.id===row.id)??row
  const old=state.detail?.id===row.id?state.detail:null
  const latest=old?newer(newer(old,row),listRow):newer(row,listRow)
  const detail=selectedId===row.id?{...latest,source:row.source??old?.source}:state.detail
  patch({rows,selectedId,detail,detailState:selectedId===row.id?'ready':state.detailState})
 }
 function acknowledge(row:Submission,p:Pending){
  if(!matchReceipt(row,p))throw Error('Submission receipt did not match the saved snapshot')
  // A confirmed server record is retained even if browser storage removal fails.
  receive(row,focusRequest===p.payload.requestId)
  if(focusRequest===p.payload.requestId)focusRequest=''
  try{storage.remove(p);reloadPending()}catch{reloadPending();patch({storageError:'Server receipt confirmed, but the local recovery record could not be cleared.'})}
  patch({message:'Submission received by the judge.',error:''})
 }
 function stopRead(){read?.abort();read=null;if(state.refreshing)patch({refreshing:false})}
 function start(){if(live)return;live=true;epoch++;patch({operation:'',availabilityState:'loading'});reloadPending();void refresh()}
 function stop(){live=false;epoch++;stopRead();write?.abort();write=null}
 async function refresh(){
  if(!live||state.operation||read)return
  const turn=epoch,ctrl=new AbortController();read=ctrl
  patch({refreshing:true});reloadPending()
  try{
   const [available,history]=await Promise.allSettled([client.availability(ctrl.signal),client.history(ctrl.signal)])
   if(!validRead(turn,ctrl))return
   if(available.status==='fulfilled')patch({availability:available.value,availabilityState:'ready'})
   else{auth(available.reason);patch({availabilityState:'error'})}
   if(history.status==='fulfilled'){
    const rows=mergeRows(state.rows,history.value.submissions)
    const detailRow=state.detail&&rows.find(r=>r.id===state.detail?.id)
    const detail=state.detail&&detailRow?{...newer(state.detail,detailRow),source:state.detail.source}:state.detail
    patch({rows,detail,historyState:'ready',next:paged?state.next:history.value.next,lastChecked:now(),selectedId:state.selectedId||rows[0]?.id||''})
   }else{auth(history.reason);patch({historyState:'error'})}
   // Read-only recovery, never auto-resubmit; a missing receipt can still be in flight.
   for(const p of state.pending.slice(0,5)){
    try{
     const row=await client.receipt(ctrl.signal,p.payload.requestId)
     if(!validRead(turn,ctrl))return
     acknowledge(row,p)
    }catch(e){if(!validRead(turn,ctrl))return;auth(e)}
   }
   const id=state.selectedId
   if(id){
    try{
     const row=await client.detail(ctrl.signal,id)
     if(!validRead(turn,ctrl)||state.selectedId!==id)return
     if(row.id!==id)throw Error('Mismatched submission detail')
     receive(row)
    }catch(e){
     if(!validRead(turn,ctrl)||state.selectedId!==id)return
     auth(e);patch({detailState:'error'})
    }
   }
  }finally{if(read===ctrl){read=null;if(current(turn))patch({refreshing:false})}}
 }
 function select(id:string){
  if(!uuid(id))return
  focusRequest='' // explicit selection takes precedence over an in-flight intent
  if(id===state.selectedId)return
  patch({selectedId:id,detail:null,detailState:'loading'})
  // Old detail responses cannot overwrite this selection.
  stopRead();void refresh()
 }
 async function operate(name:JudgeState['operation'],run:(signal:AbortSignal,turn:number)=>Promise<void>,refreshAfter=true){
  if(!live||state.operation)return
  const turn=epoch,ctrl=new AbortController();stopRead();write=ctrl
  patch({operation:name,error:'',message:''})
  try{await run(ctrl.signal,turn)}
  catch(e){if(current(turn)){auth(e);patch({error:describeFailure(e)})}}
  finally{if(write===ctrl){write=null;if(current(turn)){patch({operation:''});if(refreshAfter)void refresh()}}}
 }
 async function submit(source:string){
  if(!live||state.operation)return
  const invalid=sourceError(source,state.availability?.limits.sourceBytes)
  const reason=enrollmentReason(state.availability,problem,state.availabilityState==='ready')
  if(invalid||reason||state.storageError||state.pending.length){patch({error:invalid||reason||state.storageError||'Resolve the pending submission first.'});return}
  await operate('submit',async(signal,turn)=>{
   // A new intent must be durable before the first POST. Web Locks prevent two
   // tabs from racing the same problem when supported; UUID-keyed records never overwrite each other.
   await lock(async()=>{
    if(!current(turn)||signal.aborted)return
    let p:Pending
    try{p={userId:user,createdAt:now(),payload:{requestId:makeId(),problemId:problem,language:'cpp20',source}};storage.save(p);focusRequest=p.payload.requestId;reloadPending()}
    catch(e){if(current(turn)){reloadPending();patch({error:e instanceof Error?e.message:'Could not store submission recovery data.'})}return}
    try{
     const row=await client.submit(signal,p.payload)
     if(current(turn)&&!signal.aborted)acknowledge(row,p)
    }catch(e){if(current(turn)){auth(e);patch({error:describeFailure(e)+' The original snapshot is saved for safe retry.'})}}
   })
  })
 }
 async function retry(p:Pending){
  if(!live||state.operation)return
  await operate('retry',async(signal,turn)=>{
   await lock(async()=>{
    if(!current(turn)||signal.aborted)return
    const latest=storage.read().items.find(x=>x.payload.requestId===p.payload.requestId)
    if(!latest||JSON.stringify(latest)!==JSON.stringify(p)){reloadPending();patch({message:'The recovery record has already changed. Checking history.'});return}
    focusRequest=latest.payload.requestId
    try{
     const row=await client.submit(signal,latest.payload)
     if(current(turn)&&!signal.aborted)acknowledge(row,latest)
    }catch(e){if(current(turn)){auth(e);patch({error:describeFailure(e)+' Keep the same request to avoid duplicate submissions.'})}}
   })
  })
 }
 function discard(p:Pending){
  if(!live||state.operation)return
  try{storage.remove(p);if(focusRequest===p.payload.requestId)focusRequest='';reloadPending();patch({message:'Local recovery snapshot removed. Any server submission remains in history.',error:''});void refresh()}
  catch{patch({error:'Could not remove the local recovery record.'})}
 }
 async function cancel(id:string){
  const row=state.rows.find(r=>r.id===id)
  if(!live||!row||!active(row.status))return
  await operate('cancel',async(signal,turn)=>{
   try{
    const result=await client.cancel(signal,id)
    if(!current(turn)||signal.aborted)return
    if(result.id!==id||result.status!=='cancelled')throw Error('Cancellation was not confirmed')
    receive(result);patch({message:'Submission cancelled.'})
   }catch(e){if(current(turn)){auth(e);patch({error:'Cancellation was not confirmed. Refreshing the actual server status.'})}}
  })
 }
 async function loadMore(){
  const before=state.next;if(!before)return
  await operate('more',async(signal,turn)=>{
   const page=await client.history(signal,before)
   if(!current(turn)||signal.aborted)return
   paged=true;patch({rows:mergeRows(state.rows,page.submissions),next:page.next,historyState:'ready',lastChecked:now()})
  },false)
 }
 return {getSnapshot,subscribe,start,stop,refresh,select,submit,retry,discard,cancel,loadMore}
}
