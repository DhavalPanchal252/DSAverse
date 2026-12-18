import {readFileSync,writeFileSync,existsSync,mkdirSync,copyFileSync,unlinkSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {dirname,resolve,basename} from 'node:path'
import {fileURLToPath} from 'node:url'

const here=dirname(fileURLToPath(import.meta.url))
const root=resolve(here,'../..')
const check=process.argv[2]==='--check'
if(process.argv.length>(check?3:2))throw Error('Usage: node scripts/recursion-approaches/install.mjs [--check]')
const hash=path=>createHash('sha256').update(readFileSync(path,'utf8').replace(/\r\n/g,'\n')).digest('hex')
const manifest=JSON.parse(readFileSync(resolve(here,'manifest.json'),'utf8'))
const changes=[]
const tests=['scripts/recursion-approaches/recursion-review.test.mjs','scripts/multi-approach/multi-approach.test.mjs']
for(const [path,expected] of Object.entries(manifest.required)){
 const dest=resolve(root,path)
 if(!existsSync(dest)||hash(dest)!==expected)throw Error('Expected the 53.3.17 prerequisite '+path+'. No files changed.')
}
for(const [path,{before,after}] of Object.entries(manifest.files)){
 const dest=resolve(root,path),src=resolve(here,'files',path)
 if(!existsSync(src)||hash(src)!==after)throw Error('Missing or altered update file '+path+'. No files changed.')
 const current=existsSync(dest)?hash(dest):null
 if(current===after)continue
 if(current!==before)throw Error('Unexpected local file '+path+'. Keep your edits and compare with the 53.3.17 version before merging. No files changed.')
 changes.push({path,dest,src,existed:current!==null,after})
}
if(!changes.length){
 console.log('Milestone 53.3.18 Recursion & Backtracking is already installed. No files changed.')
 process.exit(0)
}
if(check){
 console.log('Preflight passed. '+changes.length+' files would change. No files changed.')
 for(const c of changes)console.log('  '+(c.existed?'Update ':'Add ')+c.path)
 process.exit(0)
}
const backup=resolve(root,'..',basename(root)+'-recursion-approaches-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
mkdirSync(backup)
for(const c of changes)if(c.existed){
 const path=resolve(backup,c.path)
 mkdirSync(dirname(path),{recursive:true})
 copyFileSync(c.dest,path)
}
writeFileSync(resolve(backup,'rollback.json'),JSON.stringify({
 restore:changes.filter(c=>c.existed).map(c=>c.path),
 remove:changes.filter(c=>!c.existed).map(c=>c.path)
},null,2))
console.log('Backup: '+backup)
const touched=[]
try{
 for(const c of changes){
  mkdirSync(dirname(c.dest),{recursive:true})
  touched.push(c)
  copyFileSync(c.src,c.dest)
  if(hash(c.dest)!==c.after)throw Error('Verification failed for '+c.path)
 }
 // Some Node 22 releases have TypeScript stripping available only behind a flag.
 const flags=!process.features.typescript&&process.allowedNodeEnvironmentFlags.has('--experimental-strip-types')?['--experimental-strip-types']:[]
 const result=spawnSync(process.execPath,[...flags,'--test',...tests],{cwd:root,stdio:'inherit',timeout:180000})
 if(result.error)throw result.error
 if(result.status!==0)throw Error('Post-install checks failed. See test output above.')
}catch(error){
 const failures=[]
 for(const c of touched.reverse()){
  try{
   if(c.existed)copyFileSync(resolve(backup,c.path),c.dest)
   else if(existsSync(c.dest))unlinkSync(c.dest)
  }catch(e){failures.push(e)}
 }
 if(failures.length)throw new AggregateError([error,...failures],'Rollback incomplete. Use '+backup)
 console.error('Restored the project files changed by this installer.')
 throw error
}
console.log('Milestone 53.3.18 Recursion & Backtracking installed. Open /problem/backtracking-unique-subsets?tab=solution after starting pnpm dev.')
