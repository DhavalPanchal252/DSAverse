import { judgeApi, runnerApi } from './judge/api.ts'
import { operationsApi } from './judge/operations.ts'
import { archiveApi,type ArchiveBucket } from './judge/archive.ts'
import { workspaceApi } from './workspace.ts'
import { allowedRows } from './allowed-rows'
import { deploymentAccess,permitted } from './deployment.ts'
import type { StaticAssets } from './compiler-assets.ts'
import { conditionalProgress } from './progress-validator.ts'
import { limits as judgeLimits } from './judge/releases.ts'
import { publicAuthRoutes } from './public-auth.ts'

export interface Statement {
  bind(...values: (string | number | null)[]): Statement
  first<T>(): Promise<T | null>
  all<T>(): Promise<{ results: T[] }>
  run(): Promise<unknown>
}
export interface Database { prepare(sql: string): Statement; batch(stmts: Statement[]): Promise<unknown[]> }
export interface AccountEnv { DB?: Database; ASSETS?: StaticAssets; APP_ORIGIN?: string; APP_ENVIRONMENT?: string; APP_RELEASE_ID?: string; STAGING_ALLOWED_GITHUB_IDS?: string; FREE_PILOT_ALLOWED_GITHUB_IDS?: string; FREE_PUBLIC_SIGNUPS?:string; FREE_PUBLIC_ACCOUNT_LIMIT?:string; FREE_PUBLIC_DAILY_ENROLLMENT?:string; GOOGLE_CLIENT_ID?:string; GOOGLE_CLIENT_SECRET?:string; JUDGE_ADMISSIONS_PAUSED?: string; GITHUB_CLIENT_ID?: string; GITHUB_CLIENT_SECRET?: string; JUDGE_ENABLED?: string; JUDGE_RUNNER_TOKEN?: string; JUDGE_MODE?: string; JUDGE_PRIVATE_REGISTRY_KEY?: string; JUDGE_CAPACITY_PROFILE?: string; JUDGE_OPERATIONS_TOKEN?: string; JUDGE_OPERATIONS_REPAIR?: string; JUDGE_SOURCE_ARCHIVE?: ArchiveBucket; JUDGE_ARCHIVE_TOKEN?: string; JUDGE_ARCHIVE_KEY?: string; JUDGE_ARCHIVE_RECLAIM?: string; JUDGE_ARCHIVE_AUTOMATION?: string; JUDGE_ARCHIVE_RESTORE?: string; JUDGE_ARCHIVE_CAPACITY?: string }
type Profile = { id: string; login: string }
type Patch = { done?: boolean; bookmark?: boolean; note?: string }
export type Mutation = { id: string; key: string; patch: Patch; mode: 'edit' | 'import' }
const sessionName=(secure:boolean)=>secure?'__Host-dsaverse_session':'dsaverse_session'
const flowName=(secure:boolean)=>secure?'__Host-dsaverse_oauth':'dsaverse_oauth'
const SESSION_SECONDS=14*24*60*60, FLOW_SECONDS=600, MAX_BODY=600000
const utf8=new TextEncoder()
const random=()=>base64url(crypto.getRandomValues(new Uint8Array(32)))
function base64url(bytes: Uint8Array){return btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
async function digest(value:string){return base64url(new Uint8Array(await crypto.subtle.digest('SHA-256',utf8.encode(value))))}
function eq(a:string,b:string){if(a.length!==b.length)return false;let v=0;for(let i=0;i<a.length;i++)v|=a.charCodeAt(i)^b.charCodeAt(i);return v===0}
function json(data:unknown,status=200){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})}
const fail=(message:string,status:number)=>json({error:message},status)
function config(env:AccountEnv){
  try{
    const u=new URL(env.APP_ORIGIN??'')
    if(u.origin!==env.APP_ORIGIN||u.username||u.password||!(u.protocol==='https:'||u.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(u.hostname)))return null
    return {origin:u.origin,secure:u.protocol==='https:'}
  }catch{return null}
}
function cookie(req:Request,name:string){return req.headers.get('Cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='))?.slice(name.length+1)??''}
function setCookie(name:string,value:string,age:number,secure:boolean){return `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure?'; Secure':''}`}
function redirect(location:string,cookies:string[]=[]){const h=new Headers({Location:location,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});for(const c of cookies)h.append('Set-Cookie',c);return new Response(null,{status:302,headers:h})}
const ready=(env:AccountEnv)=>Boolean(env.DB&&config(env)&&env.GITHUB_CLIENT_ID&&!env.GITHUB_CLIENT_ID.startsWith('YOUR_')&&env.GITHUB_CLIENT_SECRET&&!env.GITHUB_CLIENT_SECRET.startsWith('YOUR_'))
async function session(req:Request,db:Database,secure:boolean):Promise<Profile|null>{
  const token=cookie(req,sessionName(secure))
  if(!/^[A-Za-z0-9_-]{43}$/.test(token))return null
  return db.prepare('SELECT u.id,u.login FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?').bind(await digest(token),Date.now()).first<Profile>()
}
function csrf(req:Request,origin:string){return req.headers.get('Origin')===origin}
function validUuid(s:unknown):s is string{return typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)}
function object(s:unknown):s is Record<string,unknown>{return !!s&&typeof s==='object'&&!Array.isArray(s)}
export function parseMutations(value:unknown):Mutation[]|null{
  if(!object(value)||!Array.isArray(value.changes)||value.changes.length<1||value.changes.length>20)return null
  const seen=new Set<string>(), result:Mutation[]=[]
  for(const m of value.changes){
    if(!object(m)||!validUuid(m.id)||seen.has(m.id)||typeof m.key!=='string'||!allowedRows.has(m.key)||!object(m.patch)||!['edit','import'].includes(String(m.mode)))return null
    const patch:Patch={}
    for(const [k,v] of Object.entries(m.patch)){
      if(k==='done'||k==='bookmark'){if(typeof v!=='boolean')return null;patch[k]=v}
      else if(k==='note'){if(typeof v!=='string'||v.length>4000)return null;patch.note=v}
      else return null
    }
    if(!Object.keys(patch).length)return null
    seen.add(m.id);result.push({id:m.id,key:m.key,patch,mode:m.mode as Mutation['mode']})
  }
  return result
}
async function readJson(req:Request,max=MAX_BODY):Promise<unknown>{
  if(!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')??''))throw new Error('Invalid body')
  const length=Number(req.headers.get('Content-Length')??0);if(length>max)throw new Error('Invalid body')
  if(!req.body)throw new Error('Invalid body')
  const reader=req.body.getReader(),chunks:Uint8Array[]=[];let size=0
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw new Error('Invalid body')}chunks.push(value)}}finally{reader.releaseLock()}
  const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
}
export async function applyMutations(db:Database,user:string,changes:Mutation[]){
 const now=Date.now(),stmts:Statement[]=[]
 for(const m of changes){
   const p=m.patch
   // Receipt and update are in the same atomic D1 batch. Replay never overwrites newer changes.
   const insert='INSERT INTO roadmap_progress(user_id,row_key,done,bookmark,note,updated_at) SELECT ?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM progress_receipts WHERE user_id=? AND mutation_id=?)'
   const upsert=m.mode==='import'?' ON CONFLICT(user_id,row_key) DO NOTHING':' ON CONFLICT(user_id,row_key) DO UPDATE SET done=CASE WHEN ? THEN excluded.done ELSE roadmap_progress.done END,bookmark=CASE WHEN ? THEN excluded.bookmark ELSE roadmap_progress.bookmark END,note=CASE WHEN ? THEN excluded.note ELSE roadmap_progress.note END,updated_at=excluded.updated_at'
   const args:(string|number)[]=[user,m.key,p.done===true?1:0,p.bookmark===true?1:0,p.note??'',now,user,m.id]
   if(m.mode==='edit')args.push(p.done!==undefined?1:0,p.bookmark!==undefined?1:0,p.note!==undefined?1:0)
   stmts.push(db.prepare(insert+upsert).bind(...args),db.prepare('INSERT OR IGNORE INTO progress_receipts(user_id,mutation_id,created_at) VALUES(?,?,?)').bind(user,m.id,now))
 }
 await db.batch(stmts)
}
export async function accountApi(req:Request,env:AccountEnv):Promise<Response>{
 const url=new URL(req.url),path=url.pathname,method=req.method,cfg=config(env),db=env.DB
 const access=deploymentAccess(req,env)
 if(!access)return fail('Deployment configuration unavailable.',503)
 const free=access.mode==='free-pilot'||access.mode==='free-public'
 if(free&&/^\/api\/judge\/(?:archive|ops|runner)(?:\/|$)/.test(path))return fail('Server judge is disabled for this browser-only pilot.',403)
 if(path.startsWith('/api/judge/archive/'))return archiveApi(req,env,readJson,json)
 if(path.startsWith('/api/judge/ops/'))return operationsApi(req,env,readJson,json)
 if(path.startsWith('/api/judge/runner/'))return runnerApi(req,env,readJson,json)
 if(access.mode==='free-public'&&cfg&&db){
   const result=await publicAuthRoutes(req,env,db,cfg,access,{session,cookie,setCookie,sessionName,redirect,json,fail,random,digest,eq});if(result)return result
 }
 if(path==='/api/auth/session'&&method==='GET'){
   if(!cfg||!db)return json({user:null,configured:false,...free?{browserOnly:true}:{}})
   try{const user=await session(req,db,cfg.secure);return json({user:user&&permitted(access,user.id)?user:null,configured:ready(env),...free?{browserOnly:true}:{}})}catch{return fail('Account storage unavailable.',503)}
 }
 if(!cfg||!db)return fail('Account storage is not configured.',503)
 const {origin,secure}=cfg,sessionCookie=sessionName(secure),flowCookie=flowName(secure)
 if(path==='/api/auth/github/start'&&method==='GET'){
   if(!ready(env))return redirect(origin+'/account?auth=unconfigured')
   const state=random(),verifier=random()
   const auth=new URL('https://github.com/login/oauth/authorize')
   auth.search=new URLSearchParams({client_id:env.GITHUB_CLIENT_ID!,redirect_uri:origin+'/api/auth/github/callback',state,code_challenge:await digest(verifier),code_challenge_method:'S256',scope:''}).toString()
   return redirect(auth.href,[setCookie(flowCookie,state+'.'+verifier,FLOW_SECONDS,secure)])
 }
 if(path==='/api/auth/github/callback'&&method==='GET'){
   const clear=setCookie(flowCookie,'',0,secure)
   const denied=()=>redirect(origin+'/account?auth=failed',[clear])
   const [state,verifier]=cookie(req,flowCookie).split('.'),code=url.searchParams.get('code'),returned=url.searchParams.get('state')
   if(!ready(env)||!code||code.length>512||!state||!verifier||!returned||!eq(state,returned)||!/^[-\w]{43}$/.test(verifier)||url.searchParams.has('error'))return denied()
   try{
     const exchange=await fetch('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:env.GITHUB_CLIENT_ID!,client_secret:env.GITHUB_CLIENT_SECRET!,code,redirect_uri:origin+'/api/auth/github/callback',code_verifier:verifier}),signal:AbortSignal.timeout(10000)})
     const token=await exchange.json() as {access_token?:string}
     if(!exchange.ok||typeof token.access_token!=='string')return denied()
     const res=await fetch('https://api.github.com/user',{headers:{Authorization:'Bearer '+token.access_token,Accept:'application/vnd.github+json','User-Agent':'DSAverse'},signal:AbortSignal.timeout(10000)})
     const gh=await res.json() as {id?:number;login?:string}
     if(!res.ok||!Number.isSafeInteger(gh.id)||!gh.id||gh.id<1||typeof gh.login!=='string'||!/^[-A-Za-z0-9]{1,39}$/.test(gh.login))return denied()
     const id='gh:'+gh.id
     if(!permitted(access,id))return denied()
     const now=Date.now(),newToken=random()
     const stmts=[db.prepare('INSERT INTO users(id,github_id,login,created_at,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET login=excluded.login,updated_at=excluded.updated_at').bind(id,String(gh.id),gh.login,now,now),db.prepare('DELETE FROM sessions WHERE expires_at<=?').bind(now)]
     const old=cookie(req,sessionCookie);if(/^[A-Za-z0-9_-]{43}$/.test(old))stmts.push(db.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await digest(old)))
     stmts.push(db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').bind(await digest(newToken),id,now+SESSION_SECONDS*1000))
     await db.batch(stmts)
     return redirect(origin+'/account',[clear,setCookie(sessionCookie,newToken,SESSION_SECONDS,secure)])
   }catch{return denied()}
 }
 try{
   // Same-origin write checks protect cookie-authenticated requests.
   if(method!=='GET'&&!csrf(req,origin))return fail('Request origin not allowed.',403)
   const user=await session(req,db,secure)
   if(!user||!permitted(access,user.id))return fail('Sign in required.',401)
   if(req.headers.get('X-DSAverse-User')!==user.id)return fail('Account changed. Refresh your session.',409)
   if(path==='/api/auth/logout'&&method==='POST'){
     const token=cookie(req,sessionCookie);await db.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await digest(token)).run()
     const response=json({ok:true});response.headers.append('Set-Cookie',setCookie(sessionCookie,'',0,secure));return response
   }
   if(path.startsWith('/api/judge/')){
     if(free){
       if(method!=='GET')return fail('Server submissions are disabled for this browser-only pilot.',503)
       if(path==='/api/judge/problems')return json({enabled:false,ready:false,verification:'unconfigured',problems:[],limits:{sourceBytes:judgeLimits.sourceBytes,activePerUser:judgeLimits.activePerUser,history:judgeLimits.history,perMinute:judgeLimits.perMinute,perDay:judgeLimits.perDay}})
     }
     return await judgeApi(req,db,user.id,env,readJson,json)
   }
   if(path==='/api/workspace')return await workspaceApi(req,db,user.id,readJson,json)
   if(path==='/api/progress/notes/history'&&method==='GET'){
     const raw=url.searchParams.get('before'),before=raw===null?Number.MAX_SAFE_INTEGER:Number(raw)
     if(!Number.isSafeInteger(before)||before<=0)return fail('Invalid note history cursor.',400)
     const result=await db.prepare('SELECT id,row_key,note,replaced_at FROM roadmap_note_versions WHERE user_id=? AND id<? ORDER BY id DESC LIMIT 21').bind(user.id,before).all<{id:number;row_key:string;note:string;replaced_at:number}>()
     const rows=result.results.slice(0,20)
     return json({rows,next:result.results.length>20?rows.at(-1)?.id:null})
   }
   if(path==='/api/progress'&&method==='GET'){
     if(free)return await conditionalProgress(db,user.id,req,allowedRows)
     const result=await db.prepare('SELECT row_key,done,bookmark,note FROM roadmap_progress WHERE user_id=? ORDER BY row_key').bind(user.id).all<{row_key:string;done:number;bookmark:number;note:string}>()
     const state:Record<string,Patch>={}
     for(const r of result.results)if(allowedRows.has(r.row_key))state[r.row_key]={done:r.done===1,bookmark:r.bookmark===1,note:r.note}
     return json({state})
   }
   if(path==='/api/progress'&&method==='PATCH'){
     let changes:Mutation[]|null
     try{changes=parseMutations(await readJson(req))}catch{return fail('Invalid progress payload.',400)}
     if(!changes)return fail('Invalid progress payload.',400)
     await applyMutations(db,user.id,changes)
     return json({accepted:changes.map(m=>m.id)})
   }
   return fail('Route not found.',404)
 }catch{return fail('Account storage temporarily unavailable.',503)}
}
