import {useEffect,useMemo,useSyncExternalStore} from 'react'
import {navigationMemory} from '../../navigation/session'
import {createJudgeClient} from './client'
import {pendingPrefix,pendingStorage} from './pending'
import {createJudgeStore,emptyJudgeState} from './store'
import {active,uuid} from './model'
const noSubscribe=()=>()=>{}
const empty=()=>emptyJudgeState
export function useJudge(user:string|null,problem:string|null,sessionReady:boolean,storageId:string,refreshAccount:()=>Promise<void>){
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
  let last=Date.now()
  const refresh=()=>{if(document.visibilityState==='visible'){last=Date.now();void store.refresh()}}
  const changed=(e:StorageEvent)=>{if(e.key===null||e.key.startsWith(pendingPrefix+user+':'))refresh()}
  const timer=window.setInterval(()=>{
   const s=store.getSnapshot(),fast=s.pending.length>0||s.rows.some(r=>active(r.status))
   if(Date.now()-last>=(fast?4000:20000))refresh()
  },2000)
  window.addEventListener('online',refresh);window.addEventListener('focus',refresh);window.addEventListener('storage',changed)
  document.addEventListener('visibilitychange',refresh)
  return()=>{store.stop();window.clearInterval(timer);window.removeEventListener('online',refresh);window.removeEventListener('focus',refresh);window.removeEventListener('storage',changed);document.removeEventListener('visibilitychange',refresh)}
 },[store,sessionReady,user])
 useEffect(()=>{if(store&&state.selectedId)navigationMemory().write('arena:'+storageId+':submission',state.selectedId)},[store,state.selectedId,storageId])
 return {store,state}
}
