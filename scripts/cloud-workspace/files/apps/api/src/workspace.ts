import { isEvent, parseChanges, validKey, validRevision, PAGE_SIZE } from '../../web/src/cloud/protocol.ts'
import type { Change,Item,Summary } from '../../web/src/cloud/protocol.ts'
import type { Database,Statement } from './account.ts'
type Row={item_key:string;revision:number;value:string}
const item=(r:Row):Item=>({key:r.item_key,revision:r.revision,value:JSON.parse(r.value)})
export async function readWorkspace(db:Database,user:string,key:string){
 const row=await db.prepare('SELECT item_key,revision,value FROM workspace_items WHERE user_id=? AND item_key=?').bind(user,key).first<Row>()
 return row?item(row):null
}
export async function pageWorkspace(db:Database,user:string,after:number,full=false){
 if(full){
  // Keep export pages bounded by actual UTF-8 payload size as well as item count.
  const {results}=await db.prepare('WITH page AS (SELECT item_key,revision,value FROM workspace_items WHERE user_id=? AND revision>? ORDER BY revision LIMIT ?), sized AS (SELECT *,sum(length(CAST(value AS BLOB))) OVER (ORDER BY revision) AS bytes FROM page) SELECT item_key,revision,value FROM sized WHERE bytes<=1200000 ORDER BY revision').bind(user,after,PAGE_SIZE).all<Row>()
  const items=results.map(item)
  return {items,next:items.at(-1)?.revision??after,more:items.length>0}
 }
 const clock=await db.prepare('SELECT revision FROM workspace_clock WHERE user_id=?').bind(user).first<{revision:number}>()
 if(after>(clock?.revision??0))return {items:[],next:0,more:false,reset:true}

 const {results}=await db.prepare('SELECT item_key,revision,CASE WHEN event_day IS NOT NULL OR item_key=\'goal\' THEN value ELSE NULL END AS value FROM workspace_items WHERE user_id=? AND revision>? ORDER BY revision LIMIT ?').bind(user,after,PAGE_SIZE).all<Row>()
 const items:Summary[]=results.map(r=>r.value===null?{key:r.item_key,revision:r.revision}:item(r))
 return {items,next:items.at(-1)?.revision??after,more:items.length===PAGE_SIZE}
}
// A transaction increments a server-owned revision and applies an insert/CAS. A retry
// can never replace a newer edit: the old base revision will no longer match.
export async function applyWorkspace(db:Database,user:string,changes:Change[]){
 const statements:Statement[]=[]
 if(changes.some(c=>isEvent(c.key))){
  // Retain current review schedules and bound recent non-current history. A small
  // UTC grace covers local calendar-day differences. Never delete current reviews.
  const cutoff=new Date(Date.now()-367*86400000).toISOString().slice(0,10)
  const disposable="(review_problem IS NULL OR EXISTS(SELECT 1 FROM workspace_items newer WHERE newer.user_id=workspace_items.user_id AND newer.review_problem=workspace_items.review_problem AND newer.event_day>workspace_items.event_day))"
  statements.push(db.prepare('DELETE FROM workspace_items WHERE user_id=? AND event_day<? AND '+disposable).bind(user,cutoff))
  statements.push(db.prepare('DELETE FROM workspace_items WHERE user_id=? AND item_key IN (SELECT item_key FROM workspace_items WHERE user_id=? AND event_day IS NOT NULL AND '+disposable+' ORDER BY event_day DESC,revision DESC LIMIT -1 OFFSET 8000)').bind(user,user))
 }
 for(const c of changes){
  const value=JSON.stringify(c.value)
  const e=isEvent(c.key)?c.value as {day:string;kind:string;problem:string|null}:null
  statements.push(db.prepare('INSERT INTO workspace_clock(user_id,revision) VALUES(?,1) ON CONFLICT(user_id) DO UPDATE SET revision=revision+1').bind(user))
  if(c.base===0){
   statements.push(db.prepare('INSERT INTO workspace_items(user_id,item_key,revision,value,event_day,review_problem) SELECT ?,?,revision,?,?,? FROM workspace_clock WHERE user_id=? ON CONFLICT(user_id,item_key) DO NOTHING').bind(user,c.key,value,e?.day??null,e?.kind==='review'?e.problem:null,user))
  }else{
   statements.push(db.prepare('UPDATE workspace_items SET revision=(SELECT revision FROM workspace_clock WHERE user_id=?),value=? WHERE user_id=? AND item_key=? AND revision=? AND event_day IS NULL').bind(user,value,user,c.key,c.base))
  }
 }
 await db.batch(statements)
 const {results}=await db.prepare('SELECT item_key,revision,value FROM workspace_items WHERE user_id=? AND item_key IN ('+changes.map(()=>'?').join(',')+')').bind(user,...changes.map(c=>c.key)).all<Row>()
 return results.map(item)
}
export async function workspaceApi(req:Request,db:Database,user:string,readJson:(req:Request,max?:number)=>Promise<unknown>,json:(data:unknown,status?:number)=>Response){
 const url=new URL(req.url)
 if(req.method==='GET'){
  if(url.searchParams.has('key')){
   const key=url.searchParams.get('key')
   if(!validKey(key))return json({error:'Invalid item key'},400)
   return json({item:await readWorkspace(db,user,key)})
  }
  const raw=url.searchParams.get('after')??'0',after=Number(raw)
  if(!/^\d+$/.test(raw)||!validRevision(after))return json({error:'Invalid cursor'},400)
  return json(await pageWorkspace(db,user,after,url.searchParams.get('export')==='1'))
 }
 if(req.method==='PATCH'){
  let changes:Change[]|null
  try{changes=parseChanges(await readJson(req,1_500_000))}catch{return json({error:'Invalid workspace payload'},400)}
  if(!changes)return json({error:'Invalid workspace payload'},400)
  try{return json({items:await applyWorkspace(db,user,changes)})}catch(e){
   if(e instanceof Error&&/workspace (document|event) quota/.test(e.message))return json({error:'Cloud storage limit reached. Local data retained.'},507)
   throw e
  }
 }
 return json({error:'Method not allowed'},405)
}
