import type {AccountEnv,Database,Statement} from './account.ts'
import type {PublicAccess} from './deployment.ts'
import {boundedJson,verifyGoogleToken} from './google-identity.ts'
type Provider='github'|'google'
type User={id:string;login:string}
type Identity={provider:Provider;subject:string;login:string}
type Cfg={origin:string;secure:boolean}
type Helpers={
 session:(req:Request,db:Database,secure:boolean)=>Promise<User|null>
 cookie:(req:Request,name:string)=>string
 setCookie:(name:string,value:string,age:number,secure:boolean)=>string
 sessionName:(secure:boolean)=>string
 redirect:(location:string,cookies?:string[])=>Response
 json:(data:unknown,status?:number)=>Response
 fail:(message:string,status:number)=>Response
 random:()=>string
 digest:(value:string)=>Promise<string>
 eq:(a:string,b:string)=>boolean
}
const validProvider=(v:unknown):v is Provider=>v==='github'||v==='google'
const validToken=(v:string)=>/^[A-Za-z0-9_-]{43}$/.test(v)
const SESSION_SECONDS=14*24*60*60,FLOW_SECONDS=600,FRESH_MS=10*60*1000,MAX_SESSIONS=12
const flowName=(p:Provider)=>'__Host-dsaverse_public_'+p
const providerLabel=(p:Provider)=>p==='github'?'GitHub':'Google'
const ghClient=(v:unknown)=>typeof v==='string'&&/^[A-Za-z0-9]{8,128}$/.test(v)&&!/^YOUR/i.test(v)
export const googleClient=(v:unknown)=>typeof v==='string'&&/^[A-Za-z0-9-]{8,180}\.apps\.googleusercontent\.com$/.test(v)&&!/^YOUR/i.test(v)
const secret=(v:unknown)=>typeof v==='string'&&v.length>=8&&v.length<=4096&&!/^YOUR_/i.test(v)
export function publicProviders(env:AccountEnv){return {github:ghClient(env.GITHUB_CLIENT_ID)&&secret(env.GITHUB_CLIENT_SECRET),google:googleClient(env.GOOGLE_CLIENT_ID)&&secret(env.GOOGLE_CLIENT_SECRET)}}
type Owner={user_id:string}
async function owner(db:Database,provider:Provider,subject:string){return await db.prepare('SELECT user_id FROM auth_identities WHERE provider=? AND subject=?').bind(provider,subject).first<Owner>()}
async function canonical(identity:Identity){
 if(identity.provider==='github')return {id:'gh:'+identity.subject,legacyId:identity.subject}
 const h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(identity.subject))),b=>b.toString(16).padStart(2,'0')).join('')
 return {id:'go:'+h,legacyId:'google:'+h}
}
export async function findOrEnroll(db:Database,access:PublicAccess,identity:Identity,now=Date.now()):Promise<string|null>{
 const old=await owner(db,identity.provider,identity.subject);if(old)return old.user_id
 if(!access.signupOpen)return null
 const key=await canonical(identity),day=Math.floor(now/86400000)*86400000
 // D1 executes this batch atomically. The indexed UTC-day and total checks
 // run inside the write statement, so competing callbacks cannot over-enroll.
 // github_id remains an untouchable legacy NOT NULL unique column for old
 // migrations. Google-only accounts receive a clearly namespaced sentinel.
 await db.batch([
  db.prepare('INSERT OR IGNORE INTO users(id,github_id,login,created_at,updated_at) SELECT ?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM auth_identities WHERE provider=? AND subject=?) AND (SELECT count(*) FROM users)<? AND (SELECT count(*) FROM users WHERE created_at>=?)<?').bind(key.id,key.legacyId,identity.login,now,now,identity.provider,identity.subject,access.accountLimit,day,access.dailyEnrollment),
  db.prepare('INSERT OR IGNORE INTO auth_identities(provider,subject,user_id,created_at) SELECT ?,?,id,? FROM users WHERE id=? AND github_id=?').bind(identity.provider,identity.subject,now,key.id,key.legacyId)
 ])
 return (await owner(db,identity.provider,identity.subject))?.user_id??null
}
async function freshSession(req:Request,db:Database,h:Helpers,cfg:Cfg,now=Date.now()){
 const token=h.cookie(req,h.sessionName(cfg.secure));if(!validToken(token))return null
 const hash=await h.digest(token)
 const row=await db.prepare('SELECT user_id,expires_at FROM sessions WHERE token_hash=? AND expires_at>?').bind(hash,now).first<{user_id:string;expires_at:number}>()
 return row?{...row,hash,fresh:row.expires_at>=now+SESSION_SECONDS*1000-FRESH_MS}:null
}
async function linkIdentity(db:Database,identity:Identity,sessionHash:string,user:string,now=Date.now()){
 // The session is verified again in the atomic insert, even if a different
 // tab signs out while the provider redirects. Existing mappings never move.
 await db.prepare('INSERT OR IGNORE INTO auth_identities(provider,subject,user_id,created_at) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM sessions WHERE token_hash=? AND user_id=? AND expires_at>=?)').bind(identity.provider,identity.subject,user,now,sessionHash,user,now+SESSION_SECONDS*1000-FRESH_MS).run()
 // A different subject already mapped for this provider, or a subject mapped
 // to a different workspace, results in conflict; no implicit merge.
 return (await owner(db,identity.provider,identity.subject))?.user_id===user
}
async function startSession(req:Request,db:Database,h:Helpers,cfg:Cfg,identity:Identity,user:string){
 const now=Date.now(),token=h.random(),hash=await h.digest(token),primary=await canonical(identity)
 const stmts:Statement[]=[]
 if(user===primary.id)stmts.push(db.prepare('UPDATE users SET login=?,updated_at=? WHERE id=?').bind(identity.login,now,user))
 stmts.push(db.prepare('DELETE FROM sessions WHERE token_hash IN (SELECT token_hash FROM sessions WHERE expires_at<=? ORDER BY expires_at LIMIT 50)').bind(now))
 const previous=h.cookie(req,h.sessionName(cfg.secure));if(validToken(previous))stmts.push(db.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await h.digest(previous)))
 // Explicit 12-device session bound; never delete another user's active session,
 // and never delete learner data. Keep the latest 11 before minting one more.
 stmts.push(db.prepare('DELETE FROM sessions WHERE user_id=? AND token_hash IN (SELECT token_hash FROM sessions WHERE user_id=? ORDER BY expires_at DESC,token_hash LIMIT -1 OFFSET ?)').bind(user,user,MAX_SESSIONS-1))
 stmts.push(db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').bind(hash,user,now+SESSION_SECONDS*1000))
 await db.batch(stmts)
 return h.setCookie(h.sessionName(cfg.secure),token,SESSION_SECONDS,cfg.secure)
}
function authorization(env:AccountEnv,provider:Provider,cfg:Cfg,state:string,nonce:string,challenge:string){
 const google=provider==='google',url=new URL(google?'https://accounts.google.com/o/oauth2/v2/auth':'https://github.com/login/oauth/authorize')
 // GitHub deliberately requests no private-data scope; Google requests only
 // basic OIDC profile, not email, Drive, Gmail, refresh tokens or cloud APIs.
 url.search=new URLSearchParams({client_id:(google?env.GOOGLE_CLIENT_ID:env.GITHUB_CLIENT_ID)!,redirect_uri:cfg.origin+'/api/auth/'+provider+'/callback',state,code_challenge:challenge,code_challenge_method:'S256',scope:google?'openid profile':'',...google?{response_type:'code',nonce,prompt:'select_account',access_type:'online'}:{}}).toString()
 return url.href
}
async function providerIdentity(env:AccountEnv,provider:Provider,cfg:Cfg,code:string,verifier:string,nonce:string):Promise<Identity>{
 const google=provider==='google'
 // Workers with compatibility dates before 2026-12-22 may reject redirect:'error'.
 // Manual mode never follows a redirect; boundedJson rejects all non-2xx
 // responses before reading credentials or identity claims.
 const exchange=await fetch(google?'https://oauth2.googleapis.com/token':'https://github.com/login/oauth/access_token',{method:'POST',redirect:'manual',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:(google?env.GOOGLE_CLIENT_ID:env.GITHUB_CLIENT_ID)!,client_secret:(google?env.GOOGLE_CLIENT_SECRET:env.GITHUB_CLIENT_SECRET)!,code,redirect_uri:cfg.origin+'/api/auth/'+provider+'/callback',code_verifier:verifier,...google?{grant_type:'authorization_code'}:{}}),signal:AbortSignal.timeout(10000)})
 const tokens=await boundedJson(exchange,32768)
 if(google){
  if(typeof tokens.id_token!=='string')throw Error('Missing Google identity token')
  const profile=await verifyGoogleToken(tokens.id_token,env.GOOGLE_CLIENT_ID!,nonce)
  return {provider,subject:profile.subject,login:profile.login}
 }
 if(typeof tokens.access_token!=='string'||!tokens.access_token||tokens.access_token.length>4096)throw Error('Missing GitHub access token')
 const profile=await boundedJson(await fetch('https://api.github.com/user',{headers:{Authorization:'Bearer '+tokens.access_token,Accept:'application/vnd.github+json','User-Agent':'DSAverse'},redirect:'manual',signal:AbortSignal.timeout(10000)}),65536)
 if(!Number.isSafeInteger(profile.id)||Number(profile.id)<1||typeof profile.login!=='string'||! /^[-A-Za-z0-9]{1,39}$/.test(profile.login))throw Error('Invalid GitHub profile')
 return {provider,subject:String(profile.id),login:profile.login}
}
export async function publicAuthRoutes(req:Request,env:AccountEnv,db:Database,cfg:Cfg,access:PublicAccess,h:Helpers):Promise<Response|null>{
 const url=new URL(req.url),path=url.pathname,method=req.method,providers=publicProviders(env)
 if(path==='/api/auth/session'&&method==='GET'){
  try{
   const user=await h.session(req,db,cfg.secure)
   const linked=user?(await db.prepare('SELECT provider FROM auth_identities WHERE user_id=? ORDER BY provider').bind(user.id).all<{provider:Provider}>()).results.map(r=>r.provider).filter(validProvider):[]
   return h.json({user,configured:providers.github||providers.google,browserOnly:true,publicAuth:true,providers,linkedProviders:linked,signupOpen:access.signupOpen})
  }catch{return h.fail('Account storage unavailable.',503)}
 }
 const match=path.match(/^\/api\/auth\/(github|google)\/(start|callback|link)$/)
 if(!match)return null
 const provider=match[1] as Provider,action=match[2],cookieName=flowName(provider)
 const clear=h.setCookie(cookieName,'',0,cfg.secure)
 const finish=(reason:string)=>h.redirect(cfg.origin+'/account'+(reason?'?auth='+reason:''),[clear])
 if(!providers[provider])return action==='link'?h.fail(providerLabel(provider)+' sign-in is not configured.',503):finish('unconfigured')
 if(action==='start'&&method==='GET'||action==='link'&&method==='POST'){
  try{
   // Link initiation is same-origin POST only, scoped to the current recently
   // authenticated browser session (proof of ownership of the destination).
   let ownerHash='-',intent='login'
   if(action==='link'){
    if(req.headers.get('Origin')!==cfg.origin)return h.fail('Request origin not allowed.',403)
    const current=await freshSession(req,db,h,cfg)
    if(!current)return h.fail('Sign in required.',401)
    if(current.user_id!==req.headers.get('X-DSAverse-User'))return h.fail('Account changed. Refresh your session.',409)
    if(!current.fresh)return h.fail('Sign out, sign in again, then link within 10 minutes.',403)
    if(await db.prepare('SELECT 1 AS present FROM auth_identities WHERE user_id=? AND provider=?').bind(current.user_id,provider).first())return h.fail(providerLabel(provider)+' is already connected.',409)
    intent='link';ownerHash=current.hash
   }
   const state=h.random(),verifier=h.random(),nonce=h.random(),stamp=String(Date.now())
   const location=authorization(env,provider,cfg,state,nonce,await h.digest(verifier))
   const cookie=h.setCookie(cookieName,[state,verifier,nonce,stamp,intent,ownerHash].join('.'),FLOW_SECONDS,cfg.secure)
   if(action==='link'){const r=h.json({location});r.headers.append('Set-Cookie',cookie);return r}
   return h.redirect(location,[cookie])
  }catch{return action==='link'?h.fail('Unable to start account linking.',503):finish('failed')}
 }
 if(action!=='callback'||method!=='GET')return h.fail('Route not found.',404)
 // Separate provider cookies, same-origin callback, bounded flow age, state,
 // PKCE and Google nonce protect against CSRF, mix-up and replay.
 const fields=h.cookie(req,cookieName).split('.')
 if(fields.length!==6)return finish('failed')
 const [state,verifier,nonce,stamp,intent,ownerHash]=fields,code=url.searchParams.get('code'),returned=url.searchParams.get('state'),now=Date.now(),age=now-Number(stamp)
 if(!code||code.length>2048||!returned||!validToken(state)||!h.eq(state,returned)||!validToken(verifier)||!validToken(nonce)||!/^\d{13}$/.test(stamp)||age<0||age>FLOW_SECONDS*1000||!['login','link'].includes(intent)||!(intent==='link'?validToken(ownerHash):ownerHash==='-')||url.searchParams.has('error')||url.searchParams.getAll('code').length!==1||url.searchParams.getAll('state').length!==1)return finish('failed')
 try{
  const current=intent==='link'?await freshSession(req,db,h,cfg):null
  if(intent==='link'&&(!current||!current.fresh||!h.eq(ownerHash,current.hash)))return finish('reauth')
  const identity=await providerIdentity(env,provider,cfg,code,verifier,nonce)
  if(intent==='link'){
   // Keep the destination session and canonical workspace unchanged.
   if(!current||!await linkIdentity(db,identity,current.hash,current.user_id))return finish('link-conflict')
   return finish('linked')
  }
  const user=await findOrEnroll(db,access,identity)
  if(!user)return finish('enrollment')
  const sessionCookie=await startSession(req,db,h,cfg,identity,user)
  return h.redirect(cfg.origin+'/account',[clear,sessionCookie])
 }catch{return finish('failed')}
}
