import { readFileSync } from 'node:fs'
import { resolve, relative, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { pathToFileURL } from 'node:url'

export function auditBuild(dist) {
 const manifest=JSON.parse(readFileSync(resolve(dist,'.vite/manifest.json'),'utf8'))
 const entry='index.html'
 const closure=(key,visited=new Set())=>{
  if(visited.has(key))return visited
  const item=manifest[key]
  if(!item)throw Error('Manifest references missing chunk '+key)
  visited.add(key)
  for(const dep of item.imports??[])closure(dep,visited)
  return visited
 }
 const asset=(path)=>{
  const file=resolve(dist,path),rel=relative(dist,file)
  if(rel.startsWith('..')||isAbsolute(rel))throw Error('Asset outside dist: '+path)
  return readFileSync(file)
 }
 // Verify that every emitted manifest reference exists (including lazy entries).
 for(const item of Object.values(manifest)) {
  for(const f of [item.file,...(item.css??[]),...(item.assets??[])])asset(f)
  for(const dep of [...(item.imports??[]),...(item.dynamicImports??[])])if(!manifest[dep])throw Error('Missing manifest dependency '+dep)
 }
 const initial=[...closure(entry)]
 const files=new Set(initial.flatMap(k=>[manifest[k].file,...(manifest[k].css??[])]))
 const sizes=(suffix)=>[...files].filter(f=>f.endsWith(suffix)).reduce((tot,f)=>{
  const raw=asset(f);return {bytes:tot.bytes+raw.length,gzip:tot.gzip+gzipSync(raw).length}
 },{bytes:0,gzip:0})
 const js=sizes('.js'),css=sizes('.css')
 const initialNames=initial.map(k=>manifest[k].name??k)
 for(const f of files) {
  if(/(?:CodingArena|LessonContent|SourceLibrary|AlgorithmLab|problems-|editor\.worker|compiler\.worker|monaco)/i.test(f))throw Error('Lazy route or editor leaked into initial assets: '+f)
  if(f.endsWith('.js')&&/Read an array and print the sum of all its elements\.|Source-specific analysis|MonacoEnvironment/.test(asset(f).toString()))throw Error('Heavy content leaked into initial JS: '+f)
 }
 for(const key of ['src/arena/CodingArena.tsx','src/roadmap/LessonContent.tsx','src/SourceLibrary.tsx','src/visual/AlgorithmLab.tsx']) {
  if(!manifest[key]?.isDynamicEntry||initial.includes(key))throw Error('Expected independently lazy route '+key)
  closure(key)
 }
 if(js.gzip>180*1024||css.gzip>40*1024)throw Error('Initial compressed payload exceeded budget: '+JSON.stringify({js,css}))
 return {initialNames,files:[...files],js,css,limits:{jsGzip:180*1024,cssGzip:40*1024}}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const dist=process.argv[2]?resolve(process.argv[2]):fileURLToPath(new URL('../../apps/web/dist/',import.meta.url))
 const result=auditBuild(dist)
 console.log(JSON.stringify(result,null,2))
 console.log('Release performance audit passed.')
}
