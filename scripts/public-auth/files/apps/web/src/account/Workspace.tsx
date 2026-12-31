import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { learningStore } from '../learning/storage'
import { createCloudStore } from '../cloud/store'
import type { CloudStore, CloudSnapshot } from '../cloud/store'
import { CLOUD_DIRTY, announceApplied, deviceStorage, logicalKey } from '../cloud/keys'
import { ProgressStore } from './progress'
import type { ProgressSnapshot } from './progress'
import { FREE_FOCUS_MS,FREE_IDLE_MS,observeVisibleRefresh } from '../network/refresh'
import { isAccountId } from './user-id.ts'
export type AuthProvider='github'|'google'
type User={id:string;login:string}
type Session={user:User|null;configured:boolean;browserOnly:boolean;publicAuth:boolean;providers:Record<AuthProvider,boolean>;linkedProviders:AuthProvider[];signupOpen:boolean;status:'loading'|'ready'|'unavailable'}
type Account=Session&{refresh:()=>Promise<void>;logout:()=>Promise<void>}
type Workspace=Account&{store:ProgressStore;snapshot:ProgressSnapshot;cloud:CloudStore;cloudSnapshot:CloudSnapshot}
const Context=createContext<Workspace|null>(null)
function storage():Storage{
 try{return window.localStorage}catch{
   // Preserve the live session when storage is denied; ProgressStore reports failures.
   return {get length():number{throw Error('Storage unavailable')},clear(){throw Error('Storage unavailable')},getItem(){throw Error('Storage unavailable')},key(){throw Error('Storage unavailable')},removeItem(){throw Error('Storage unavailable')},setItem(){throw Error('Storage unavailable')}}
 }
}
export function WorkspaceProvider({children}:{children:ReactNode}){
 const [session,setSession]=useState<Session>({user:null,configured:false,publicAuth:false,providers:{github:false,google:false},linkedProviders:[],signupOpen:false,browserOnly:document.documentElement.dataset.dsaverseDeployment==='free-pilot',status:'loading'})
 const account=useMemo(()=>{
   let generation=0
   return {
     refresh:async()=>{
       const turn=++generation
       try{
         const r=await fetch('/api/auth/session',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(8000)})
         if(!r.ok)throw Error('Session unavailable')
         const d=await r.json()
         if(d.user!==null&&(!d.user||!isAccountId(d.user.id)||typeof d.user.login!=='string'))throw Error('Invalid session')
         if(turn===generation)setSession({user:d.user,configured:d.configured===true,browserOnly:d.browserOnly===true,publicAuth:d.publicAuth===true,providers:{github:d.publicAuth===true?d.providers?.github===true:d.configured===true,google:d.publicAuth===true&&d.providers?.google===true},linkedProviders:Array.isArray(d.linkedProviders)?d.linkedProviders.filter((p:unknown)=>p==='github'||p==='google'):[],signupOpen:d.signupOpen===true,status:'ready'})
       }catch{if(turn===generation)setSession(s=>({...s,status:'unavailable'}))}
     },
     logout:async(user:User)=>{
       ++generation
       const res=await fetch('/api/auth/logout',{method:'POST',credentials:'same-origin',headers:{'X-DSAverse-User':user.id},signal:AbortSignal.timeout(8000)})
       if(res.status===401||res.status===409){await account.refresh();return}
       if(!res.ok)throw Error('Could not sign out. Try again.')
       setSession(s=>({...s,user:null,linkedProviders:[],status:'ready'}))
       try{localStorage.removeItem('dsaverse:cloud-cache:v1:'+user.id);localStorage.setItem('dsaverse:session-changed',crypto.randomUUID())}catch{/* account outbox remains */}
     }
   }
 },[])
 useEffect(()=>{void account.refresh()},[account])
 useEffect(()=>{const onFocus=()=>void account.refresh();const changed=(e:StorageEvent)=>{if(e.key==='dsaverse:session-changed')onFocus()};window.addEventListener('storage',changed)
   if(session.browserOnly){const stop=observeVisibleRefresh(onFocus,{interval:FREE_IDLE_MS,minimum:FREE_FOCUS_MS});return()=>{stop();window.removeEventListener('storage',changed)}}
   window.addEventListener('focus',onFocus);window.addEventListener('online',onFocus);return()=>{window.removeEventListener('focus',onFocus);window.removeEventListener('online',onFocus);window.removeEventListener('storage',changed)}
 },[account,session.browserOnly])
 const value:Account={...session,refresh:account.refresh,logout:async()=>{if(session.user)await account.logout(session.user)}}
 return <Scoped key={session.user?.id??'guest'} account={value}>{children}</Scoped>
}
function Scoped({account,children}:{account:Account;children:ReactNode}){
 const [store]=useState(()=>new ProgressStore(account.user?.id??null,storage(),window.fetch.bind(window),()=>void account.refresh(),account.browserOnly))
 const snapshot=useSyncExternalStore(store.subscribe,store.getSnapshot,store.getSnapshot)
 const scope=account.user?.id??'guest'
 const [cloud]=useState(()=>createCloudStore(scope,deviceStorage,window.fetch.bind(window),()=>void account.refresh(),announceApplied,
  run=>navigator.locks?navigator.locks.request('dsaverse-workspace:'+scope,run):run(),account.browserOnly))
 const cloudSnapshot=useSyncExternalStore(cloud.subscribe,cloud.getSnapshot,cloud.getSnapshot)
 useEffect(()=>{
   cloud.start()
   const dirty=()=>cloud.wake()
   const onStorage=(e:StorageEvent)=>{if(e.key===null||logicalKey(scope,e.key))dirty()}
   const resume=()=>{const activity=learningStore(scope);if(activity.getSnapshot().storageError)activity.refresh();void cloud.sync()}
   window.addEventListener(CLOUD_DIRTY,dirty);window.addEventListener('storage',onStorage)
   if(account.browserOnly){const stop=observeVisibleRefresh(resume,{interval:FREE_IDLE_MS,minimum:FREE_FOCUS_MS,enabled:()=>scope!=='guest'||learningStore(scope).getSnapshot().storageError});return()=>{stop();cloud.stop();window.removeEventListener(CLOUD_DIRTY,dirty);window.removeEventListener('storage',onStorage)}}
   window.addEventListener('focus',resume);window.addEventListener('online',resume)
   const visibility=()=>{if(document.visibilityState==='visible')resume()}
   document.addEventListener('visibilitychange',visibility)
   const timer=window.setInterval(()=>{if(document.visibilityState==='visible')resume()},30000)
   return()=>{cloud.stop();window.clearInterval(timer);window.removeEventListener(CLOUD_DIRTY,dirty);window.removeEventListener('storage',onStorage);window.removeEventListener('focus',resume);window.removeEventListener('online',resume);document.removeEventListener('visibilitychange',visibility)}
 },[cloud,scope,account.browserOnly])
 useEffect(()=>{
   store.start()
   const retry=()=>{if(store.uid)void store.sync();else store.refreshFromStorage()}
   const change=(e:StorageEvent)=>{if(!e.key||e.key.startsWith('dsaverse:outbox:v1:')||e.key.startsWith('dsaverse:cloud-cache:v1:')||e.key==='dsaverse:sheet:v1:guest')store.refreshFromStorage()}
   window.addEventListener('storage',change)
   if(account.browserOnly){const stop=observeVisibleRefresh(retry,{interval:FREE_IDLE_MS,minimum:FREE_FOCUS_MS,enabled:()=>!!store.uid||store.getSnapshot().storageError});return()=>{stop();store.stop();window.removeEventListener('storage',change)}}
   window.addEventListener('focus',retry);window.addEventListener('online',retry)
   const timer=window.setInterval(()=>{if(document.visibilityState==='visible'&&(store.uid||store.getSnapshot().storageError))retry()},30000)
   return()=>{store.stop();window.clearInterval(timer);window.removeEventListener('focus',retry);window.removeEventListener('online',retry);window.removeEventListener('storage',change)}
 },[store,account.browserOnly])
 return <Context.Provider value={{...account,store,snapshot,cloud,cloudSnapshot}}>{children}</Context.Provider>
}
export function useWorkspace(){const value=useContext(Context);if(!value)throw Error('WorkspaceProvider required');return value}

