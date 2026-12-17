import {matches,stats} from './model'
import type {Filters,SheetModule,SheetState} from './model'

export function isRoadmapFiltered(filters:Filters){
 return filters.query.trim()!==''||filters.module!=='all'||filters.level!=='all'||filters.status!=='all'
}

/** Preserve original row identity and whole-module progress while filtering displayed rows. */
export function roadmapView(sheet:SheetModule[],filters:Filters,state:SheetState){
 const all=sheet.flatMap(m=>m.rows)
 const filtered=isRoadmapFiltered(filters)
 const totals=stats(all,state)
 const next=all.find(r=>r.problemId&&!state[r.key]?.done)
 const modules=sheet.map(m=>{
   const summary=stats(m.rows,state)
   const groups=m.groups.map(g=>({
     ...g,summary:stats(g.rows,state),
     rows:g.rows.filter(r=>matches(r,m.module,filters,state)),
   })).filter(g=>g.rows.length>0)
   const shownCount=groups.reduce((n,g)=>n+g.rows.length,0)
   return {...m,summary,groups,shownCount}
 })
 const visible=modules.filter(m=>!filtered||m.groups.length>0)
 return {
   filtered,totals,next,visible,
   visibleCount:visible.reduce((n,m)=>n+m.shownCount,0),
   completedModules:modules.filter(m=>m.summary.total>0&&m.summary.done===m.summary.total).length,
 }
}
