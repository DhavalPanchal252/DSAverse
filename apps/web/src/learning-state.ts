import { createContext, useContext, useMemo } from 'react'
import { useCatalog } from './catalog'
import { buildSheet, parseState, stats, storageKey } from './roadmap/model'
export const LearningScope = createContext<string|null>(null)
export function useLearning(){
 const uid=useContext(LearningScope);const {data,error}=useCatalog()
 const sheet=useMemo(()=>buildSheet(data?.items??[]),[data]);const rows=sheet.flatMap(m=>m.rows)
 let state:ReturnType<typeof parseState>={};let storageError=false
 try{state=parseState(localStorage.getItem(storageKey(uid)))}catch{storageError=true}
 return {sheet,rows,state,total:stats(rows,state),loading:!data&&!error,error,storageError}
}
