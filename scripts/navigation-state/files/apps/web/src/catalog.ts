import { useEffect, useState } from 'react'
export type SourceEntry = { id:string; module:string; path:string; title:string; bytes:number; lines:number }
export type Catalog = { version:1; repository:string; commit:string; counts:Record<string,number>; items:SourceEntry[] }
const idPattern=/^[a-f0-9]{24}$/
function isEntry(x:unknown): x is SourceEntry {
 if(!x||typeof x!=='object')return false
 const e=x as Partial<SourceEntry>
 return typeof e.id==='string'&&idPattern.test(e.id)&&typeof e.module==='string'&&typeof e.path==='string'&&typeof e.title==='string'&&typeof e.bytes==='number'&&typeof e.lines==='number'
}
export function isCatalog(x:unknown): x is Catalog {
 if(!x||typeof x!=='object')return false
 const c=x as Partial<Catalog>
 return c.version===1&&c.repository==='https://github.com/DhavalPanchal252/DSA-CPP'&&typeof c.commit==='string'&&/^[a-f0-9]{40,64}$/.test(c.commit)&&!!c.counts&&typeof c.counts==='object'&&Array.isArray(c.items)&&c.items.every(isEntry)
}
let catalogPromise:Promise<Catalog>|undefined
let resolvedCatalog:Catalog|null=null
function loadCatalog(){
 if(!catalogPromise)catalogPromise=fetch('/catalog/index.json').then(async r=>{
  if(!r.ok)throw Error('Catalog is not available')
  const data:unknown=await r.json();if(!isCatalog(data))throw Error('Invalid catalog');resolvedCatalog=data;return data
 }).catch(e=>{catalogPromise=undefined;throw e})
 return catalogPromise
}
export function useCatalog(){
 const [state,setState]=useState<{data:Catalog|null;error:boolean}>(()=>({data:resolvedCatalog,error:false}))
 useEffect(()=>{let active=true;loadCatalog().then(data=>{if(active)setState({data,error:false})}).catch(()=>{if(active)setState({data:null,error:true})});return()=>{active=false}},[])
 return state
}
export const sourceUrl=(id:string)=>`/catalog/sources/${id}.txt`
export const githubUrl=(c:Catalog,e:SourceEntry)=>`${c.repository}/blob/${c.commit}/${e.path.split('/').map(encodeURIComponent).join('/')}`
