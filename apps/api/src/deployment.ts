// Explicit deployment gates. The unconfigured local/legacy behavior remains unchanged.
type Env={APP_ENVIRONMENT?:string;APP_ORIGIN?:string;APP_RELEASE_ID?:string;STAGING_ALLOWED_GITHUB_IDS?:string;FREE_PILOT_ALLOWED_GITHUB_IDS?:string;FREE_PUBLIC_SIGNUPS?:string;FREE_PUBLIC_ACCOUNT_LIMIT?:string;FREE_PUBLIC_DAILY_ENROLLMENT?:string;JUDGE_ENABLED?:string;JUDGE_ADMISSIONS_PAUSED?:string;JUDGE_MODE?:string;JUDGE_CAPACITY_PROFILE?:string;JUDGE_PRIVATE_REGISTRY_KEY?:string;JUDGE_RUNNER_TOKEN?:string;JUDGE_OPERATIONS_TOKEN?:string;JUDGE_ARCHIVE_TOKEN?:string;JUDGE_ARCHIVE_KEY?:string;JUDGE_SOURCE_ARCHIVE?:unknown;JUDGE_OPERATIONS_REPAIR?:string;JUDGE_ARCHIVE_RECLAIM?:string;JUDGE_ARCHIVE_RESTORE?:string;JUDGE_ARCHIVE_CAPACITY?:string;JUDGE_ARCHIVE_AUTOMATION?:string}
export type PublicAccess={mode:'free-public';origin:string;release:string;allowed:Set<string>;judgeEnabled:false;admissionsPaused:true;signupOpen:boolean;accountLimit:number;dailyEnrollment:number}
type Access={mode:'legacy'}|{mode:'staging'|'free-pilot';origin:string;release:string;allowed:Set<string>;judgeEnabled:boolean;admissionsPaused:boolean}|PublicAccess
const bounded=(raw:string|undefined,min:number,max:number)=>raw!==undefined&&/^[1-9][0-9]*$/.test(raw)&&Number.isSafeInteger(Number(raw))&&Number(raw)>=min&&Number(raw)<=max
const validId=(v:string)=>/^[1-9][0-9]{0,15}$/.test(v)&&Number.isSafeInteger(Number(v))
export const admissionsPaused=(env:Env)=>env.JUDGE_ADMISSIONS_PAUSED!==undefined&&env.JUDGE_ADMISSIONS_PAUSED!=='false'
export function deploymentAccess(req:Request,env:Env):Access|null{
 const publicFlags=[env.FREE_PUBLIC_SIGNUPS,env.FREE_PUBLIC_ACCOUNT_LIMIT,env.FREE_PUBLIC_DAILY_ENROLLMENT]
 if(env.APP_ENVIRONMENT===undefined&&env.STAGING_ALLOWED_GITHUB_IDS===undefined&&env.FREE_PILOT_ALLOWED_GITHUB_IDS===undefined&&env.APP_RELEASE_ID===undefined&&publicFlags.every(v=>v===undefined))return {mode:'legacy'}
 const publicMode=env.APP_ENVIRONMENT==='free-public',free=env.APP_ENVIRONMENT==='free-pilot'||publicMode
 if(!free&&env.APP_ENVIRONMENT!=='staging')return null
 if(free?env.STAGING_ALLOWED_GITHUB_IDS!==undefined:env.FREE_PILOT_ALLOWED_GITHUB_IDS!==undefined)return null
 if(publicMode){
  if(!['true','false'].includes(env.FREE_PUBLIC_SIGNUPS??'')||!bounded(env.FREE_PUBLIC_ACCOUNT_LIMIT,1,500)||!bounded(env.FREE_PUBLIC_DAILY_ENROLLMENT,1,100)||Number(env.FREE_PUBLIC_DAILY_ENROLLMENT)>Number(env.FREE_PUBLIC_ACCOUNT_LIMIT))return null
 }else if(publicFlags.some(v=>v!==undefined))return null
 const raw=(free?env.FREE_PILOT_ALLOWED_GITHUB_IDS:env.STAGING_ALLOWED_GITHUB_IDS)??'',ids=raw?raw.split(','):[]
 // The original pilot allowlist may remain installed for rollback, but is not an
 // authorization source for public mode. Reject malformed leftovers.
 if(raw.length>(free?4800:1800)||(!publicMode&&ids.length<1)||ids.length>(free?500:100)||!ids.every(validId)||new Set(ids).size!==ids.length||!(/^[a-f0-9]{40}$/.test(env.APP_RELEASE_ID??'')))return null
 if(!['true','false'].includes(env.JUDGE_ENABLED??'')||!['true','false'].includes(env.JUDGE_ADMISSIONS_PAUSED??'')||env.JUDGE_ENABLED==='false'&&env.JUDGE_ADMISSIONS_PAUSED!=='true')return null
 if(free){
  // No combination of runner credentials or mutation flags can activate a free pilot judge.
  if(env.JUDGE_ENABLED!=='false'||env.JUDGE_ADMISSIONS_PAUSED!=='true'||env.JUDGE_MODE!==undefined||env.JUDGE_PRIVATE_REGISTRY_KEY!==undefined||env.JUDGE_CAPACITY_PROFILE!=='pilot'||[env.JUDGE_RUNNER_TOKEN,env.JUDGE_OPERATIONS_TOKEN,env.JUDGE_ARCHIVE_TOKEN,env.JUDGE_ARCHIVE_KEY,env.JUDGE_SOURCE_ARCHIVE].some(v=>v!==undefined)||[env.JUDGE_OPERATIONS_REPAIR,env.JUDGE_ARCHIVE_RECLAIM,env.JUDGE_ARCHIVE_RESTORE,env.JUDGE_ARCHIVE_CAPACITY,env.JUDGE_ARCHIVE_AUTOMATION].some(v=>v!=='false'))return null
 }else if(env.JUDGE_MODE!=='private-preview'||!['pilot','classroom'].includes(env.JUDGE_CAPACITY_PROFILE??''))return null
 try{
  const origin=new URL(env.APP_ORIGIN??''),request=new URL(req.url)
  if(origin.protocol!=='https:'||origin.origin!==env.APP_ORIGIN||origin.username||origin.password||origin.port||request.origin!==origin.origin)return null
  if(free&&!/^[a-z][a-z0-9-]*-free\.[a-z0-9][a-z0-9-]*\.workers\.dev$/.test(origin.hostname))return null
  if(publicMode)return {mode:'free-public',origin:origin.origin,release:env.APP_RELEASE_ID!,allowed:new Set(ids.map(id=>'gh:'+id)),judgeEnabled:false,admissionsPaused:true,signupOpen:env.FREE_PUBLIC_SIGNUPS==='true',accountLimit:Number(env.FREE_PUBLIC_ACCOUNT_LIMIT),dailyEnrollment:Number(env.FREE_PUBLIC_DAILY_ENROLLMENT)}
  return {mode:free?'free-pilot':'staging',origin:origin.origin,release:env.APP_RELEASE_ID!,allowed:new Set(ids.map(id=>'gh:'+id)),judgeEnabled:env.JUDGE_ENABLED==='true',admissionsPaused:admissionsPaused(env)}
 }catch{return null}
}
export function permitted(access:Access,id:string){return access.mode==='legacy'||access.mode==='free-public'||access.allowed.has(id)}
