import {readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync} from 'node:fs'
import {resolve,dirname,basename,relative} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..'),src=resolve(root,'apps/web/src'),files=resolve(root,'scripts/roadmap/files')
const read=p=>readFileSync(p,'utf8').replace(/\r\n/g,'\n');const replace=(s,a,b)=>{if(!s.includes(a))throw Error('Unrecognized source anchor: '+a.slice(0,110)+'. No files written.');return s.replace(a,b)}
const appPath=resolve(src,'App.tsx'),guidePath=resolve(src,'arena/ProblemGuide.tsx'),probPath=resolve(src,'arena/problems.ts');const app=read(appPath),guide=read(guidePath),prob=read(probPath)
if(!prob.includes('export const editorials')||!guide.includes('export function ProblemGuide'))throw Error('Install Milestone 6 before this roadmap update.')
if(app.includes("import { RoadmapSheet"))throw Error('Roadmap patch already installed. No files changed.')
const start=app.indexOf('function Roadmap('),end=app.indexOf('function ModulePage(',start)
if(start<0||end<0)throw Error('Existing Roadmap function not recognized. No files changed.')
let next=app.slice(0,start)+app.slice(end);next=replace(next,"import type { Level, Module } from './curriculum'","import type { Module } from './curriculum'\nimport { RoadmapSheet, RoadmapProblem } from './roadmap/RoadmapSheet'")
const uid=app.includes('function Shell({uid}')?' uid={uid} key={uid??\'guest\'}':''
next=replace(next,'<Route path="/roadmap" element={<Roadmap visited={visited}/>}/>','<Route path="/roadmap" element={<RoadmapSheet'+uid+'/>}/><Route path="/problem/:id" element={<RoadmapProblem/>}/>')
let nextGuide=replace(guide,'{problem,onInput,busy=false}:{problem:Problem;onInput?:(input:string)=>void;busy?:boolean}',"{problem,onInput,busy=false,initialTab='statement'}:{problem:Problem;onInput?:(input:string)=>void;busy?:boolean;initialTab?:'statement'|'hints'|'editorial'}")
nextGuide=replace(nextGuide,"useState<'statement'|'hints'|'editorial'>('statement')","useState<'statement'|'hints'|'editorial'>(initialTab)")
const targets=[[appPath,next],[guidePath,nextGuide],...['RoadmapSheet.tsx','model.ts','sheet.css'].map(name=>[resolve(src,'roadmap',name),read(resolve(files,name))])]
const backup=resolve(root,'..',basename(root)+'-roadmap-backup-'+new Date().toISOString().replace(/[:.]/g,'-'));mkdirSync(backup,{recursive:true});for(const [p] of targets)if(existsSync(p)){const dest=resolve(backup,relative(root,p));mkdirSync(dirname(dest),{recursive:true});copyFileSync(p,dest)}
for(const [p,data] of targets){mkdirSync(dirname(p),{recursive:true});writeFileSync(p,data)}console.log('Roadmap sheet installed. Backup: '+backup)
