// No cloud provisioning, payment setup, remote database action or deployment.
// Only generate a separate, verified, browser-only workers.dev configuration.
import {readFileSync,writeFileSync,lstatSync,mkdirSync,existsSync,realpathSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {root,originFor,requireCleanCommit,inspectBuild} from '../judge-staging/plan.mjs'
import {createFreeAssets} from './assets.mjs'
const fields=['version','releaseCommit','origin','workerName','databaseName','databaseId','githubClientId']
const fail=()=>{throw Error('Invalid free-pilot plan; use its own workers.dev Worker, D1 and OAuth app')}
export function validateFreePlan(p){
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length!==fields.length||!fields.every(k=>Object.hasOwn(p,k))||p.version!==1||typeof p.releaseCommit!=='string'||!/^[a-f0-9]{40}$/.test(p.releaseCommit)||/^(.)\1+$/.test(p.releaseCommit))fail()
 for(const name of [p.workerName,p.databaseName])if(typeof name!=='string'||!/^[a-z][a-z0-9-]{1,43}-free$/.test(name)||name.includes('--'))fail()
 originFor(p.origin,'workers-dev',p.workerName)
 if(typeof p.databaseId!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(p.databaseId)||/^0{8}-0{4}-0{4}-0{4}-0{12}$/.test(p.databaseId))fail()
 if(typeof p.githubClientId!=='string'||!/^[A-Za-z0-9]{8,128}$/.test(p.githubClientId)||/^(?:your|replace|example|placeholder)/i.test(p.githubClientId))fail()
 return p
}
export function readFreePlan(path){
 const st=lstatSync(resolve(path));if(!st.isFile()||st.size<2||st.size>16384)fail()
 return validateFreePlan(JSON.parse(readFileSync(path,'utf8')))
}
export function freeConfig(plan){
 const p=validateFreePlan(plan)
 return {
  name:p.workerName,main:'../src/index.ts',compatibility_date:'2026-12-13',workers_dev:true,preview_urls:false,
  assets:{directory:'./dsaverse-free-assets-'+p.releaseCommit,binding:'ASSETS',not_found_handling:'single-page-application',run_worker_first:['/api','/api/*']},
  vars:{APP_ENVIRONMENT:'free-pilot',APP_ORIGIN:p.origin,APP_RELEASE_ID:p.releaseCommit,GITHUB_CLIENT_ID:p.githubClientId,JUDGE_ENABLED:'false',JUDGE_ADMISSIONS_PAUSED:'true',JUDGE_CAPACITY_PROFILE:'pilot',JUDGE_OPERATIONS_REPAIR:'false',JUDGE_ARCHIVE_RECLAIM:'false',JUDGE_ARCHIVE_RESTORE:'false',JUDGE_ARCHIVE_CAPACITY:'false',JUDGE_ARCHIVE_AUTOMATION:'false'},
  d1_databases:[{binding:'DB',database_name:p.databaseName,database_id:p.databaseId,migrations_dir:'../migrations'}]
 }
}
export function renderFree(plan,project=root){
 validateFreePlan(plan);requireCleanCommit(plan,project);inspectBuild(project)
 const api=join(project,'apps/api'),dir=join(api,'.wrangler')
 const comparable=path=>process.platform==='win32'?path.toLowerCase():path
 if(!lstatSync(api).isDirectory()||comparable(realpathSync(api))!==comparable(resolve(api)))throw Error('Invalid project location')
 if(!existsSync(dir))mkdirSync(dir,{mode:0o700})
 if(!lstatSync(dir).isDirectory())throw Error('Invalid generated config directory')
 const stem='dsaverse-free-'+plan.releaseCommit,file=join(dir,stem+'.json'),reportPath=join(dir,stem+'-assets.json')
 if(existsSync(file)||existsSync(reportPath))throw Error('Reviewed free config exists; use a fresh clean checkout for a changed release')
 const report=createFreeAssets(join(project,'apps/web/dist'),join(dir,'dsaverse-free-assets-'+plan.releaseCommit))
 writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n',{flag:'wx',mode:0o600})
 writeFileSync(file,JSON.stringify(freeConfig(plan),null,2)+'\n',{flag:'wx',mode:0o600})
 return {mode:'free-pilot-rendered',release:plan.releaseCommit,configPath:'apps/api/.wrangler/'+stem+'.json',origin:plan.origin,assets:report,cloudChanged:false}
}
function main(args){
 const [command,path,...rest]=args
 if(command==='validate'&&path&&!rest.length){const p=readFreePlan(path);console.log(JSON.stringify({mode:'free-plan-valid',release:p.releaseCommit,origin:p.origin,cloudChanged:false},null,2));return}
 if(command==='render'&&path&&rest.length===1&&rest[0]==='--confirm-render-only'){console.log(JSON.stringify(renderFree(readFreePlan(path)),null,2));return}
 throw Error('Invalid command')
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1]))try{main(process.argv.slice(2))}catch{console.error('Free-pilot plan stopped. Check real resource IDs, exact clean Git commit, reviewed web build and command. No cloud changes. See scripts/free-tier/guide.md.');process.exitCode=1}
