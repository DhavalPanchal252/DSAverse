import { readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync,unlinkSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname,resolve,basename } from 'node:path'
import { fileURLToPath } from 'node:url'
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..')
const hash=b=>createHash('sha256').update(b.toString('utf8').replace(/\r\n/g,'\n')).digest('hex')
const read=p=>readFileSync(p)
const manifest=JSON.parse(read(resolve(here,'manifest.json')).toString('utf8'))
if(hash(read(resolve(here,'multi-approach.test.mjs')))!==manifest.test_sha256)throw Error('Invalid test payload. No files changed.')
if(!existsSync(resolve(root,'apps/web/src/roadmap/solution-model.ts'))||!existsSync(resolve(root,'scripts/lesson-final/lesson-final.test.mjs')))throw Error('Install Milestone 53.3.2 first. No files changed.')
if(!existsSync(resolve(root,'scripts/advanced-strings/all-source-map.json')))throw Error('Missing pinned source map. No files changed.')
const changes=[]
for(const [path,entry] of Object.entries(manifest.files)){
 const dest=resolve(root,path),src=resolve(here,'files',path)
 if(hash(read(src))!==entry.after)throw Error('Invalid payload: '+path+'. No files changed.')
 const actual=existsSync(dest)?hash(read(dest)):null
 if(actual===entry.after)continue
 if(actual!==entry.before)throw Error('Unexpected local file: '+path+'. Preserve local changes; merge the patch manually. No files changed.')
 changes.push({path,src,dest,existed:actual!==null})
}
if(!changes.length){console.log('Milestone 53.3.3 multi-approach learning already installed. No files changed.');process.exit(0)}
const backup=resolve(root,'..',basename(root)+'-multi-approach-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
mkdirSync(backup)
for(const c of changes)if(c.existed){const p=resolve(backup,c.path);mkdirSync(dirname(p),{recursive:true});copyFileSync(c.dest,p)}
writeFileSync(resolve(backup,'rollback.json'),JSON.stringify({restore:changes.filter(c=>c.existed).map(c=>c.path),remove:changes.filter(c=>!c.existed).map(c=>c.path)},null,2))
try{for(const c of changes){mkdirSync(dirname(c.dest),{recursive:true});copyFileSync(c.src,c.dest)}}catch(e){for(const c of changes){if(c.existed)copyFileSync(resolve(backup,c.path),c.dest);else if(existsSync(c.dest))unlinkSync(c.dest)}throw e}
console.log('Milestone 53.3.3 multi-approach learning installed. Backup: '+backup)
console.log('Next: pnpm dev and review Solution approaches in both themes. See README_MILESTONE_53_3_3.md.')
