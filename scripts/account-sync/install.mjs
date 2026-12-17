import { readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync,unlinkSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname,resolve,basename } from 'node:path'
import { fileURLToPath,pathToFileURL } from 'node:url'
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..')
const hash=b=>createHash('sha256').update(b.toString('utf8').replace(/\r\n/g,'\n')).digest('hex')
const read=p=>readFileSync(p)
const manifest=JSON.parse(read(resolve(here,'manifest.json')).toString('utf8'))
if(hash(read(resolve(here,'account-sync.test.mjs')))!==manifest.test_sha256)throw Error('Invalid test payload.')
const registry=resolve(root,'apps/web/src/arena/problems.ts')
if(!existsSync(registry)||!read(registry).toString('utf8').includes('// DSAverse: Advanced Strings curriculum v1'))throw Error('Install verified Milestone 50 first. No files changed.')
const {problems,editorials}=await import(pathToFileURL(registry).href)
const {allowedRows}=await import(pathToFileURL(resolve(here,'files/apps/api/src/allowed-rows.ts')).href)
const keys=problems.map(p=>editorials[p.id]?.sourcePath?'source:'+editorials[p.id].sourcePath:'problem:'+p.id)
if(keys.length!==509||new Set(keys).size!==509||allowedRows.size!==509||keys.some(k=>!allowedRows.has(k)))throw Error('Unexpected curriculum. No files changed.')
for(const p of ['ResourceCells.tsx','resource-links.ts'])if(!existsSync(resolve(root,'apps/web/src/roadmap',p)))throw Error('Install Milestone 51 Roadmap Resources first. No files changed.')
const changes=[]
for(const [path,entry] of Object.entries(manifest.files)){
 const dest=resolve(root,path),src=resolve(here,'files',path)
 if(hash(read(src))!==entry.after)throw Error('Invalid payload: '+path+'. No files changed.')
 const actual=existsSync(dest)?hash(read(dest)):null
 if(actual===entry.after)continue
 if(actual!==entry.before)throw Error('Unexpected local file: '+path+'. Preserve local changes; merge the patch manually. No files changed.')
 changes.push({path,src,dest,existed:actual!==null})
}
if(!changes.length){console.log('Milestone 52 already installed. No files changed.');process.exit(0)}
const backup=resolve(root,'..',basename(root)+'-account-sync-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
mkdirSync(backup)
for(const c of changes)if(c.existed){const p=resolve(backup,c.path);mkdirSync(dirname(p),{recursive:true});copyFileSync(c.dest,p)}
writeFileSync(resolve(backup,'rollback.json'),JSON.stringify({restore:changes.filter(c=>c.existed).map(c=>c.path),remove:changes.filter(c=>!c.existed).map(c=>c.path)},null,2))
try{for(const c of changes){mkdirSync(dirname(c.dest),{recursive:true});copyFileSync(c.src,c.dest)}}catch(e){
 for(const c of changes){if(c.existed)copyFileSync(resolve(backup,c.path),c.dest);else if(existsSync(c.dest))unlinkSync(c.dest)}
 throw e
}
console.log('Milestone 52 installed. Backup: '+backup)
console.log('Next: configure GitHub OAuth and the local D1 migration. See README_MILESTONE_52.md.')
