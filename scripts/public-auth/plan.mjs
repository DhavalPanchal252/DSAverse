// Render locally only. No cloud mutations, paid resources, or secrets.
import {readFileSync,writeFileSync,lstatSync,mkdirSync,existsSync,realpathSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {root,requireCleanCommit,inspectBuild} from '../judge-staging/plan.mjs'
import {validateFreePlan,freeConfig} from '../free-tier/plan.mjs'
import {createFreeAssets} from '../free-tier/assets.mjs'
const extra=['googleClientId','signupOpen','accountLimit','dailyEnrollment']
const fail=()=>{throw Error('Invalid public-auth plan')}
const base=p=>Object.fromEntries(Object.entries(p).filter(([k])=>!extra.includes(k)))
export function validatePublicPlan(p){
 if(!p||typeof p!=='object'||Array.isArray(p)||!extra.every(k=>Object.hasOwn(p,k)))fail()
 validateFreePlan(base(p))
 if(p.googleClientId!==null&&(typeof p.googleClientId!=='string'||! /^[A-Za-z0-9-]{8,180}\.apps\.googleusercontent\.com$/.test(p.googleClientId)||/^YOUR/i.test(p.googleClientId)))fail()
 if(typeof p.signupOpen!=='boolean'||!Number.isInteger(p.accountLimit)||p.accountLimit<1||p.accountLimit>500||!Number.isInteger(p.dailyEnrollment)||p.dailyEnrollment<1||p.dailyEnrollment>Math.min(100,p.accountLimit))fail()
 return p
}
export function readPublicPlan(path){
 const st=lstatSync(resolve(path));if(!st.isFile()||st.size<2||st.size>16384)fail()
 return validatePublicPlan(JSON.parse(readFileSync(path,'utf8').replace(/^\uFEFF/,'')))
}
export function publicConfig(plan){
 const p=validatePublicPlan(plan),cfg=freeConfig(base(p))
 Object.assign(cfg.vars,{APP_ENVIRONMENT:'free-public',FREE_PUBLIC_SIGNUPS:String(p.signupOpen),FREE_PUBLIC_ACCOUNT_LIMIT:String(p.accountLimit),FREE_PUBLIC_DAILY_ENROLLMENT:String(p.dailyEnrollment)})
 if(p.googleClientId)cfg.vars.GOOGLE_CLIENT_ID=p.googleClientId
 return cfg
}
export function configStem(plan){
 const p=validatePublicPlan(plan),hash=createHash('sha256').update(JSON.stringify(Object.entries(p).sort(([a],[b])=>a.localeCompare(b)))).digest('hex').slice(0,16)
 return 'dsaverse-public-'+p.releaseCommit+'-'+(p.signupOpen?'open':'closed')+'-'+hash
}
export function renderPublic(plan,project=root){
 validatePublicPlan(plan);requireCleanCommit(plan,project);inspectBuild(project)
 const api=join(project,'apps/api'),dir=join(api,'.wrangler')
 const comparable=path=>process.platform==='win32'?path.toLowerCase():path
 if(!lstatSync(api).isDirectory()||comparable(realpathSync(api))!==comparable(resolve(api)))throw Error('Invalid project location')
 if(!existsSync(dir))mkdirSync(dir,{mode:0o700})
 if(!lstatSync(dir).isDirectory())throw Error('Invalid generated config directory')
 const stem=configStem(plan),file=join(dir,stem+'.json'),reportPath=join(dir,stem+'-assets.json')
 if(existsSync(file)||existsSync(reportPath))throw Error('Reviewed public config already exists; use its path')
 const report=createFreeAssets(join(project,'apps/web/dist'),join(dir,'dsaverse-free-assets-'+plan.releaseCommit))
 writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n',{flag:'wx',mode:0o600})
 writeFileSync(file,JSON.stringify(publicConfig(plan),null,2)+'\n',{flag:'wx',mode:0o600})
 return {mode:'free-public-rendered',release:plan.releaseCommit,configPath:'apps/api/.wrangler/'+stem+'.json',origin:plan.origin,signupOpen:plan.signupOpen,accountLimit:plan.accountLimit,dailyEnrollment:plan.dailyEnrollment,assets:report,cloudChanged:false}
}
function main(args){
 const [command,path,...rest]=args
 if(command==='validate'&&path&&!rest.length){const p=readPublicPlan(path);console.log(JSON.stringify({mode:'public-plan-valid',release:p.releaseCommit,origin:p.origin,signupOpen:p.signupOpen,accountLimit:p.accountLimit,dailyEnrollment:p.dailyEnrollment,cloudChanged:false},null,2));return}
 if(command==='path'&&path&&!rest.length){console.log('.wrangler/'+configStem(readPublicPlan(path))+'.json');return}
 if(command==='render'&&path&&rest.length===1&&rest[0]==='--confirm-render-only'){console.log(JSON.stringify(renderPublic(readPublicPlan(path)),null,2));return}
 throw Error('Invalid command')
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1]))try{main(process.argv.slice(2))}catch{console.error('Public-auth plan stopped. Check resource IDs, exact clean commit, reviewed build and command. No cloud changes. See scripts/public-auth/guide.md.');process.exitCode=1}
