import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { ProgressStore } from './progress'
import type { ProgressSnapshot } from './progress'
type User={id:string;login:string}
type Session={user:User|null;configured:boolean;status:'loading'|'ready'|'unavailable'}
type Account=Session&{refresh:()=>Promise<void>;logout:()=>Promise<void>}
type Workspace=Account&{store:ProgressStore;snapshot:ProgressSnapshot}
const Context=createContext<Workspace|null>(null)
function storage():Storage{
 try{return window.localStorage}catch{
   // Preserve the live session when storage is denied; ProgressStore reports failures.
   return {get length():number{throw Error('Storage unavailable')},clear(){throw Error('Storage unavailable')},getItem(){throw Error('Storage unavailable')},key(){throw Error('Storage unavailable')},removeItem(){throw Error('Storage unavailable')},setItem(){throw Error('Storage unavailable')}}
 }
}
export function WorkspaceProvider({children}:{children:ReactNode}){
 const [session,setSession]=useState<Session>({user:null,configured:false,status:'loading'})
 const account=useMemo(()=>{
   let generation=0
   return {
     refresh:async()=>{
       const turn=++generation
       try{
         const r=await fetch('/api/auth/session',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(8000)})
         if(!r.ok)throw Error('Session unavailable')
         const d=await r.json()
         if(d.user!==null&&(!d.user||typeof d.user.id!=='string'||!/^gh:\d+$/.test(d.user.id)||typeof d.user.login!=='string'))throw Error('Invalid session')
         if(turn===generation)setSession({user:d.user,configured:d.configured===true,status:'ready'})
       }catch{if(turn===generation)setSession(s=>({...s,status:'unavailable'}))}
     },
     logout:async(user:User)=>{
       ++generation
       const res=await fetch('/api/auth/logout',{method:'POST',credentials:'same-origin',headers:{'X-DSAverse-User':user.id},signal:AbortSignal.timeout(8000)})
       if(res.status===401||res.status===409){await account.refresh();return}
       if(!res.ok)throw Error('Could not sign out. Try again.')
       setSession(s=>({...s,user:null,status:'ready'}))
       try{localStorage.removeItem('dsaverse:cloud-cache:v1:'+user.id);localStorage.setItem('dsaverse:session-changed',crypto.randomUUID())}catch{/* account outbox remains */}
     }
   }
 },[])
 useEffect(()=>{void account.refresh();const onFocus=()=>void account.refresh();const changed=(e:StorageEvent)=>{if(e.key==='dsaverse:session-changed')onFocus()};window.addEventListener('focus',onFocus);window.addEventListener('online',onFocus);window.addEventListener('storage',changed);return()=>{window.removeEventListener('focus',onFocus);window.removeEventListener('online',onFocus);window.removeEventListener('storage',changed)}},[account])
 const value:Account={...session,refresh:account.refresh,logout:async()=>{if(session.user)await account.logout(session.user)}}
 return <Scoped key={session.user?.id??'guest'} account={value}>{children}</Scoped>
}
function Scoped({account,children}:{account:Account;children:ReactNode}){
 const [store]=useState(()=>new ProgressStore(account.user?.id??null,storage(),window.fetch.bind(window),()=>void account.refresh()))
 const snapshot=useSyncExternalStore(store.subscribe,store.getSnapshot,store.getSnapshot)
 useEffect(()=>{
   store.start()
   const retry=()=>{if(store.uid)void store.sync();else store.refreshFromStorage()}
   const change=(e:StorageEvent)=>{if(!e.key||e.key.startsWith('dsaverse:outbox:v1:')||e.key.startsWith('dsaverse:cloud-cache:v1:')||e.key==='dsaverse:sheet:v1:guest')store.refreshFromStorage()}
   window.addEventListener('focus',retry);window.addEventListener('online',retry);window.addEventListener('storage',change)
   const timer=window.setInterval(()=>{if(document.visibilityState==='visible'&&store.getSnapshot().pending)retry()},15000)
   return()=>{store.stop();window.clearInterval(timer);window.removeEventListener('focus',retry);window.removeEventListener('online',retry);window.removeEventListener('storage',change)}
 },[store])
 return <Context.Provider value={{...account,store,snapshot}}>{children}</Context.Provider>
}
export function useWorkspace(){const value=useContext(Context);if(!value)throw Error('WorkspaceProvider required');return value}
