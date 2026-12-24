// Optional staging gate. The default (unconfigured legacy/local deployment) is unchanged.
// A staged deployment is bound to one HTTPS origin and an exact test-account allowlist.
type Env={APP_ENVIRONMENT?:string;APP_ORIGIN?:string;APP_RELEASE_ID?:string;STAGING_ALLOWED_GITHUB_IDS?:string;JUDGE_ENABLED?:string;JUDGE_ADMISSIONS_PAUSED?:string;JUDGE_MODE?:string;JUDGE_CAPACITY_PROFILE?:string}
type Access={mode:'legacy'}|{mode:'staging';origin:string;release:string;allowed:Set<string>;judgeEnabled:boolean;admissionsPaused:boolean}
const validId=(v:string)=>/^[1-9][0-9]{0,15}$/.test(v)&&Number.isSafeInteger(Number(v))
export const admissionsPaused=(env:Env)=>env.JUDGE_ADMISSIONS_PAUSED!==undefined&&env.JUDGE_ADMISSIONS_PAUSED!=='false'
export function deploymentAccess(req:Request,env:Env):Access|null{
 if(env.APP_ENVIRONMENT===undefined&&env.STAGING_ALLOWED_GITHUB_IDS===undefined&&env.APP_RELEASE_ID===undefined)return {mode:'legacy'}
 // Production remains the legacy configuration until separately reviewed.
 if(env.APP_ENVIRONMENT!=='staging')return null
 const raw=env.STAGING_ALLOWED_GITHUB_IDS??'',ids=raw.split(',')
 if(raw.length>1800||ids.length<1||ids.length>100||!ids.every(validId)||new Set(ids).size!==ids.length||!(/^[a-f0-9]{40}$/.test(env.APP_RELEASE_ID??'')))return null
 if(!['true','false'].includes(env.JUDGE_ENABLED??'')||!['true','false'].includes(env.JUDGE_ADMISSIONS_PAUSED??'')||env.JUDGE_ENABLED==='false'&&env.JUDGE_ADMISSIONS_PAUSED!=='true')return null
 if(env.JUDGE_MODE!=='private-preview'||!['pilot','classroom'].includes(env.JUDGE_CAPACITY_PROFILE??''))return null
 try{
  const origin=new URL(env.APP_ORIGIN??''),request=new URL(req.url)
  if(origin.protocol!=='https:'||origin.origin!==env.APP_ORIGIN||origin.username||origin.password||origin.port||request.origin!==origin.origin)return null
  return {mode:'staging',origin:origin.origin,release:env.APP_RELEASE_ID!,allowed:new Set(ids.map(id=>'gh:'+id)),judgeEnabled:env.JUDGE_ENABLED==='true',admissionsPaused:admissionsPaused(env)}
 }catch{return null}
}
export function permitted(access:Access,id:string){return access.mode==='legacy'||access.allowed.has(id)}
