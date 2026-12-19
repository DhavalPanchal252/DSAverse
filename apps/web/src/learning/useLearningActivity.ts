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
    update()
    window.addEventListener('storage',onStorage);window.addEventListener('focus',update)
    document.addEventListener('visibilitychange',update)
    // Recompute due dates and streaks across local midnight or a timezone change.
    const timer=window.setInterval(()=>{if(store.getSnapshot().today!==localDay()||store.getSnapshot().storageError)update()},30000)
    return()=>{window.clearInterval(timer);window.removeEventListener('storage',onStorage);window.removeEventListener('focus',update);document.removeEventListener('visibilitychange',update)}
  },[scope,store])
  return {scope,store,snapshot,ready:status!=='loading'}
}
