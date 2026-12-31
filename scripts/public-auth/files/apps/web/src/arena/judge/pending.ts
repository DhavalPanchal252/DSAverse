import { isAccountId } from '../../account/user-id.ts'
import {MAX_SOURCE,problemId,sourceError,uuid} from './model.ts'
import type {Pending} from './model.ts'
type StorageAccess=Pick<Storage,'length'|'key'|'getItem'|'setItem'|'removeItem'>
export const pendingPrefix='dsaverse:judge:pending:v1:'
const validUser=(s:string)=>isAccountId(s)
const accountPrefix=(user:string)=>pendingPrefix+user+':'
const problemPrefix=(user:string,problem:string)=>accountPrefix(user)+problem+':'
export const pendingKey=(p:Pending)=>problemPrefix(p.userId,p.payload.problemId)+p.payload.requestId
export function parsePending(raw:string|null,user:string,problem:string,key:string):Pending|null{
 if(!raw||raw.length>MAX_SOURCE*6+1024)return null
 try{
  const p=JSON.parse(raw) as Pending
  if(!p||p.userId!==user||!validUser(user)||!problemId(problem)||!Number.isSafeInteger(p.createdAt)||p.createdAt<0||!p.payload||p.payload.problemId!==problem||!uuid(p.payload.requestId)||p.payload.language!=='cpp20'||typeof p.payload.source!=='string'||sourceError(p.payload.source)||pendingKey(p)!==key)return null
  return {userId:user,createdAt:p.createdAt,payload:{requestId:p.payload.requestId,problemId:problem,language:'cpp20',source:p.payload.source}}
 }catch{return null}
}
export function pendingStorage(storage:()=>StorageAccess|undefined,user:string,problem:string){
 const get=()=>{const s=storage();if(!s||!validUser(user)||!problemId(problem))throw Error('Submission recovery storage unavailable');return s}
 function read(){
  const s=get(),prefix=problemPrefix(user,problem),items:Pending[]=[]
  let accountCount=0
  for(let i=0;i<s.length;i++){
   const key=s.key(i);if(!key?.startsWith(accountPrefix(user)))continue
   accountCount++
   if(!key.startsWith(prefix))continue
   const p=parsePending(s.getItem(key),user,problem,key)
   if(!p)throw Error('A saved submission recovery record is invalid. Preserve your drafts; resolve browser storage before submitting.')
   items.push(p)
  }
  return {items:items.sort((a,b)=>a.createdAt-b.createdAt),accountCount}
 }
 function save(p:Pending){
  if(p.userId!==user||p.payload.problemId!==problem||!parsePending(JSON.stringify(p),user,problem,pendingKey(p)))throw Error('Invalid submission snapshot')
  const s=get(),state=read()
  if(state.items.length>0)throw Error('Resolve the pending submission before creating another.')
  if(state.accountCount>=20)throw Error('Resolve saved pending submissions before creating more.')
  const key=pendingKey(p),raw=JSON.stringify(p)
  s.setItem(key,raw)
  if(s.getItem(key)!==raw)throw Error('Could not save the submission snapshot. No submission was sent.')
 }
 function remove(p:Pending){
  const s=get(),key=pendingKey(p),raw=s.getItem(key)
  if(raw!==null){
   const current=parsePending(raw,user,problem,key)
   if(!current||JSON.stringify(current)!==JSON.stringify(p))throw Error('Pending record changed; refresh before discarding.')
   s.removeItem(key);if(s.getItem(key)!==null)throw Error('Could not clear pending recovery record.')
  }
 }
 return {read,save,remove}
}
