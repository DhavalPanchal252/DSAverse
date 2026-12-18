import { useLayoutEffect,useState } from 'react'
import { navigationMemory } from './session'

/** The key must remain stable for this component mount (key the caller for distinct contexts). */
export function useSessionState<T>(key:string,fallback:T,valid:(value:unknown)=>value is T){
 const [value,setValue]=useState<T>(()=>navigationMemory().read(key,fallback,valid))
 useLayoutEffect(()=>{navigationMemory().write(key,value)},[key,value])
 return [value,setValue] as const
}
