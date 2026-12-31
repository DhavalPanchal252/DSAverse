import {useEffect,useMemo,useSyncExternalStore} from 'react'
import {navigationMemory} from '../../navigation/session'
import {createJudgeClient} from './client'
import {pendingPrefix,pendingStorage} from './pending'
import {createJudgeStore,emptyJudgeState} from './store'
import {active,uuid} from './model'
import {judgePollMs} from './polling'
import {FREE_IDLE_MS,FREE_FOCUS_MS,observeVisibleRefresh} from '../../network/refresh'
const noSubscribe=()=>()=>{}
const empty=()=>emptyJudgeState
export function useJudge(user:string|null,problem:string|null,sessionReady:boolean,storageId:string,refreshAccount:()=>Promise<void>,browserOnly=false){
 const store=useMemo(()=>{
  if(!user||!problem)return null
  const key='arena:'+storageId+':submission'
  return createJudgeStore({user,problem,client:createJudgeClient(user,problem,window.fetch.bind(window)),
   storage:pendingStorage(()=>{try{return window.localStorage}catch{return undefined}},user,problem),
   selected:navigationMemory().read(key,'',uuid),onAuth:()=>void refreshAccount(),
   lock:run=>navigator.locks?navigator.locks.request('dsaverse-judge:'+user+':'+problem,run):run()})
 },[user,problem,storageId,refreshAccount])
 const state=useSyncExternalStore(store?.subscribe??noSubscribe,store?.getSnapshot??empty,empty)
 useEffect(()=>{
  if(!store||!sessionReady)return
  store.start()
  if(browserOnly){
   // Fresh history on entry; a disabled judge needs no routine availability polling.
   // Keep recovery and known active receipts visible, with a slow bounded retry.
   const pending=()=>{const s=store.getSnapshot();return s.pending.length>0||s.rows.some(r=>active(r.status))}
   const stop=observeVisibleRefresh(()=>void store.refresh(),{interval:FREE_IDLE_MS,minimum:FREE_FOCUS_MS,enabled:pending})
   const changed=(e:StorageEvent)=>{if(e.key===null||e.key.startsWith(pendingPrefix+user+':'))void store.refresh()}
   window.addEventListener('storage',changed);return()=>{stop();store.stop();window.removeEventListener('storage',changed)}
  }
  let next=Date.now()+judgePollMs(store.getSnapshot())
  const refresh=()=>{if(document.visibilityState==='visible'){next=Date.now()+judgePollMs(store.getSnapshot());void store.refresh()}}
  const changed=(e:StorageEvent)=>{if(e.key===null||e.key.startsWith(pendingPrefix+user+':'))refresh()}
  const timer=window.setInterval(()=>{
   const s=store.getSnapshot()
   // A new submission shouldn't wait for the previous idle interval.
   if(s.availabilityState!=='error'&&s.historyState!=='error'&&(s.pending.length>0||s.rows.some(r=>active(r.status))))next=Math.min(next,Date.now()+judgePollMs(s))
   if(Date.now()>=next)refresh()
  },2000)
  window.addEventListener('online',refresh);window.addEventListener('focus',refresh);window.addEventListener('storage',changed)
  document.addEventListener('visibilitychange',refresh)
  return()=>{store.stop();window.clearInterval(timer);window.removeEventListener('online',refresh);window.removeEventListener('focus',refresh);window.removeEventListener('storage',changed);document.removeEventListener('visibilitychange',refresh)}
 },[store,sessionReady,user,browserOnly])
 useEffect(()=>{if(store&&state.selectedId)navigationMemory().write('arena:'+storageId+':submission',state.selectedId)},[store,state.selectedId,storageId])
 return {store,state}
}
