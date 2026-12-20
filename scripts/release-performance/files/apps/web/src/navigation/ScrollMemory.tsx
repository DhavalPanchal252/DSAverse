import { useLocation } from 'react-router'
import { destination, rememberArena, rememberPage } from './resume'
import { hasProblem } from '../arena/problem-index'
import { useLayoutEffect,useRef,useState } from 'react'
import type { ComponentPropsWithoutRef } from 'react'
import { clampPosition,isPosition,navigationMemory,shouldRestore,windowKey } from './session'

/** Key this component by pathname. Query-only changes (e.g. lesson tabs) retain their existing behavior. */
export function RouteScroll({path,action}:{path:string;action:string}){
 const {search,state}=useLocation()
 useLayoutEffect(()=>{
   if(path==='/playground'){
     // The lazy Monaco bundle can take longer than a quick round trip to another page.
     const params=new URLSearchParams(search)
     const requested=params.get('problem')
     if(!params.get('source')&&(requested===null||hasProblem(requested)))rememberArena(requested??'playground',false)
   }else rememberPage(path,search)
 },[path,search])
 const scoped=path==='/playground'||path==='/visualize'
 const scope=scoped?destination(path,search)?.href??path:path
 return <WindowPosition key={scope} path={scope} restore={scoped||state?.resume===true||shouldRestore(path,action)}/>
}

function WindowPosition({path,restore}:{path:string;restore:boolean}){
 const [arrival]=useState(()=>({path,restore}))
 useLayoutEffect(()=>{
  const memory=navigationMemory(),key=windowKey(arrival.path)
  const target=arrival.restore?memory.read(key,{x:0,y:0},isPosition):{x:0,y:0}
  let last=target,restoring=true,frame=0,timer=0,stable=0,previousHeight=-1
  let started=performance.now()
  const actual=()=>({x:window.scrollX,y:window.scrollY})
  const flush=()=>{window.clearTimeout(timer);memory.write(key,last)}
  const capture=()=>{if(restoring||document.querySelector('#main [data-navigation-loading], #main [data-navigation-error]'))return;last=actual();window.clearTimeout(timer);timer=window.setTimeout(flush,120)}
  const finish=()=>{if(!restoring)return;restoring=false;cancelAnimationFrame(frame);if(!document.querySelector('#main [data-navigation-loading], #main [data-navigation-error]'))last=actual();flush()}
  const apply=()=>{
   if(!restoring)return
   const root=document.scrollingElement??document.documentElement
   const height=root.scrollHeight-window.innerHeight,width=root.scrollWidth-window.innerWidth
   const failed=!!document.querySelector('#main [data-navigation-error]')
   if(failed){cancelAnimationFrame(frame);return}
   const pending=!!document.querySelector('#main [data-navigation-loading]')
   if(pending){started=performance.now();frame=requestAnimationFrame(apply);return}
   const waiting=document.fonts?.status==='loading'
   const position=clampPosition(target,width,height)
   if(!waiting||!target.y||performance.now()-started>=4000){
    window.scrollTo({left:position.x,top:position.y,behavior:'instant'})
    stable=height===previousHeight?stable+1:0
    previousHeight=height
   }
   if((!waiting&&stable>=2&&(position.y===target.y||stable>=5))||performance.now()-started>=4000){finish();return}
   frame=requestAnimationFrame(apply)
  }
  const cancelOnKey=(event:KeyboardEvent)=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key))finish()}
  const hide=()=>{if(!restoring&&!document.querySelector('#main [data-navigation-loading], #main [data-navigation-error]'))last=actual();flush()}
  window.addEventListener('scroll',capture,{passive:true})
  window.addEventListener('pagehide',hide)
  window.addEventListener('wheel',finish,{passive:true})
  window.addEventListener('touchstart',finish,{passive:true})
  window.addEventListener('pointerdown',finish,{passive:true})
  window.addEventListener('keydown',cancelOnKey)
  apply()
  return()=>{
   cancelAnimationFrame(frame);flush()
   window.removeEventListener('scroll',capture);window.removeEventListener('pagehide',hide)
   window.removeEventListener('wheel',finish);window.removeEventListener('touchstart',finish);window.removeEventListener('pointerdown',finish);window.removeEventListener('keydown',cancelOnKey)
  }
 },[arrival])
 return null
}

/** Restore independent horizontal and vertical scroll for a list's own overflow container. */
export function RememberedRegion({memoryKey,open=true,verticalOnly=false,legacyMemoryKey,children,...props}:ComponentPropsWithoutRef<'div'>&{memoryKey:string;open?:boolean;verticalOnly?:boolean;legacyMemoryKey?:string}){
 const ref=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  const el=ref.current;if(!el||!open)return
  const memory=navigationMemory(),key='region:'+memoryKey
  const fallback=legacyMemoryKey?memory.read('region:'+legacyMemoryKey,{x:0,y:0},isPosition):{x:0,y:0}
  const stored=memory.read(key,fallback,isPosition)
  const target=verticalOnly?{x:0,y:stored.y}:stored
  const actual=()=>({x:verticalOnly?0:el.scrollLeft,y:el.scrollTop})
  let last=target,timer=0
  const flush=()=>{window.clearTimeout(timer);memory.write(key,last)}
  const position=clampPosition(target,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight)
  el.scrollLeft=position.x;el.scrollTop=position.y;last=actual()
  if(legacyMemoryKey)memory.write(key,last)
  const capture=()=>{if(!el.clientHeight||!el.clientWidth)return;if(verticalOnly&&el.scrollLeft!==0)el.scrollLeft=0;last=actual();window.clearTimeout(timer);timer=window.setTimeout(flush,120)}
  const hide=()=>{if(el.clientHeight&&el.clientWidth)last=actual();flush()}
  el.addEventListener('scroll',capture,{passive:true});window.addEventListener('pagehide',hide)
  return()=>{el.removeEventListener('scroll',capture);window.removeEventListener('pagehide',hide);flush()}
 },[memoryKey,open,verticalOnly,legacyMemoryKey])
 return <div {...props} ref={ref}>{children}</div>
}
