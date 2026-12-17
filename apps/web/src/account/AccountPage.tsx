import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { buildSheet, parseState, storageKey } from '../roadmap/model'
import { useCatalog } from '../catalog'
import { guestRows, syncLabel } from './progress'
import { useWorkspace } from './Workspace'
import './account.css'
export function AccountPage(){
 const {user,status,configured,refresh,logout,store,snapshot}=useWorkspace()
 const {data}=useCatalog(),[params]=useSearchParams(),[working,setWorking]=useState(false),[message,setMessage]=useState(''),[failure,setFailure]=useState('')
 const known=useMemo(()=>new Set(buildSheet(data?.items??[]).flatMap(m=>m.rows.map(r=>r.key))),[data])
 const count=(()=>{try{return guestRows(parseState(localStorage.getItem(storageKey(null))),known).length}catch{return 0}})()
 const signOut=async()=>{setWorking(true);setFailure('');try{await logout()}catch(e){setFailure(e instanceof Error?e.message:'Could not sign out.')}finally{setWorking(false)}}
 return <section className="page account-page"><div className="home-heading"><div><h1>Account</h1><p className="lede">Manage your learning workspace and cloud progress.</p></div><Link to="/dashboard" className="btn secondary">My progress ↗</Link></div>
 {params.get('auth')==='failed'&&<div className="panel account-notice" role="alert">GitHub sign-in did not complete. Please try again.</div>}
 {params.get('auth')==='unconfigured'&&<div className="panel account-notice" role="status">GitHub sign-in is not configured yet.</div>}
 <section className="panel account-panel">
   <div className="account-profile"><div className="account-avatar" aria-hidden="true">{user?user.login.slice(0,2).toUpperCase():'G'}</div><div><h2>{user?'@'+user.login:'Guest workspace'}</h2><p className="muted">{user?'Signed in with GitHub':'Study without creating an account.'}</p></div></div>
   {status==='loading'?<p role="status">Checking your session…</p>:status==='unavailable'?<div className="account-notice" role="alert">Could not verify the session. <button className="btn secondary" onClick={()=>void refresh()}>Retry</button></div>:null}
   {!user&&status==='ready'&&(configured?<div className="actions"><a className="btn primary" href="/api/auth/github/start">Continue with GitHub ↗</a><Link className="btn secondary" to="/roadmap">Continue as guest</Link></div>:<p className="muted">Account sign-in is not configured on this server. Guest learning remains available.</p>)}
   {user&&<><div className="account-status"><span className={snapshot.status==='synced'?'account-dot online':'account-dot'}/><strong role="status">{syncLabel(snapshot)}</strong><span className="muted">{snapshot.pending} pending</span></div><div className="actions"><button className="btn secondary" onClick={()=>void store.sync()} disabled={snapshot.status==='syncing'}>Sync now</button><button className="btn secondary" onClick={()=>void signOut()} disabled={working}>{working?'Signing out…':'Sign out'}</button></div>{snapshot.pending>0&&<p className="muted">Pending edits stay on this device for this account after sign-out. Sign in again to send them.</p>}</>}
   {failure&&<p role="alert" className="error">{failure}</p>}
   {snapshot.storageError&&<p role="alert" className="error">Browser storage is unavailable. Unsynced changes may be lost when this page closes.</p>}
 </section>
 {user&&<section className="panel account-panel"><h2>Import guest progress</h2><p>{count} guest lessons have completion, bookmarks or notes on this browser. Import missing cloud rows into your account. Existing cloud rows will not be overwritten; the original guest data stays on this device.</p><div className="actions"><button type="button" className="btn primary" disabled={!count||Boolean(message)||snapshot.pending>0} onClick={()=>{const n=store.importGuest(known);setMessage(n+' guest rows queued for import. Existing cloud rows will be kept.')}}>Import guest progress</button></div>{message&&<p role="status" className="muted">{message}</p>}</section>}
 <section className="panel account-panel"><h2>What is saved?</h2><div className="account-grid"><div><strong>Roadmap checklist</strong><p className="muted">Self-reported completed lessons.</p></div><div><strong>Bookmarks & notes</strong><p className="muted">Personal revision data across signed-in devices.</p></div><div><strong>Guest workspace</strong><p className="muted">Your guest records are stored on this browser, separately from account progress.</p></div></div><p className="muted">GitHub identity is used for sign-in. DSAverse does not ask for your GitHub password or store the GitHub access token.</p></section>
 </section>
}
