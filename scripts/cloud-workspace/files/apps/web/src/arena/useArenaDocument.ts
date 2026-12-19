import { announceDirty,CLOUD_APPLIED } from '../cloud/keys'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { local } from './arena-runtime'

type Document<T> = { value: T; saved: boolean; base: string | null | undefined; conflict: boolean }
const pending = new Map<string, Document<unknown>>()
function raw(key: string) {
  try {
    return local()?.getItem(key)
  } catch {
    return undefined
  }
}
function warn(event: BeforeUnloadEvent) {
  event.preventDefault()
  event.returnValue = true
}
function stash<T>(key: string, doc: Document<T>) {
  pending.delete(key)
  if (!doc.saved) pending.set(key, doc)
  if (pending.size) window.addEventListener('beforeunload', warn)
  else window.removeEventListener('beforeunload', warn)
}

// Keep a rejected edit in this tab. A later keystroke must never silently overwrite
// the version already saved by another tab.
export function useArenaDocument<T>(
  key: string,
  read: () => { value: T; saved: boolean },
  write: (value: T) => boolean,
) {
  function load(): Document<T> {
    const base = raw(key)
    return { ...read(), base, conflict: false }
  }
  const [doc, setDoc] = useState<Document<T>>(() => (pending.get(key) as Document<T> | undefined) ?? load())
  const current = useRef(doc)
  const reader=useRef(read)
  useLayoutEffect(()=>{reader.current=read},[read])
  function commit(next: Document<T>) {
    current.current = next
    stash(key, next)
    setDoc(next)
  }
  function edit(value: T, force = false) {
    const base = current.current.base
    const latest = raw(key)
    const conflict = !force && latest !== undefined && latest !== base
    const saved = !conflict && write(value)
    commit({ value, saved, conflict, base: saved ? raw(key) : base })
    if(saved)announceDirty()
  }
  function reload() {
    const next = load()
    if (next.saved) commit(next)
  }
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key !== key && event.key !== null) return
      const old = current.current
      if (raw(key) === old.base) return
      const changed = { ...old, saved: false, conflict: true }
      current.current = changed
      stash(key, changed)
      setDoc(changed)
    }
    const applied=(event:Event)=>{
      if((event as CustomEvent<string>).detail!==key)return
      const old=current.current
      if(raw(key)===old.base)return
      if(old.saved&&!old.conflict){const next={...reader.current(),base:raw(key),conflict:false};if(next.saved){current.current=next;stash(key,next);setDoc(next);return}}
      const changed={...old,saved:false,conflict:true};current.current=changed;stash(key,changed);setDoc(changed)
    }
    window.addEventListener('storage', sync)
    window.addEventListener(CLOUD_APPLIED,applied)
    return () => {window.removeEventListener('storage', sync);window.removeEventListener(CLOUD_APPLIED,applied)}
  }, [key])
  return { ...doc, edit, reload, overwrite: () => edit(current.current.value, true) }
}
