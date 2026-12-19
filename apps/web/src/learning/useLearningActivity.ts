import { CLOUD_APPLIED } from '../cloud/keys'
import { useEffect, useSyncExternalStore } from 'react'
import { useWorkspace } from '../account/Workspace'
import { localDay } from './model'
import { learningPrefix, learningStore, scopeFor } from './storage'

export function useLearningActivity(){
  const {user,status}=useWorkspace()
  const scope=scopeFor(user?.id??null),store=learningStore(scope)
  const snapshot=useSyncExternalStore(store.subscribe,store.getSnapshot,store.getSnapshot)
  useEffect(()=>{
    const update=()=>store.refresh()
    const onStorage=(e:StorageEvent)=>{if(e.key===null||e.key.startsWith(learningPrefix(scope)))update()}
    let appliedTimer:ReturnType<typeof setTimeout>|undefined
    const onApplied=(e:Event)=>{if(typeof (e as CustomEvent).detail==='string'&&(e as CustomEvent<string>).detail.startsWith(learningPrefix(scope))){clearTimeout(appliedTimer);appliedTimer=setTimeout(update,60)}}
    update()
    window.addEventListener(CLOUD_APPLIED,onApplied)
    window.addEventListener('storage',onStorage);window.addEventListener('focus',update)
    document.addEventListener('visibilitychange',update)
    // Recompute due dates and streaks across local midnight or a timezone change.
    const timer=window.setInterval(()=>{if(store.getSnapshot().today!==localDay()||store.getSnapshot().storageError)update()},30000)
    return()=>{clearTimeout(appliedTimer);window.removeEventListener(CLOUD_APPLIED,onApplied);window.clearInterval(timer);window.removeEventListener('storage',onStorage);window.removeEventListener('focus',update);document.removeEventListener('visibilitychange',update)}
  },[scope,store])
  return {scope,store,snapshot,ready:status!=='loading'}
}
