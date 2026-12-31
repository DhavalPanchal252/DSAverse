import { isAccountId } from '../account/user-id.ts'
import { announceDirty } from '../cloud/keys.ts'
import { DEFAULT_GOAL, eventKey, isActivity, localDay, makeReview, retainedEntries, validGoal } from './model.ts'
import type { Activity, Rating, RecordEntry } from './model.ts'
export type LearningScope = string
export const scopeFor = (uid:string|null):LearningScope => uid&&isAccountId(uid)?uid:'guest'
export const learningPrefix = (scope:LearningScope)=>'dsaverse:learning:v1:'+scope+':'
type StorageAccess = Pick<Storage,'length'|'key'|'getItem'|'setItem'|'removeItem'>
export type LearningSnapshot = {events:Activity[];goal:number;storageError:boolean;today:string}
export function createLearningStore(scope:LearningScope, storage:()=>StorageAccess|undefined, clock=()=>new Date()){
  const prefix=learningPrefix(scope), eventPrefix=prefix+'event:', goalKey=prefix+'goal'
  const listeners=new Set<()=>void>()
  let known=new Map<string,Activity>(), pending=new Map<string,Activity>(), pendingGoal:number|undefined
  let snapshot:LearningSnapshot={events:[],goal:DEFAULT_GOAL,storageError:false,today:localDay(clock())}
  function refresh(){
    const today=localDay(clock())
    let goal=snapshot.goal, error=false
    const records=new Map<string,Activity>()
    try{
      const s=storage();if(!s)throw Error('Storage unavailable')
      const rawGoal=s.getItem(goalKey)
      try{const value=JSON.parse(rawGoal??'null');goal=validGoal(value)?value:DEFAULT_GOAL;if(rawGoal!==null&&!validGoal(value))error=true}catch{goal=DEFAULT_GOAL;error=true}
      for(let i=0;i<s.length;i++){
        const key=s.key(i);if(!key?.startsWith(eventPrefix))continue
        const raw=s.getItem(key);if(raw===null)continue
        try{
          if(raw.length>1024){error=true;continue}
          const event:unknown=JSON.parse(raw)
          if(isActivity(event)&&key===eventPrefix+eventKey(event))records.set(key,event);else error=true
        }catch{error=true}
      }
      known=records
      for(const [key,event] of pending){
        // Unique event keys let other tabs write without replacing our unrelated events.
        // A same-day review already recorded in another tab wins over an unsaved duplicate.
        try{if(!known.has(key))s.setItem(key,JSON.stringify(event));known.set(key,known.get(key)??event);pending.delete(key)}catch{error=true}
      }
      if(pendingGoal!==undefined){try{s.setItem(goalKey,JSON.stringify(pendingGoal));goal=pendingGoal;pendingGoal=undefined}catch{error=true}}
      const retained=retainedEntries([...known].map(([key,event])=>({key,event})),today)
      const keys=new Set(retained.map(e=>e.key))
      for(const key of known.keys())if(!keys.has(key)){try{s.removeItem(key);known.delete(key)}catch{error=true}}
    }catch{error=true}
    const merged=new Map([...known,...pending])
    const retained:RecordEntry[]=retainedEntries([...merged].map(([key,event])=>({key,event})),today)
    const retainKeys=new Set(retained.map(e=>e.key))
    for(const key of pending.keys())if(!retainKeys.has(key))pending.delete(key)
    snapshot={events:retained.map(x=>x.event),goal:pendingGoal??goal,storageError:error||pending.size>0||pendingGoal!==undefined,today}
    for(const fn of listeners)fn()
  }
  function add(event:Activity){
    if(!isActivity(event))return false
    const key=eventPrefix+eventKey(event)
    if(snapshot.events.some(e=>eventKey(e)===eventKey(event)))return false
    pending.set(key,event);refresh();announceDirty()
    return true
  }
  function rate(problem:string,rating:Rating){
    refresh()
    const event=makeReview(snapshot.events,problem,rating,clock())
    if(!event)return false
    return add(event)
  }
  function setGoal(value:number){if(validGoal(value)){pendingGoal=value;refresh();announceDirty()}}
  refresh()
  return {refresh,add,rate,setGoal,getSnapshot:()=>snapshot,subscribe(fn:()=>void){listeners.add(fn);return()=>{listeners.delete(fn)}}}
}
export type LearningStore=ReturnType<typeof createLearningStore>
const stores=new Map<LearningScope,LearningStore>()
export function learningStore(scope:LearningScope){
  let store=stores.get(scope)
  if(!store){store=createLearningStore(scope,()=>{try{return window.localStorage}catch{return undefined}});stores.set(scope,store)}
  return store
}
export function recordCompleted(scope:LearningScope,problem:string){
  const now=new Date()
  learningStore(scope).add({kind:'complete',problem,at:now.getTime(),day:localDay(now)})
}
