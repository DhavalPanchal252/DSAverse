import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, unlinkSync } from 'node:fs'
import { resolve, dirname, basename } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..')
const target='apps/web/src/roadmap',sheet=target+'/RoadmapSheet.tsx',css=target+'/sheet.css'
const files=['ResourceCells.tsx','resource-links.ts','resource-styles.css','link-audit.csv','resources.test.mjs']
const hash=b=>createHash('sha256').update(b).digest('hex')
const manifest=JSON.parse(readFileSync(resolve(here,'manifest.json'),'utf8'))
for(const f of files)if(hash(readFileSync(resolve(here,f)))!==manifest[f])throw Error('Invalid installer payload: '+f+'; no application files changed.')
const registry=resolve(root,'apps/web/src/arena/problems.ts')
if(!existsSync(registry))throw Error('Run this installer inside your DSAverse repository.')
const source=readFileSync(registry,'utf8')
if(!source.includes('// DSAverse: Advanced Strings curriculum v1'))throw Error('Install the verified Advanced Strings Milestone 50 first. No application files changed.')
const {problems}=await import(pathToFileURL(registry).href)
const {resourceLinks}=await import(pathToFileURL(resolve(here,'resource-links.ts')).href)
if(problems.length!==509||new Set(problems.map(p=>p.id)).size!==509||Object.keys(resourceLinks).length!==509||
   problems.some(p=>!Object.hasOwn(resourceLinks,p.id)))throw Error('Expected the matching 509 unique lessons. No application files changed.')
const read=p=>readFileSync(resolve(root,p),'utf8')
const before=read(sheet),oldCss=read(css)
const importOld="import './sheet.css'"
const importNew="import { ResourceCells } from './ResourceCells'\n"+importOld
const headersOld='<th scope="col">Statement</th><th scope="col">Editorial</th>'
const headersNew='<th scope="col" className="sheet-resource-heading">YouTube</th><th scope="col" className="sheet-resource-heading">LeetCode / GFG</th>'
const rowOld='<td>{p?<Link className="sheet-action" to={path}>Read</Link>:<span className="sheet-unavailable" title="Statement not authored">—</span>}</td><td>{p?<Link className="sheet-action" to={`${path}?tab=editorial`}>View</Link>:<span className="sheet-unavailable" title="Editorial not authored">—</span>}</td>'
const rowNew='<ResourceCells problemId={p} title={row.title}/>'
function patch(s,oldValue,newValue) {
  if(s.includes(newValue))return s
  if(s.split(oldValue).length!==2)throw Error('Unexpected RoadmapSheet layout. Preserve your local changes; no application files changed.')
  return s.replace(oldValue,newValue)
}
const eol=before.includes('\r\n')?'\r\n':'\n'
const nextSheet=patch(patch(patch(before.replace(/\r\n/g,'\n'),importOld,importNew),headersOld,headersNew),rowOld,rowNew).replace(/\n/g,eol)
const append=readFileSync(resolve(here,'resource-styles.css'),'utf8')
const cssEol=oldCss.includes('\r\n')?'\r\n':'\n'
const normalized=oldCss.replace(/\r\n/g,'\n')
const marker='/* DSAverse: Roadmap resources v1 */'
if(normalized.includes(marker)&&!normalized.includes(append.trimEnd()))throw Error('Existing resource styles were modified. Preserve them and merge manually; no application files changed.')
const nextCss=(normalized.includes(marker)?normalized:normalized.trimEnd()+'\n'+append).replace(/\n/g,cssEol)
const changes=new Map()
if(nextSheet!==before)changes.set(sheet,nextSheet)
if(nextCss!==oldCss)changes.set(css,nextCss)
for(const name of ['ResourceCells.tsx','resource-links.ts']){
  const path=target+'/'+name,content=readFileSync(resolve(here,name),'utf8')
  if(existsSync(resolve(root,path))){
    if(read(path).replace(/\r\n/g,'\n')!==content)throw Error('Existing '+path+' differs. Preserve local changes; no application files changed.')
  }else changes.set(path,content)
}
if(!changes.size){console.log('Roadmap resources already installed. No application files changed.');process.exit(0)}
const backup=resolve(root,'..',basename(root)+'-roadmap-resources-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
mkdirSync(backup)
const existed=[]
for(const path of changes.keys())if(existsSync(resolve(root,path))){
  existed.push(path);mkdirSync(dirname(resolve(backup,path)),{recursive:true});copyFileSync(resolve(root,path),resolve(backup,path))
}
writeFileSync(resolve(backup,'rollback.json'),JSON.stringify({restore:existed,remove:[...changes.keys()].filter(p=>!existed.includes(p))},null,2))
try{
  for(const [path,value] of changes){mkdirSync(dirname(resolve(root,path)),{recursive:true});writeFileSync(resolve(root,path),value)}
}catch(error){
  for(const path of changes.keys()){
    if(existed.includes(path))copyFileSync(resolve(backup,path),resolve(root,path))
    else if(existsSync(resolve(root,path)))unlinkSync(resolve(root,path))
  }
  throw error
}
console.log('Roadmap resources installed. 509 lessons mapped. Backup: '+backup)
