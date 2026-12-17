import { readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync,unlinkSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname,resolve,basename } from 'node:path'
import { fileURLToPath } from 'node:url'
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..')
const hash=b=>createHash('sha256').update(b.toString('utf8').replace(/\r\n/g,'\n')).digest('hex')
const read=p=>readFileSync(p)
const manifest=JSON.parse(read(resolve(here,'manifest.json')).toString('utf8'))
if(hash(read(resolve(here,'lesson-final.test.mjs')))!==manifest.test_sha256||hash(read(resolve(here,'check-lesson-layout.js')))!==manifest.layout_sha256)throw Error('Invalid test payload. No files changed.')
for(const p of ['apps/web/src/account/Workspace.tsx','apps/web/src/roadmap/ResourceCells.tsx','apps/web/src/overview/model.ts','apps/web/src/main.tsx','apps/web/src/premium.css','apps/web/src/App.tsx','apps/web/src/roadmap/presentation.ts'])if(!existsSync(resolve(root,p)))throw Error('Install Milestone 53.3.1 first. No files changed.')
if(!read(resolve(root,'apps/web/src/main.tsx')).toString().includes("import './premium.css'"))throw Error('Expected Milestone 53.1 theme integration. No files changed.')
if(!read(resolve(root,'apps/web/src/premium.css')).toString().includes('warm workspace'))throw Error('Install refined Milestone 53.1 first. No files changed.')
if(!read(resolve(root,'apps/web/src/roadmap/sheet.css')).toString().includes('Milestone 53.2.1'))throw Error('Install Milestone 53.2.1 Roadmap polish first. No files changed.')
if(!existsSync(resolve(root,'apps/web/src/roadmap/LessonPage.tsx'))||!read(resolve(root,'apps/web/src/roadmap/RoadmapSheet.tsx')).toString().includes('parseLessonTab(params.get'))throw Error('Install Milestone 53.3 Problem & Editorial UI first. No files changed.')
if(!existsSync(resolve(root,'apps/web/src/roadmap/solution-model.ts')))throw Error('Install Milestone 53.3.1 Solution tab first. No files changed.')
const changes=[]
for(const [path,entry] of Object.entries(manifest.files)){
 const dest=resolve(root,path),src=resolve(here,'files',path)
 if(hash(read(src))!==entry.after)throw Error('Invalid payload: '+path+'. No files changed.')
 const actual=existsSync(dest)?hash(read(dest)):null
 if(actual===entry.after)continue
 if(actual!==entry.before)throw Error('Unexpected local file: '+path+'. Preserve local changes; merge the patch manually. No files changed.')
 changes.push({path,src,dest,existed:actual!==null})
}
if(!changes.length){console.log('Milestone 53.3.2 Lesson final polish already installed. No files changed.');process.exit(0)}
const backup=resolve(root,'..',basename(root)+'-lesson-final-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
mkdirSync(backup)
for(const c of changes)if(c.existed){const p=resolve(backup,c.path);mkdirSync(dirname(p),{recursive:true});copyFileSync(c.dest,p)}
writeFileSync(resolve(backup,'rollback.json'),JSON.stringify({restore:changes.filter(c=>c.existed).map(c=>c.path),remove:changes.filter(c=>!c.existed).map(c=>c.path)},null,2))
try{for(const c of changes){mkdirSync(dirname(c.dest),{recursive:true});copyFileSync(c.src,c.dest)}}catch(e){for(const c of changes){if(c.existed)copyFileSync(resolve(backup,c.path),c.dest);else if(existsSync(c.dest))unlinkSync(c.dest)}throw e}
console.log('Milestone 53.3.2 Lesson final polish installed. Backup: '+backup)
console.log('Next: pnpm dev and review lesson navigation in both themes. See README_MILESTONE_53_3_2.md.')
