/** Bounded, tab-local UI memory. Never contains account progress or credentials. */
export const navigationStorageKey='dsaverse:navigation:v1'
export const navigationLimit=256
type StorageAccess=Pick<Storage,'getItem'|'setItem'>
type Predicate<T>=(value:unknown)=>value is T
type Position={x:number;y:number}
const scrollKey=(key:string)=>key.startsWith('window:')||key.startsWith('region:')
const validKey=(key:unknown):key is string=>typeof key==='string'&&key.length>0&&key.length<=2048
const validCoordinate=(value:unknown):value is number=>typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=10_000_000
export const isPosition=(v:unknown):v is Position=>!!v&&typeof v==='object'&&validCoordinate((v as Position).x)&&validCoordinate((v as Position).y)
export const isText=(v:unknown):v is string=>typeof v==='string'&&v.length<=2048
export const isPage=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=1&&v<=10000
export const isBoolean=(v:unknown):v is boolean=>typeof v==='boolean'
export const oneOf=(values:readonly string[])=>(v:unknown):v is string=>typeof v==='string'&&values.includes(v)
export const isFlags=(v:unknown):v is Record<string,boolean>=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.entries(v).length<=1024&&Object.entries(v).every(([k,b])=>validKey(k)&&!['__proto__','prototype','constructor'].includes(k)&&typeof b==='boolean')
export const listRoute=(path:string)=>path==='/roadmap'||path==='/practice'||path==='/dashboard'||/^\/learn\/[^/]+$/.test(path)
export const windowKey=(path:string)=>'window:'+path
export const shouldRestore=(path:string,action:string)=>listRoute(path)||action==='POP'
export function clampPosition(p:Position,width:number,height:number):Position{
 return {x:Math.max(0,Math.min(p.x,width)),y:Math.max(0,Math.min(p.y,height))}
}
export function createNavigationMemory(storage?:StorageAccess){
 const entries=new Map<string,unknown>()
 try{
  const raw=storage?.getItem(navigationStorageKey)
  if(raw&&raw.length<=1_000_000){
   const parsed:unknown=JSON.parse(raw)
   if(Array.isArray(parsed))for(const pair of parsed.slice(-navigationLimit))if(Array.isArray(pair)&&pair.length===2&&validKey(pair[0]))entries.set(pair[0],pair[1])
  }
 }catch{/* Corrupt/denied storage is not a navigation blocker. */}
 function read<T>(key:string,fallback:T,valid:Predicate<T>):T{
  const value=entries.get(key)
  return valid(value)?value:fallback
 }
 function write(key:string,value:unknown){
  if(!validKey(key))return
  // Do not fill the cache with untouched scroll containers when Expand all is used.
  if(!entries.has(key)&&scrollKey(key)&&isPosition(value)&&value.x===0&&value.y===0)return
  try{
   if(JSON.stringify(entries.get(key))===JSON.stringify(value))return
   entries.delete(key);entries.set(key,value)
   while(entries.size>navigationLimit){
    const oldestScroll=[...entries.keys()].find(scrollKey)
    entries.delete(oldestScroll??entries.keys().next().value!)
   }
   const raw=JSON.stringify([...entries])
   if(raw.length<=1_000_000)storage?.setItem(navigationStorageKey,raw)
  }catch{/* The in-memory value still survives SPA navigation. */}
 }
 return {read,write}
}
let memory:ReturnType<typeof createNavigationMemory>|undefined
export function navigationMemory(){
 if(!memory){let storage:StorageAccess|undefined;try{storage=window.sessionStorage}catch{/* fallback */}memory=createNavigationMemory(storage)}
 return memory
}
