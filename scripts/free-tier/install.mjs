import {readFileSync,writeFileSync,existsSync,mkdirSync,copyFileSync,unlinkSync,lstatSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {dirname,resolve,basename} from 'node:path'
import {fileURLToPath} from 'node:url'

const here=dirname(fileURLToPath(import.meta.url))
const root=resolve(here,'../..')
const args=process.argv.slice(2)
const check=args.length===1&&args[0]==='--check'
if(args.length!==0&&!check)throw Error('Usage: node scripts/free-tier/install.mjs [--check]')
const [major,minor]=process.versions.node.split('.').map(Number)
if(major<22||(major===22&&minor<19))throw Error('Node 22.19.0 or later is required. No files changed.')
const hash=path=>createHash('sha256').update(readFileSync(path,'utf8').replace(/\r\n/g,'\n')).digest('hex')
const regular=path=>existsSync(path)&&lstatSync(path).isFile()
const manifest=JSON.parse(readFileSync(resolve(here,'manifest.json'),'utf8'))
const expectedFiles=["apps/api/migrations/0008_progress_sync_versions.sql", "apps/api/src/account.ts", "apps/api/src/deployment.ts", "apps/api/src/index.ts", "apps/api/src/progress-validator.ts", "apps/web/src/App.tsx", "apps/web/src/account/Workspace.tsx", "apps/web/src/account/progress.ts", "apps/web/src/arena/CodingArena.tsx", "apps/web/src/arena/judge/SubmissionPanel.tsx", "apps/web/src/arena/judge/presentation.ts", "apps/web/src/arena/judge/useJudge.ts", "apps/web/src/cloud/store.ts", "apps/web/src/network/refresh.ts", "scripts/free-tier/asset-smoke.mjs", "scripts/free-tier/assets.mjs", "scripts/free-tier/browser-loader.mjs", "scripts/free-tier/budget.mjs", "scripts/free-tier/deployment-plan.example.json", "scripts/free-tier/free-tier.test.mjs", "scripts/free-tier/guide.md", "scripts/free-tier/plan.mjs", "scripts/free-tier/smoke.mjs"]
if(manifest.version!=='54.6.12'||JSON.stringify(Object.keys(manifest.files).sort())!==JSON.stringify(expectedFiles.sort()))throw Error('Unexpected manifest. No files changed.')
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
 if(!regular(dest)||hash(dest)!==expected)throw Error('Expected the 54.6.11 prerequisite '+path+'. No files changed. Keep your edits and compare before merging.')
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
 if(!Array.isArray(before)||!before.includes(current))throw Error('Unexpected local file '+path+'. Keep your edits and compare with the 54.6.11 version before merging. No files changed.')
 changes.push({path,dest,src,existed:current!==null,after})
}
if(!changes.length){console.log('Milestone 54.6.12 Zero-Cost Deployment & Free-Tier Optimization is already installed. No files changed.');process.exit(0)}
if(check){
 console.log('Preflight passed. '+changes.length+' files would change. No files changed.')
 for(const c of changes)console.log('  '+(c.existed?'Update ':'Add ')+c.path)
 process.exit(0)
}
const backup=resolve(root,'..',basename(root)+'-free-tier-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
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
 const tests=['scripts/workspace-sidebar/sidebar.test.mjs','scripts/premium-ui/premium-ui.test.mjs','scripts/roadmap-source-cleanup/source-cleanup.test.mjs','scripts/roadmap-resources/resources.test.mjs','scripts/curriculum-audit/curriculum-audit.test.mjs','scripts/navigation-state/navigation-state.test.mjs','scripts/roadmap-ui/roadmap-ui.test.mjs','scripts/roadmap-polish/roadmap-polish.test.mjs','scripts/refined-ui/refined-ui.test.mjs','scripts/lesson-ui/lesson-ui.test.mjs','scripts/roadmap/sheet.test.mjs','scripts/visual/engine.test.mjs','scripts/visual/studio.test.mjs','scripts/visual/advanced.test.mjs','scripts/lesson-final/lesson-final.test.mjs','scripts/compiler/arena.test.mjs','scripts/arena-workspace/arena-workspace.test.mjs','scripts/arena-workspace/resume.test.mjs','scripts/learning-revision/revision.test.mjs','scripts/cloud-workspace/cloud.test.mjs','scripts/account-sync/account-sync.test.mjs','scripts/judge-infrastructure/judge.test.mjs','scripts/judge-infrastructure/runner.test.mjs','scripts/private-suites/private-release.test.mjs','scripts/submission-experience/submission.test.mjs','scripts/arena-polish/polish.test.mjs','scripts/release-performance/performance.test.mjs','scripts/judge-live/live.test.mjs','scripts/judge-capacity/capacity.test.mjs','scripts/judge-coverage/coverage.test.mjs','scripts/judge-operations/operations.test.mjs','scripts/judge-archive/archive.test.mjs','scripts/judge-maintenance/maintenance.test.mjs','scripts/judge-staging/staging.test.mjs','scripts/free-tier/free-tier.test.mjs',...(regular(resolve(root,'scripts/platform-integration/platform.test.mjs'))?['scripts/platform-integration/platform.test.mjs']:[])]
 const reviewed=["scripts/account-sync/account-sync.test.mjs", "scripts/advanced-string-approaches/advanced-review.test.mjs", "scripts/arena-workspace/arena-workspace.test.mjs", "scripts/arena-workspace/resume.test.mjs", "scripts/array-approaches/arrays-review.test.mjs", "scripts/basics-approaches/basics-review.test.mjs", "scripts/basics/basics.test.mjs", "scripts/binary-search-approaches/binary-review.test.mjs", "scripts/bit-approaches/bit-review.test.mjs", "scripts/bst-approaches/bst-review.test.mjs", "scripts/cloud-workspace/cloud.test.mjs", "scripts/compiler/arena.test.mjs", "scripts/curriculum-audit/curriculum-audit.test.mjs", "scripts/dp-approaches/dp-review.test.mjs", "scripts/graph-approaches/graph-review.test.mjs", "scripts/greedy-approaches/greedy-review.test.mjs", "scripts/hash-sort/hash-sort.test.mjs", "scripts/hashing-approaches/hashing-review.test.mjs", "scripts/heap-approaches/heap-review.test.mjs", "scripts/ingest-dsa/ingest.test.mjs", "scripts/learning-revision/revision.test.mjs", "scripts/lesson-final/lesson-final.test.mjs", "scripts/lesson-ui/lesson-ui.test.mjs", "scripts/linked-list-approaches/linked-review.test.mjs", "scripts/maths-approaches/maths-review.test.mjs", "scripts/maths/maths.test.mjs", "scripts/multi-approach/multi-approach.test.mjs", "scripts/navigation-state/navigation-state.test.mjs", "scripts/platform-integration/platform.test.mjs", "scripts/platform-integration/smoke.test.mjs", "scripts/premium-ui/premium-ui.test.mjs", "scripts/problem-content/content.test.mjs", "scripts/recursion-approaches/recursion-review.test.mjs", "scripts/refined-ui/refined-ui.test.mjs", "scripts/roadmap-polish/roadmap-polish.test.mjs", "scripts/roadmap-resources/resources.test.mjs", "scripts/roadmap-source-cleanup/source-cleanup.test.mjs", "scripts/roadmap-ui/roadmap-ui.test.mjs", "scripts/roadmap/sheet.test.mjs", "scripts/solution-tab/solution-tab.test.mjs", "scripts/sorting-approaches/sorting-review.test.mjs", "scripts/stack-queue-approaches/stack-review.test.mjs", "scripts/stl-approaches/stl-review.test.mjs", "scripts/stl/stl.test.mjs", "scripts/strings-approaches/strings-review.test.mjs", "scripts/tree-approaches/tree-review.test.mjs", "scripts/visual/advanced.test.mjs", "scripts/visual/engine.test.mjs", "scripts/visual/studio.test.mjs", "scripts/window-approaches/window-review.test.mjs", "scripts/workspace-sidebar/sidebar.test.mjs"]
 const suite=[...new Set([...tests,...reviewed.filter(p=>regular(resolve(root,p)))])].map(p=>resolve(root,p)).sort()
 const result=spawnSync(process.execPath,[...flags,'--test','--test-concurrency=3',...suite],{cwd:root,stdio:'inherit',timeout:180000,windowsHide:true})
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
console.log('Milestone 54.6.12 Zero-Cost Deployment & Free-Tier Optimization installed. See scripts/free-tier/guide.md. Apply the additive 0008 migration locally. No cloud deployment, local settings or data changed.')
