import { useState } from 'react'
import type { ProgressStore } from './progress'
type Version={id:number;row_key:string;note:string;replaced_at:number}
function valid(v:unknown):v is Version{
 if(!v||typeof v!=='object')return false
 const a=v as Version
 return Number.isSafeInteger(a.id)&&a.id>0&&typeof a.row_key==='string'&&a.row_key.length<1000&&typeof a.note==='string'&&a.note.length<=4000&&Number.isFinite(a.replaced_at)
}
export function NoteRecovery({uid,store,titles}:{uid:string;store:ProgressStore;titles:Map<string,string>}){
 const [rows,setRows]=useState<Version[]>([]),[next,setNext]=useState<number|null>(null),[loaded,setLoaded]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
 async function load(before?:number){
  setBusy(true);setMessage('')
  try{
   const response=await fetch('/api/progress/notes/history'+(before?'?before='+before:''),{headers:{'X-DSAverse-User':uid},credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000)})
   if(!response.ok)throw Error('Note history unavailable. Check your connection and database migration.')
   const result=await response.json()
   if(!Array.isArray(result.rows)||result.rows.length>20||!result.rows.every(valid)||!(result.next===null||Number.isSafeInteger(result.next)&&result.next>0))throw Error('Invalid history response.')
   setRows(result.rows);setNext(result.next);setLoaded(true)
  }catch(e){setMessage(e instanceof Error?e.message:'Note history unavailable.')}finally{setBusy(false)}
 }
 return <section className="panel account-panel"><h2>Note recovery</h2><p>When a synced note is replaced or cleared, its previous text is retained for recovery. Independent checklist fields still merge normally.</p><div className="actions"><button className="btn secondary" disabled={busy} onClick={()=>void load()}>{loaded?'Refresh recent versions':'Load previous notes'}</button>{next&&<button className="btn secondary" disabled={busy} onClick={()=>void load(next)}>Older versions</button>}</div>{loaded&&rows.length===0&&<p className="muted">No previous versions recorded.</p>}{rows.map(v=><details className="account-note-version" key={v.id}><summary>{titles.get(v.row_key)??v.row_key} · {new Date(v.replaced_at).toLocaleString()}</summary><pre>{v.note}</pre><button className="btn secondary" disabled={!titles.has(v.row_key)} onClick={()=>{if(window.confirm('Restore this note as a new edit? The current synced note will remain recoverable.')){store.change(v.row_key,{note:v.note});setMessage('Note restoration queued.')}}}>Restore this note</button></details>)}{message&&<p role="status">{message}</p>}</section>
}
