import {readFileSync,writeFileSync,existsSync,mkdirSync,copyFileSync,unlinkSync,lstatSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {dirname,resolve,basename} from 'node:path'
import {fileURLToPath} from 'node:url'

const here=dirname(fileURLToPath(import.meta.url))
const root=resolve(here,'../..')
const args=process.argv.slice(2)
const check=args.length===1&&args[0]==='--check'
if(args.length!==0&&!check)throw Error('Usage: node scripts/cloud-workspace/install.mjs [--check]')
const [major,minor]=process.versions.node.split('.').map(Number)
if(major<22||(major===22&&minor<19))throw Error('Node 22.19.0 or later is required. No files changed.')
const hash=path=>createHash('sha256').update(readFileSync(path,'utf8').replace(/\r\n/g,'\n')).digest('hex')
const regular=path=>existsSync(path)&&lstatSync(path).isFile()
const manifest=JSON.parse(readFileSync(resolve(here,'manifest.json'),'utf8'))
const expectedFiles=["README_MILESTONE_54_5.md", "apps/api/migrations/0002_workspace_sync.sql", "apps/api/src/account.ts", "apps/api/src/index.ts", "apps/api/src/workspace.ts", "apps/web/src/App.tsx", "apps/web/src/account/AccountPage.tsx", "apps/web/src/account/NoteRecovery.tsx", "apps/web/src/account/Workspace.tsx", "apps/web/src/account/account.css", "apps/web/src/account/progress.ts", "apps/web/src/arena/CodingArena.tsx", "apps/web/src/arena/useArenaDocument.ts", "apps/web/src/cloud/backup.ts", "apps/web/src/cloud/keys.ts", "apps/web/src/cloud/protocol.ts", "apps/web/src/cloud/store.ts", "apps/web/src/learning/LearningDashboard.tsx", "apps/web/src/learning/storage.ts", "apps/web/src/learning/useLearningActivity.ts", "scripts/cloud-workspace/cloud.test.mjs", "scripts/platform-integration/run.mjs"]
if(manifest.version!=='54.5'||JSON.stringify(Object.keys(manifest.files).sort())!==JSON.stringify(expectedFiles.sort()))throw Error('Unexpected manifest. No files changed.')
function assertLocalFile(base,path){
 const bits=path.split('/')
 let dir=base
 for(const part of bits.slice(0,-1)){
  dir=resolve(dir,part)
  const entry=lstatSync(dir,{throwIfNoEntry:false})
  if(entry&&!entry.isDirectory())throw Error('Unexpected folder or link at '+dir+'. No files changed.')
 }
 const file=lstatSync(resolve(base,path),{throwIfNoEntry:false})
 if(file&&!file.isFile())throw Error('Unexpected file type at '+path+'. No files changed.')
}
const changes=[]
for(const [path,expected] of Object.entries(manifest.required)){
 assertLocalFile(root,path)
 const dest=resolve(root,path)
 if(!regular(dest)||hash(dest)!==expected)throw Error('Expected the 54.4 prerequisite '+path+'. No files changed. Keep your edits and compare before merging.')
}
for(const [path,{before,after}] of Object.entries(manifest.files)){
 assertLocalFile(root,path)
 assertLocalFile(here,'files/'+path)
 const dest=resolve(root,path),src=resolve(here,'files',path)
 if(!regular(src)||hash(src)!==after)throw Error('Missing or altered update file '+path+'. No files changed.')
 if(existsSync(dest)&&!regular(dest))throw Error('Unexpected destination type '+path+'. No files changed.')
 const current=existsSync(dest)?hash(dest):null
 if(current===after)continue
 if(manifest.optional.includes(path)&&current===null)continue
 if(!Array.isArray(before)||!before.includes(current))throw Error('Unexpected local file '+path+'. Keep your edits and compare with the 54.4 version before merging. No files changed.')
 changes.push({path,dest,src,existed:current!==null,after})
}
if(!changes.length){console.log('Milestone 54.5 Cloud Sync & State Reliability is already installed. No files changed.');process.exit(0)}
if(check){
 console.log('Preflight passed. '+changes.length+' files would change. No files changed.')
 for(const c of changes)console.log('  '+(c.existed?'Update ':'Add ')+c.path)
 process.exit(0)
}
const backup=resolve(root,'..',basename(root)+'-cloud-workspace-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
mkdirSync(backup)
for(const c of changes)if(c.existed){
 const path=resolve(backup,c.path)
 mkdirSync(dirname(path),{recursive:true})
 copyFileSync(c.dest,path)
}
writeFileSync(resolve(backup,'rollback.json'),JSON.stringify({restore:changes.filter(c=>c.existed).map(c=>c.path),remove:changes.filter(c=>!c.existed).map(c=>c.path)},null,2))
console.log('Backup: '+backup)
const touched=[]
try{
 for(const c of changes){
  mkdirSync(dirname(c.dest),{recursive:true})
  touched.push(c)
  copyFileSync(c.src,c.dest)
  if(hash(c.dest)!==c.after)throw Error('Verification failed for '+c.path)
 }
 const flags=!process.features.typescript&&process.allowedNodeEnvironmentFlags.has('--experimental-strip-types')?['--experimental-strip-types']:[]
 const tests=['scripts/workspace-sidebar/sidebar.test.mjs','scripts/premium-ui/premium-ui.test.mjs','scripts/roadmap-source-cleanup/source-cleanup.test.mjs','scripts/roadmap-resources/resources.test.mjs','scripts/curriculum-audit/curriculum-audit.test.mjs','scripts/navigation-state/navigation-state.test.mjs','scripts/roadmap-ui/roadmap-ui.test.mjs','scripts/roadmap-polish/roadmap-polish.test.mjs','scripts/refined-ui/refined-ui.test.mjs','scripts/lesson-ui/lesson-ui.test.mjs','scripts/roadmap/sheet.test.mjs','scripts/visual/engine.test.mjs','scripts/visual/studio.test.mjs','scripts/visual/advanced.test.mjs','scripts/lesson-final/lesson-final.test.mjs','scripts/compiler/arena.test.mjs','scripts/arena-workspace/arena-workspace.test.mjs','scripts/arena-workspace/resume.test.mjs','scripts/learning-revision/revision.test.mjs','scripts/cloud-workspace/cloud.test.mjs','scripts/account-sync/account-sync.test.mjs',...(regular(resolve(root,'scripts/platform-integration/platform.test.mjs'))?['scripts/platform-integration/platform.test.mjs']:[])]
 const result=spawnSync(process.execPath,[...flags,'--test','--test-concurrency=3',...tests],{cwd:root,stdio:'inherit',timeout:180000,windowsHide:true})
 if(result.error)throw result.error
 if(result.status!==0)throw Error('Post-install checks failed. See test output above.')
}catch(error){
 const failures=[]
 for(const c of touched.reverse())try{
  if(c.existed)copyFileSync(resolve(backup,c.path),c.dest)
  else if(existsSync(c.dest))unlinkSync(c.dest)
 }catch(e){failures.push(e)}
 if(failures.length)throw new AggregateError([error,...failures],'Rollback incomplete. Use '+backup)
 console.error('Restored the project files changed by this installer.')
 throw error
}
console.log('Milestone 54.5 Cloud Sync & State Reliability installed. See README_MILESTONE_54_5.md. Apply the new local D1 migration before starting the server.')
