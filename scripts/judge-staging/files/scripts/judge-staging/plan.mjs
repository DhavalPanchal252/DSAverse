// Local-only, strict deployment plan. No provider API calls, secrets, or resource creation.
import {existsSync,lstatSync,readFileSync,mkdirSync,writeFileSync,realpathSync} from 'node:fs'
import {join,resolve,dirname,isAbsolute} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {createStagingAssets} from './assets.mjs'
export const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..')
const exact=(v,keys)=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const fail=()=>{throw Error('Invalid or overlapping deployment plan; use distinct staging resources')}
const hex=(v,n)=>typeof v==='string'&&v.length===n&&/^[a-f0-9]+$/.test(v)&&!/^(.)\1+$/.test(v)
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v)&&v!=='00000000-0000-0000-0000-000000000000'
const safeName=v=>typeof v==='string'&&/^[a-z][a-z0-9-]{1,48}[a-z0-9]$/.test(v)&&!v.includes('--')
const clientId=v=>typeof v==='string'&&/^[A-Za-z0-9]{8,128}$/.test(v)&&!/^your|^replace|^example|^placeholder/i.test(v)
const bucket=v=>v===null||typeof v==='string'&&/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(v)&&!v.includes('--')
export function originFor(value,routing,workerName){
 try{
  if(typeof value!=='string'||!['workers-dev','custom-domain'].includes(routing))fail()
  const u=new URL(value),host=u.hostname,labels=host.split('.')
  if(value!==u.origin||u.protocol!=='https:'||u.port||u.username||u.password||host.length>253||labels.length<2||!labels.every(l=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(l))||!/[a-z]/.test(labels.at(-1))||['local','localhost','test','invalid','example','internal','onion','lan','home','arpa'].includes(labels.at(-1))||host==='example.com'||host.endsWith('.example.com')||host==='example.org'||host.endsWith('.example.org')||host==='example.net'||host.endsWith('.example.net'))fail()
  if(routing==='workers-dev'&&!(labels.length===4&&labels[0]===workerName&&labels[2]==='workers'&&labels[3]==='dev'))fail()
  if(routing==='custom-domain'&&(host==='workers.dev'||host.endsWith('.workers.dev')||host.endsWith('.pages.dev')))fail()
  return value
 }catch{fail()}
}
const fields=['origin','routing','workerName','databaseName','databaseId','githubClientId','archiveBucket']
export function validatePlan(p){
 if(!exact(p,['version','releaseCommit','staging','production','judge'])||p.version!==1||!hex(p.releaseCommit,40)||!exact(p.staging,fields)||!exact(p.production,fields)||!exact(p.judge,['registryKey','imageId','expectedProblems']))fail()
 for(const [kind,v] of [['staging',p.staging],['production',p.production]]){
  if(!safeName(v.workerName)||!safeName(v.databaseName)||!bucket(v.archiveBucket)||!(kind==='production'&&v.databaseId===null||uuid(v.databaseId))||!(kind==='production'&&v.githubClientId===null||clientId(v.githubClientId)))fail()
  originFor(v.origin,v.routing,v.workerName)
  if(kind==='staging'&&(!v.workerName.endsWith('-staging')||!v.databaseName.endsWith('-staging')||v.archiveBucket!==null&&!v.archiveBucket.endsWith('-staging')))fail()
  if(kind==='production'&&(v.workerName.endsWith('-staging')||v.databaseName.endsWith('-staging')||v.archiveBucket?.endsWith('-staging')))fail()
 }
 for(const key of ['origin','workerName','databaseName','databaseId','githubClientId','archiveBucket'])if(p.staging[key]!==null&&p.staging[key]===p.production[key])fail()
 if(!hex(p.judge.registryKey,64)||typeof p.judge.imageId!=='string'||!p.judge.imageId.startsWith('sha256:')||!hex(p.judge.imageId.slice(7),64)||!Number.isSafeInteger(p.judge.expectedProblems)||p.judge.expectedProblems<1||p.judge.expectedProblems>106)fail()
 return p
}
export function readPlan(path){
 const absolute=resolve(path),st=lstatSync(absolute)
 if(!st.isFile()||st.size<2||st.size>16384)fail()
 return validatePlan(JSON.parse(readFileSync(absolute,'utf8')))
}
export const phases=['closed','drain','test']
export function phaseFlags(phase){
 if(!phases.includes(phase))throw Error('Invalid staging phase')
 return {judgeEnabled:phase!=='closed',admissionsPaused:phase!=='test'}
}
export function configFor(plan,phase='closed',compatibilityDate='2026-12-13'){
 const p=validatePlan(plan),s=p.staging,flags=phaseFlags(phase)
 if(!/^\d{4}-\d{2}-\d{2}$/.test(compatibilityDate))throw Error('Invalid compatibility date')
 return {
  name:s.workerName,main:'../src/index.ts',compatibility_date:compatibilityDate,
  workers_dev:s.routing==='workers-dev',preview_urls:false,
  ...(s.routing==='custom-domain'?{routes:[{pattern:new URL(s.origin).hostname,custom_domain:true}]}:{}),
  // Build artifacts only; no checkout, private suites or environment files are published.
  assets:{directory:'./dsaverse-assets-'+p.releaseCommit,binding:'ASSETS',not_found_handling:'single-page-application',run_worker_first:['/api','/api/*','/compiler/browsercc/clang.wasm','/compiler/browsercc/sysroot.tar']},
  vars:{APP_ENVIRONMENT:'staging',APP_ORIGIN:s.origin,APP_RELEASE_ID:p.releaseCommit,GITHUB_CLIENT_ID:s.githubClientId,
   JUDGE_ENABLED:String(flags.judgeEnabled),JUDGE_ADMISSIONS_PAUSED:String(flags.admissionsPaused),
   JUDGE_MODE:'private-preview',JUDGE_PRIVATE_REGISTRY_KEY:p.judge.registryKey,JUDGE_CAPACITY_PROFILE:'pilot',
   JUDGE_OPERATIONS_REPAIR:'false',JUDGE_ARCHIVE_RECLAIM:'false',JUDGE_ARCHIVE_RESTORE:'false',JUDGE_ARCHIVE_CAPACITY:'false',JUDGE_ARCHIVE_AUTOMATION:'false'},
  d1_databases:[{binding:'DB',database_name:s.databaseName,database_id:s.databaseId,migrations_dir:'../migrations'}],
  ...(s.archiveBucket?{r2_buckets:[{binding:'JUDGE_SOURCE_ARCHIVE',bucket_name:s.archiveBucket}]}:{})
 }
}
const digest=buf=>createHash('sha256').update(buf).digest('hex')
function regular(path,max=64*1024*1024){
 const st=lstatSync(path)
 if(!st.isFile()||st.size<1||st.size>max)throw Error('Expected regular build artifact')
 return st
}
export function inspectBuild(project=root){
 // Check the generated Vite manifest/index and compiled browser assets, without uploading anything.
 const dist=join(project,'apps/web/dist')
 if(!lstatSync(dist).isDirectory())throw Error('Build the web app first')
 const index=join(dist,'index.html');regular(index,131072)
 const html=readFileSync(index,'utf8')
 if(!html.includes('id="root"')||!html.includes('DSAverse'))throw Error('Invalid SPA build')
 const m=join(dist,'.vite/manifest.json');regular(m,4*1024*1024)
 const manifest=JSON.parse(readFileSync(m,'utf8'))
 const entries=Object.values(manifest).filter(v=>v?.isEntry)
 if(!entries.length||!entries.every(e=>typeof e.file==='string'&&/^assets\/[A-Za-z0-9._-]+\.js$/.test(e.file)&&html.includes('/'+e.file)))throw Error('Build entry missing')
 for(const e of entries)regular(join(dist,e.file))
 return {indexSha256:digest(Buffer.from(html)),entries:entries.length}
}
export function requireCleanCommit(plan,project=root,run=spawnSync){
 const result=args=>run('git',args,{cwd:project,encoding:'utf8',timeout:15000,shell:false,maxBuffer:1024*1024,windowsHide:true})
 const head=result(['rev-parse','HEAD']),status=result(['status','--porcelain=v1','--untracked-files=all'])
 if(head.status!==0||status.status!==0||head.stdout.trim()!==plan.releaseCommit||status.stdout.trim()!=='')throw Error('Commit the reviewed update and use its exact clean Git commit')
}
export function render(plan,phase,project=root){
 requireCleanCommit(plan,project)
 const build=inspectBuild(project),config=configFor(plan,phase)
 const api=join(project,'apps/api'),dir=join(api,'.wrangler')
 const comparable=path=>process.platform==='win32'?path.toLowerCase():path
 if(!lstatSync(api).isDirectory()||comparable(realpathSync(api))!==comparable(resolve(api)))throw Error('Invalid project path')
 if(!existsSync(dir))mkdirSync(dir,{mode:0o700})
 if(!lstatSync(dir).isDirectory())throw Error('Invalid generated configuration directory')
 const file=join(dir,'dsaverse-staging-'+phase+'.json')
 if(existsSync(file))throw Error('Staging configuration already exists')
 const assets=createStagingAssets(join(project,'apps/web/dist'),join(dir,'dsaverse-assets-'+plan.releaseCommit))
 // Exclusive create; never overwrite a reviewed configuration.
 writeFileSync(file,JSON.stringify(config,null,2)+'\n',{flag:'wx',mode:0o600})
 return {mode:'staging-config-rendered',phase,configPath:'apps/api/.wrangler/dsaverse-staging-'+phase+'.json',release:plan.releaseCommit,indexSha256:build.indexSha256,assets,remoteChanged:false}
}
function main(args){
 const [command,path,...rest]=args
 if(command==='validate'&&path&&rest.length===0){
  const p=readPlan(path);console.log(JSON.stringify({mode:'deployment-plan-valid',release:p.releaseCommit,stagingIsolated:true,expectedProblems:p.judge.expectedProblems,remoteChanged:false},null,2));return
 }
 if(command==='render-staging'&&path&&rest.length===2&&phases.includes(rest[0])&&rest[1]==='--confirm-render-only'){
  console.log(JSON.stringify(render(readPlan(path),rest[0]),null,2));return
 }
 throw Error('Invalid command')
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1]))try{main(process.argv.slice(2))}catch{console.error('Deployment plan stopped. Check the exact clean Git commit, separate staging resources, reviewed web build and command. No secrets or remote changes printed. See scripts/judge-staging/guide.md.');process.exitCode=1}
