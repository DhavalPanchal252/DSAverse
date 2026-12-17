import type { SheetModule, SheetState } from '../roadmap/model'

/** Derive all Overview metrics from the same stable-key checklist as the Roadmap. */
export function overviewModel(sheet:SheetModule[],state:SheetState){
 const curriculum=sheet.map(({module,rows})=>({
   slug:module.slug,title:module.title,level:module.level,
   total:rows.length,done:rows.filter(r=>state[r.key]?.done===true).length,
 }))
 const rows=sheet.flatMap(m=>m.rows)
 const next=rows.find(r=>r.problemId&&!state[r.key]?.done)
 const total=rows.length,done=rows.filter(r=>state[r.key]?.done===true).length
 const percent=total?100*done/total:0
 const nextModule=curriculum.find(m=>m.slug===next?.module)
 const index=curriculum.findIndex(m=>m.slug===next?.module)
 const start=Math.max(0,Math.min(index-1,curriculum.length-6))
 return {
   total,done,percent,next,nextModule,curriculum,
   path:curriculum.slice(start,start+6),
   completeModules:curriculum.filter(m=>m.total>0&&m.done===m.total).length,
   bookmarks:rows.filter(r=>state[r.key]?.bookmark===true).length,
   notes:rows.filter(r=>Boolean(state[r.key]?.note?.trim())).length,
 }
}
export function formatCompletion(percent:number){
 if(percent>0&&percent<1)return '<1%'
 return Math.floor(Math.max(0,Math.min(100,percent)))+'%'
}
export function searchProblems(sheet:SheetModule[],query:string,limit=10){
 const q=query.trim().toLocaleLowerCase()
 if(!q)return []
 const tokens=q.split(/\s+/)
 return sheet.flatMap(m=>m.rows.filter(r=>r.problemId).map(r=>({id:r.problemId!,title:r.title,module:m.module.title,level:r.level})))
   .filter(r=>tokens.every(t=>(r.title+' '+r.module).toLocaleLowerCase().includes(t)))
   .sort((a,b)=>Number(b.title.toLocaleLowerCase().startsWith(q))-Number(a.title.toLocaleLowerCase().startsWith(q)))
   .slice(0,limit)
}
