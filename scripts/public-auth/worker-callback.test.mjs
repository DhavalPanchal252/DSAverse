// Local Miniflare/D1 only, no real OAuth provider or cloud resource contact.
import assert from 'node:assert/strict'
import test from 'node:test'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash,randomBytes,randomUUID,generateKeyPairSync,sign} from 'node:crypto'
import {publicConfig} from './plan.mjs'
const reqApi=createRequire(new URL('../../apps/api/package.json',import.meta.url)),reqWrangler=createRequire(reqApi.resolve('wrangler/package.json'))
const {Miniflare,convertV4MiniflareOptions}=reqWrangler('miniflare')
const {build}=reqWrangler('esbuild')
test('actual compatibility-date Worker completes OAuth callbacks and rejects provider redirects',{timeout:90000},async()=>{
const script=(await build({entryPoints:[fileURLToPath(new URL('../../apps/api/src/index.ts',import.meta.url))],bundle:true,format:'esm',platform:'browser',write:false})).outputFiles[0].text
const origin='https://dsaverse-free.syntheticacct.workers.dev',googleClientId='1234567890-synthetic.apps.googleusercontent.com'
const config=publicConfig({version:1,releaseCommit:'ab'.repeat(20),origin,workerName:'dsaverse-free',databaseName:'dsaverse-free',databaseId:randomUUID(),githubClientId:'SyntheticClient',googleClientId,signupOpen:false,accountLimit:20,dailyEnrollment:10})
const calls=[]
const githubToken='https://github.com/login/oauth/access_token',githubProfile='https://api.github.com/user',googleToken='https://oauth2.googleapis.com/token',jwks='https://www.googleapis.com/oauth2/v3/certs'
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048})
const key={...publicKey.export({format:'jwk'}),kid:'runtime-fixture',alg:'RS256',use:'sig'}
const enc=o=>Buffer.from(JSON.stringify(o)).toString('base64url')
let nonce='',challenge='',subject='linked-google',redirectAt='',githubId=1
const jwt=()=>{
 const now=Math.floor(Date.now()/1000)
 const body=enc({alg:'RS256',kid:key.kid})+'.'+enc({iss:'https://accounts.google.com',aud:googleClientId,sub:subject,name:'Google Learner',nonce,iat:now,exp:now+3600})
 return body+'.'+sign('RSA-SHA256',Buffer.from(body),privateKey).toString('base64url')
}
const outboundService=async req=>{
 const u=new URL(req.url);calls.push(u.origin+u.pathname)
 if(u.href===redirectAt)return new Response('',{status:307,headers:{Location:'https://redirect.invalid/never-follow'}})
 if(req.method==='POST'&&[githubToken,googleToken].includes(u.href)){
  const google=u.href===googleToken,form=new URLSearchParams(await req.text())
  assert.equal(form.get('client_id'),google?googleClientId:'SyntheticClient')
  assert.equal(form.get('client_secret'),'synthetic-not-real')
  assert.equal(form.get('redirect_uri'),origin+'/api/auth/'+(google?'google':'github')+'/callback')
  assert.equal(createHash('sha256').update(form.get('code_verifier')).digest('base64url'),challenge)
  assert.match(form.get('code_verifier'),/^[A-Za-z0-9_-]{43}$/)
  if(google){assert.equal(form.get('grant_type'),'authorization_code');return Response.json({id_token:jwt()})}
  return Response.json({access_token:'synthetic-ephemeral-token',token_type:'bearer',scope:''})
 }
 if(req.method==='GET'&&u.href===githubProfile){
  assert.equal(req.headers.get('authorization'),'Bearer synthetic-ephemeral-token')
  return Response.json({id:githubId,login:'existing'})
 }
 if(req.method==='GET'&&u.href===jwks)return Response.json({keys:[key]},{headers:{'Cache-Control':'max-age=60'}})
 return new Response('No external traffic allowed',{status:403})
}
const options={outboundService,modules:true,script,compatibilityDate:'2026-12-13',d1Databases:{DB:'public-auth-local-test-only'},d1Persist:false,bindings:{...config.vars,GITHUB_CLIENT_SECRET:'synthetic-not-real',GOOGLE_CLIENT_SECRET:'synthetic-not-real'}}
const mf=new Miniflare(convertV4MiniflareOptions?convertV4MiniflareOptions(options):options)
try{
 const db=await mf.getD1Database('DB'),dir=new URL('../../apps/api/migrations/',import.meta.url)
 const apply=async file=>{
  const raw=readFileSync(new URL(file,dir),'utf8').replace(/^--.*$/gm,'')
  const triggers=[],rest=raw.replace(/CREATE TRIGGER[\s\S]*?^END;/gm,t=>{triggers.push(t);return ''})
  // Migration 0009 must create the table and backfill first, then its trigger.
  await db.batch([...rest.split(';').map(s=>s.trim()).filter(Boolean),...triggers].map(s=>db.prepare(s)))
 }
 for(const file of readdirSync(dir).filter(n=>/^000[1-8]_.+\.sql$/.test(n)).sort())await apply(file)
 const token=()=>randomBytes(32).toString('base64url'),gh=token(),go=token(),hash=t=>createHash('sha256').update(t).digest('base64url'),googleId='go:'+'a'.repeat(64)
 await db.batch([db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').bind('gh:1','1','existing',1,1),db.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(hash(gh),'gh:1',Date.now()+14*86400000),db.prepare('INSERT INTO roadmap_progress VALUES(?,?,?,?,?,?)').bind('gh:1','problem:array-sum',1,1,'private-note',1)])
 const get=(path,headers={},method='GET',body)=>mf.dispatchFetch(origin+path,{headers,method,body:body===undefined?undefined:JSON.stringify(body),redirect:'manual'})
 assert.equal((await (await get('/api/deployment')).json()).identitiesReady,false)
 await apply(readdirSync(dir).find(n=>n.startsWith('0009_')))
 const ready=await (await get('/api/deployment')).json();assert.equal(ready.identitiesReady,true);assert.equal(ready.judgeEnabled,false);assert.equal(ready.signupOpen,false);assert.equal(ready.progressValidatorReady,true)
 await db.batch([db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').bind(googleId,'google:'+'a'.repeat(64),'Google Learner',2,2),db.prepare('INSERT INTO auth_identities VALUES(?,?,?,?)').bind('google','synthetic-google',googleId,2),db.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(hash(go),googleId,Date.now()+14*86400000)])
 const h=(t,u)=>({Cookie:'__Host-dsaverse_session='+t,'X-DSAverse-User':u,Origin:origin})
 const s=await (await get('/api/auth/session',h(gh,'gh:1'))).json();assert.equal(s.user.id,'gh:1');assert.deepEqual(s.linkedProviders,['github'])
 const g=await (await get('/api/auth/session',h(go,googleId))).json();assert.equal(g.user.id,googleId);assert.deepEqual(g.linkedProviders,['google'])
 assert.equal((await (await get('/api/progress',h(gh,'gh:1'))).json()).state['problem:array-sum'].note,'private-note')
 assert.deepEqual((await (await get('/api/progress',h(go,googleId))).json()).state,{})
 assert.equal((await get('/api/progress',h(go,'gh:1'))).status,409)
 assert.equal((await get('/api/progress',{...h(go,googleId),'Content-Type':'application/json'},'PATCH',{changes:[{id:randomUUID(),key:'problem:array-sum',mode:'edit',patch:{note:'Google-only'}}]})).status,200)
 assert.equal((await (await get('/api/progress',h(go,googleId))).json()).state['problem:array-sum'].note,'Google-only')
 assert.equal((await get('/api/workspace',h(go,googleId))).status,200)
 for(const p of ['github','google']){
  const r=await get('/api/auth/'+p+'/start'),u=new URL(r.headers.get('location'));assert.equal(r.status,302);assert.equal(u.searchParams.get('redirect_uri'),origin+'/api/auth/'+p+'/callback');assert.match(r.headers.get('set-cookie'),new RegExp('__Host-dsaverse_public_'+p))
 }
 const sessionFrom=r=>r.headers.getSetCookie().find(c=>c.startsWith('__Host-dsaverse_session='))?.split(';')[0]
 const sessionCount=async()=>(await db.prepare('SELECT count(*) n FROM sessions').first()).n
 const begin=async(provider='github',linkCookie='')=>{
  calls.length=0
  const r=await get('/api/auth/'+provider+'/'+(linkCookie?'link':'start'),linkCookie?{Cookie:linkCookie,Origin:origin,'X-DSAverse-User':'gh:1'}:{},linkCookie?'POST':'GET')
  assert.equal(r.status,linkCookie?200:302)
  const loc=new URL(linkCookie?(await r.json()).location:r.headers.get('location'))
  const flow=r.headers.getSetCookie()[0].split(';')[0]
  nonce=loc.searchParams.get('nonce');challenge=loc.searchParams.get('code_challenge')
  assert.equal(loc.searchParams.get('redirect_uri'),origin+'/api/auth/'+provider+'/callback')
  assert.equal(loc.searchParams.get('code_challenge_method'),'S256')
  assert.match(r.headers.get('set-cookie'),/HttpOnly; SameSite=Lax; Max-Age=600; Secure/)
  return async (state=loc.searchParams.get('state'))=>get('/api/auth/'+provider+'/callback?'+new URLSearchParams({code:randomUUID(),state}),{Cookie:[flow,linkCookie].filter(Boolean).join('; ')})
 }
 const failFlow=async(provider,at,expectedCalls)=>{
  redirectAt=at
  const count=await sessionCount(),before=await db.prepare('SELECT count(*) n FROM auth_identities').first(),callback=await begin(provider),res=await callback()
  assert.equal(new URL(res.headers.get('location')).searchParams.get('auth'),'failed')
  assert.equal(sessionFrom(res),undefined)
  assert.deepEqual(calls,expectedCalls)
  assert.equal(await sessionCount(),count)
  assert.deepEqual(await db.prepare('SELECT count(*) n FROM auth_identities').first(),before)
  redirectAt=''
 }
 await failFlow('github',githubToken,[githubToken])
 await failFlow('github',githubProfile,[githubToken,githubProfile])
 await failFlow('google',googleToken,[googleToken])
 await failFlow('google',jwks,[googleToken,jwks])
 let callback=await begin(),r=await callback('wrong-state')
 assert.equal(new URL(r.headers.get('location')).searchParams.get('auth'),'failed');assert.deepEqual(calls,[])
 callback=await begin();r=await callback()
 const cookie=sessionFrom(r)
 assert.ok(cookie,'GitHub callback did not create session')
 assert.deepEqual(calls,[githubToken,githubProfile])
 assert.equal((await (await get('/api/auth/session',{Cookie:cookie})).json()).user.id,'gh:1')
 assert.equal((await (await get('/api/progress',{Cookie:cookie,'X-DSAverse-User':'gh:1'})).json()).state['problem:array-sum'].note,'private-note')
 githubId=3;callback=await begin();r=await callback()
 assert.equal(new URL(r.headers.get('location')).searchParams.get('auth'),'enrollment');assert.equal(sessionFrom(r),undefined)
 githubId=1
 callback=await begin('google',cookie);r=await callback()
 assert.equal(new URL(r.headers.get('location')).searchParams.get('auth'),'linked')
 assert.deepEqual(calls,[googleToken,jwks])
 assert.equal(sessionFrom(r),undefined)
 assert.deepEqual((await (await get('/api/auth/session',{Cookie:cookie})).json()).linkedProviders,['github','google'])
 callback=await begin('google');r=await callback()
 const linkedCookie=sessionFrom(r);assert.ok(linkedCookie)
 assert.equal((await (await get('/api/auth/session',{Cookie:linkedCookie})).json()).user.id,'gh:1')
 assert.equal((await (await get('/api/progress',{Cookie:linkedCookie,'X-DSAverse-User':'gh:1'})).json()).state['problem:array-sum'].note,'private-note')
 subject='synthetic-google';callback=await begin('google');r=await callback()
 const isolatedCookie=sessionFrom(r);assert.ok(isolatedCookie)
 assert.equal((await (await get('/api/auth/session',{Cookie:isolatedCookie})).json()).user.id,googleId)
 assert.equal((await (await get('/api/progress',{Cookie:isolatedCookie,'X-DSAverse-User':googleId})).json()).state['problem:array-sum'].note,'Google-only')
 assert.equal((await get('/api/progress',{Cookie:isolatedCookie,'X-DSAverse-User':'gh:1'})).status,409)
 assert.equal((await db.prepare('SELECT count(*) n FROM users').first()).n,2)
 assert.equal((await get('/api/judge/runner/claim')).status,403)
 assert.equal((await get('/api/auth/logout',h(go,googleId),'POST')).status,200)
 assert.equal((await (await get('/api/auth/session',h(go,googleId))).json()).user,null)
 console.log('PASS real local Worker/D1: GitHub and Google callbacks, account linking, preserved data, isolation, closed enrollment, no redirects followed, judge disabled. Synthetic providers only.')
}finally{await mf.dispose()}
})
