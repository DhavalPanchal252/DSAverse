// One visible-only, jittered background cadence. Manual refreshes and durable
// outbox writes are intentionally not governed by this idle refresh scheduler.
export const FREE_IDLE_MS=600000
export const FREE_FOCUS_MS=300000
export type RefreshEvent='timer'|'focus'|'online'|'visibility'
export function refreshGate(minimum:number,now=Date.now){
 let last=now()
 return (event:RefreshEvent,eligible:boolean)=>{
  if(!eligible)return false
  const t=now(),gap=event==='online'?Math.min(minimum,2000):minimum
  if(t-last<gap)return false
  last=t
  return true
 }
}
export function jittered(base:number,random=Math.random){return Math.floor(base*(1+0.2*random()))}
export function observeVisibleRefresh(run:()=>void,options:{interval:number;minimum:number;enabled?:()=>boolean}){
 const gate=refreshGate(options.minimum),eligible=()=>document.visibilityState==='visible'&&navigator.onLine!==false&&(options.enabled?.()??true)
 const fire=(event:RefreshEvent)=>{if(gate(event,eligible()))run()}
 const focus=()=>fire('focus'),online=()=>fire('online'),visibility=()=>fire('visibility')
 let timer:number|undefined
 const schedule=()=>{timer=window.setTimeout(()=>{fire('timer');schedule()},jittered(options.interval))}
 schedule()
 window.addEventListener('focus',focus);window.addEventListener('online',online);document.addEventListener('visibilitychange',visibility)
 return()=>{window.clearTimeout(timer);window.removeEventListener('focus',focus);window.removeEventListener('online',online);document.removeEventListener('visibilitychange',visibility)}
}
