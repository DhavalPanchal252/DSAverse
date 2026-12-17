import { readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname,resolve,basename } from 'node:path'
import { fileURLToPath } from 'node:url'
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..')
const hash=b=>createHash('sha256').update(b.toString('utf8').replace(/\r\n/g,'\n')).digest('hex')
const read=p=>readFileSync(p)
const manifest=JSON.parse(read(resolve(here,'manifest.json')).toString('utf8'))
if(hash(read(resolve(here,'refined-ui.test.mjs')))!==manifest.test_sha256)throw Error('Invalid test payload. No files changed.')
for(const p of ['apps/web/src/account/Workspace.tsx','apps/web/src/roadmap/ResourceCells.tsx','apps/web/src/overview/model.ts','apps/web/src/main.tsx','apps/web/src/App.tsx'])if(!existsSync(resolve(root,p)))throw Error('Install Milestone 53.1 first. No files changed.')
if(!read(resolve(root,'apps/web/src/main.tsx')).toString().includes("import './premium.css'"))throw Error('Expected Milestone 53.1 theme integration. No files changed.')
const changes=[]
for(const [path,entry] of Object.entries(manifest.files)){
 const dest=resolve(root,path),src=resolve(here,'files',path)
 if(hash(read(src))!==entry.after)throw Error('Invalid payload: '+path+'. No files changed.')
 const actual=existsSync(dest)?hash(read(dest)):null
 if(actual===entry.after)continue
 if(actual!==entry.before)throw Error('Unexpected local file: '+path+'. Preserve local changes; merge the patch manually. No files changed.')
 changes.push({path,src,dest})
}
if(!changes.length){console.log('Milestone 53.1 refined UI already installed. No files changed.');process.exit(0)}
const backup=resolve(root,'..',basename(root)+'-refined-ui-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
mkdirSync(backup)
for(const c of changes){const p=resolve(backup,c.path);mkdirSync(dirname(p),{recursive:true});copyFileSync(c.dest,p)}
writeFileSync(resolve(backup,'rollback.json'),JSON.stringify({restore:changes.map(c=>c.path),remove:[]},null,2))
try{for(const c of changes)copyFileSync(c.src,c.dest)}catch(e){for(const c of changes)copyFileSync(resolve(backup,c.path),c.dest);throw e}
console.log('Refined UI installed. Backup: '+backup)
console.log('Next: pnpm dev and review Overview in both themes. See README_MILESTONE_53_1_REFINED.md.')
