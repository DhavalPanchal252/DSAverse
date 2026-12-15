import {readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync} from 'node:fs'
import {resolve,dirname,basename} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..')
const src=resolve(root,'apps/web/src'), files=resolve(root,'scripts/problem-content/files')
const read=p=>readFileSync(p,'utf8').replace(/\r\n/g,'\n')
const replace=(s,from,to)=>{if(!s.includes(from))throw Error('Expected source anchor not found: '+from.slice(0,100)+'. No files changed; use the manual integration notes.');return s.replace(from,to)}
const arenaPath=resolve(src,'arena/CodingArena.tsx'),libPath=resolve(src,'SourceLibrary.tsx'),problemsPath=resolve(src,'arena/problems.ts'),testPath=resolve(root,'scripts/compiler/arena.test.mjs')
const arena=read(arenaPath),lib=read(libPath),prob=read(problemsPath),test=read(testPath)
if(arena.includes('import { ProblemGuide }')||lib.includes('import { ProblemBank'))throw Error('Content patch already applied or partially applied. Restore the backup before reinstalling.')
const expected=read(resolve(files,'previous-problems.sha256')).trim()
if(createHash('sha256').update(prob).digest('hex')!==expected)throw Error('Existing problems.ts differs from the known milestone version. No changes made; merge the bank manually.')
let nextArena=replace(arena,"import type { Problem } from './problems'","import type { Problem } from './problems'\nimport { ProblemGuide } from './ProblemGuide'")
const start=nextArena.indexOf('{problem?<><h3>Problem</h3>'),end=nextArena.indexOf(':<p>{sourcePath?',start)
if(start<0||end<0)throw Error('Arena statement block not recognized. No files changed.')
nextArena=nextArena.slice(0,start)+'{problem?<ProblemGuide key={problem.id} problem={problem} onInput={setInput} busy={busy}/>'+nextArena.slice(end)
nextArena=replace(nextArena,'{problems.map(p=><Link','<div className="guide-workspaces">{problems.map(p=><Link')
nextArena=replace(nextArena,'<small>{p.level}</small></Link>)}<Link','<small>{p.level}</small></Link>)}</div><Link')
let nextLib=replace(lib,"import { pilotLessons } from './pilotLessons'","import { pilotLessons } from './pilotLessons'\nimport { ProblemBank, ProblemGuide } from './arena/ProblemGuide'\nimport { problemForSource } from './arena/problems'")
nextLib=replace(nextLib,'export function SourceLibrary({module}:{module?:string})','function RawSourceLibrary({module}:{module?:string})')
nextLib=replace(nextLib,'function CodeViewer({entry}', 'export function SourceLibrary({module}:{module?:string}){return <><ProblemBank key={module??\'all\'} module={module}/><RawSourceLibrary key={module??\'all\'} module={module}/></>}\nfunction CodeViewer({entry}')
nextLib=replace(nextLib,"{pilotLessons[item.path]?'Lesson notes':'Original source'}","{problemForSource(item.path)?'Complete practice':pilotLessons[item.path]?'Lesson notes':'Original source'}")
nextLib=replace(nextLib,"filter==='notes'?!!pilotLessons[e.path]","filter==='notes'?!!problemForSource(e.path)||!!pilotLessons[e.path]")
nextLib=replace(nextLib,'With lesson notes','With learning content')
nextLib=replace(nextLib,'note=pilotLessons[item.path],index=', 'note=pilotLessons[item.path],practice=problemForSource(item.path),index=')
nextLib=replace(nextLib,"{note?'PILOT LESSON':'SOURCE REFERENCE'}","{practice?'LEARNING PROBLEM':note?'PILOT LESSON':'SOURCE REFERENCE'}")
nextLib=replace(nextLib,'{note?.title??item.title}</h1>','{practice?.title??note?.title??item.title}</h1>')
nextLib=replace(nextLib,'<div className="lesson-notes panel">{note?', '<div className="lesson-notes panel">{practice?<><ProblemGuide key={practice.id} problem={practice}/><p className="muted">The original repository code is shown separately. The practice contract and corrected solution may differ from its exact input/output behavior.</p></>:note?')
// Existing compiler test deliberately covers the original three reference algorithms; new content suite covers the full bank.
const nextTest=replace(test,'for(const p of problems){','for(const p of problems.filter(p=>Object.hasOwn(reference,p.id))){')
const targets=[[arenaPath,nextArena],[libPath,nextLib],[problemsPath,read(resolve(files,'problems.ts'))],[testPath,nextTest],[resolve(src,'arena/ProblemGuide.tsx'),read(resolve(files,'ProblemGuide.tsx'))],[resolve(src,'arena/problem-guide.css'),read(resolve(files,'problem-guide.css'))]]
const backup=resolve(root,'..',basename(root)+'-content-patch-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
mkdirSync(backup,{recursive:true})
for(const [path] of targets)if(existsSync(path)){const rel=path.slice(root.length+1);const dest=resolve(backup,rel);mkdirSync(dirname(dest),{recursive:true});copyFileSync(path,dest)}
for(const [path,data] of targets){mkdirSync(dirname(path),{recursive:true});writeFileSync(path,data)}
console.log('Installed complete practice problem bank. Backup: '+backup)
