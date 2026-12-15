import { modules } from '../curriculum'
import type { SourceEntry } from '../catalog'
import { editorials, problems } from '../arena/problems'
import type { Module } from '../curriculum'
export type SheetRow = {key:string;module:string;group:string;title:string;level:string|null;source:SourceEntry|null;problemId:string|null}
export type SheetGroup = {name:string;rows:SheetRow[]}
export type SheetModule = {module:Module;groups:SheetGroup[];rows:SheetRow[]}
export type RowState = {done?:boolean;bookmark?:boolean;note?:string}
export type SheetState = Record<string,RowState>
export type Filters = {query:string;module:string;level:string;status:string}
const collator = new Intl.Collator('en',{numeric:true,sensitivity:'base'})
function pretty(s:string){return s.replace(/^\d+[_. -]*/,'').replace(/([a-z0-9])([A-Z])/g,'$1 $2').replace(/_/g,' ').trim().replace(/^./,x=>x.toUpperCase())}
function groupFor(e:SourceEntry){
 const dirs=e.path.split('/').slice(1,-1)
 if(dirs.length)return dirs.map(pretty).join(' / ')
 if(e.module==='basics')return /pattern/i.test(e.path)?'Pattern exercises':'Programming fundamentals'
 if(e.module==='sorting')return /recursion/i.test(e.path)?'Recursive sorting':'Sorting algorithms'
 return 'Problems & examples'
}
export function buildSheet(entries:SourceEntry[]):SheetModule[]{
 const known=new Map<string,string>();for(const p of problems){const path=editorials[p.id]?.sourcePath;if(path)known.set(path,p.id)}
 const byId=new Map(problems.map(p=>[p.id,p]));const seenPaths=new Set<string>();const matched=new Set<string>();const rows:SheetRow[]=[]
 for(const e of [...entries].sort((a,b)=>collator.compare(a.path,b.path))){if(seenPaths.has(e.path)||!modules.some(m=>m.slug===e.module))continue;seenPaths.add(e.path);const p=byId.get(known.get(e.path)??'');if(p)matched.add(p.id);rows.push({key:`source:${e.path}`,module:e.module,group:groupFor(e),title:p?.title??e.title,level:p?.level??null,source:e,problemId:p?.id??null})}
 for(const p of problems){const ed=editorials[p.id];if(!ed||matched.has(p.id))continue;rows.push({key:ed.sourcePath?`source:${ed.sourcePath}`:`problem:${p.id}`,module:ed.module,group:ed.sourcePath?'Curated lessons':'Additional practice',title:p.title,level:p.level,source:null,problemId:p.id})}
 return modules.map(module=>{const items=rows.filter(r=>r.module===module.slug);const groups=new Map<string,SheetRow[]>();for(const row of items){const g=groups.get(row.group)??[];g.push(row);groups.set(row.group,g)}return {module,rows:items,groups:[...groups].map(([name,rows])=>({name,rows}))}})
}
export function matches(row:SheetRow,module:Module,filters:Filters,state:SheetState){
 const s=state[row.key];const q=filters.query.trim().toLowerCase();const haystack=`${row.title} ${row.group} ${module.title} ${row.source?.path??''}`.toLowerCase()
 return (!q||q.split(/\s+/).every(w=>haystack.includes(w)))&&(filters.module==='all'||row.module===filters.module)&&(filters.level==='all'||(row.level??'unrated')===filters.level)&& (filters.status==='all'||filters.status==='done'&&!!s?.done||filters.status==='todo'&&!s?.done||filters.status==='bookmarked'&&!!s?.bookmark||filters.status==='ready'&&!!row.problemId||filters.status==='pending'&&!row.problemId)
}
export function stats(rows:SheetRow[],state:SheetState){return {total:rows.length,done:rows.filter(r=>state[r.key]?.done).length,ready:rows.filter(r=>r.problemId).length,bookmarks:rows.filter(r=>state[r.key]?.bookmark).length}}
export function parseState(raw:string|null):SheetState{try{const value:unknown=JSON.parse(raw??'{}');if(!value||typeof value!=='object'||Array.isArray(value))return {};const valid:SheetState={};for(const [key,s] of Object.entries(value)){if(!/^(source:|problem:)/.test(key)||!s||typeof s!=='object')continue;const item=s as RowState;valid[key]={done:item.done===true,bookmark:item.bookmark===true,note:typeof item.note==='string'?item.note.slice(0,4000):''}}return valid}catch{return {}}}
export const storageKey=(uid:string|null)=>`dsaverse:sheet:v1:${uid??'guest'}`
