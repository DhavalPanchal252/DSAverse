import { useMemo } from 'react'
import { useCatalog } from './catalog'
import { buildSheet, stats } from './roadmap/model'
import { useWorkspace } from './account/Workspace'
export function useLearning(){
 const {snapshot}=useWorkspace();const {data,error}=useCatalog()
 const sheet=useMemo(()=>buildSheet(data?.items??[]),[data]);const rows=sheet.flatMap(m=>m.rows)
 const {state,storageError}=snapshot
 return {sheet,rows,state,total:stats(rows,state),loading:!data&&!error,error,storageError,snapshot}
}
