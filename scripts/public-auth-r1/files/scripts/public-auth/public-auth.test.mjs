import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {registerHooks} from 'node:module'
import {createHash,randomBytes,randomUUID,generateKeyPairSync,sign} from 'node:crypto'
import {readFileSync,readdirSync} from 'node:fs'
import {deploymentAccess} from '../../apps/api/src/deployment.ts'
import {findOrEnroll} from '../../apps/api/src/public-auth.ts'
import {verifyGoogleToken} from '../../apps/api/src/google-identity.ts'
import {publicConfig,validatePublicPlan,configStem} from './plan.mjs'
import {isAccountId} from '../../apps/web/src/account/user-id.ts'
import {scopeFor} from '../../apps/web/src/learning/storage.ts'
registerHooks({resolve(s,c,next){if(c.parentURL?.endsWith('/account.ts')&&s==='./allowed-rows')return next(s+'.ts',c);return next(s,c)}})
const {accountApi}=await import('../../apps/api/src/account.ts')
const origin='https://dsaverse-free.syntheticacct.workers.dev'
const googleClientId='1234567890-synthetic.apps.googleusercontent.com'
const plan=()=>({version:1,releaseCommit:'ab'.repeat(20),origin,workerName:'dsaverse-free',databaseName:'dsaverse-free',databaseId:randomUUID(),githubClientId:'SyntheticClient',googleClientId,signupOpen:false,accountLimit:20,dailyEnrollment:10})
const dir=new URL('../../apps/api/migrations/',import.meta.url)
const migrations=readdirSync(dir).filter(n=>/^000[1-9]_.+\.sql$/.test(n)).sort().map(n=>readFileSync(new URL(n,dir),'utf8'))
const fixture=t=>{
 const db=new DatabaseSync(':memory:');db.exec('PRAGMA foreign_keys=ON');t.after(()=>db.close())
 db.exec(migrations.slice(0,8).join('\n'))
 db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').run('gh:1','1','existing',1,1)
 db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').run('gh:2','2','second',1,1)
 db.prepare('INSERT INTO roadmap_progress VALUES(?,?,?,?,?,?)').run('gh:1','problem:array-sum',1,1,'private note',1)
 const session=randomBytes(32).toString('base64url');db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(createHash('sha256').update(session).digest('base64url'),'gh:1',Date.now()+14*86400000)
 db.exec(migrations[8])
 const adapter={prepare(sql){let values=[];const s=db.prepare(sql);return {bind(...v){values=v;return this},async first(){return s.get(...values)??null},async all(){return {results:s.all(...values)}},async run(){return s.run(...values)},runSync(){return /^\s*SELECT\b/i.test(sql)?{results:s.all(...values)}:s.run(...values)}}},async batch(stmts){db.exec('BEGIN');try{const r=stmts.map(s=>s.runSync());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}}
 const env={DB:adapter,...publicConfig(plan()).vars,GITHUB_CLIENT_SECRET:'synthetic-not-real',GOOGLE_CLIENT_SECRET:'synthetic-not-real',FREE_PILOT_ALLOWED_GITHUB_IDS:'1'}
 const req=(url,opts={})=>accountApi(new Request(origin+url,opts),env)
 return {db,adapter,env,req,sessionCookie:'__Host-dsaverse_session='+session}
}
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048})
const jwk={...publicKey.export({format:'jwk'}),kid:'fixture-key',alg:'RS256',use:'sig'}
const jwt=(nonce,patch={},header={},key=privateKey)=>{
 const now=Math.floor(Date.now()/1000),enc=o=>Buffer.from(JSON.stringify(o)).toString('base64url')
 const data=enc({alg:'RS256',kid:jwk.kid,...header})+'.'+enc({iss:'https://accounts.google.com',aud:googleClientId,sub:'synthetic-google-1',name:'Google Learner',email:'private@example.invalid',nonce,iat:now,exp:now+3600,...patch})
 return data+'.'+sign('RSA-SHA256',Buffer.from(data),key).toString('base64url')
}
const json=o=>Response.json(o)
const location=r=>new URL(r.headers.get('location'))
const cookies=r=>r.headers.getSetCookie().map(x=>x.split(';')[0])
const result=r=>location(r).searchParams.get('auth')
const sessionFrom=r=>cookies(r).find(x=>x.startsWith('__Host-dsaverse_session='))
const identityMock=(t)=>{let nonce='',subject='synthetic-google-1',gh=1,claims={},used=new Set(),fetches=0
 t.mock.method(globalThis,'fetch',async(url,opts)=>{
  fetches++
  assert.equal(opts.redirect,'manual')
  if(url==='https://www.googleapis.com/oauth2/v3/certs')return json({keys:[jwk]})
  if(url==='https://oauth2.googleapis.com/token'||url==='https://github.com/login/oauth/access_token'){
   assert.match(opts.body.get('code_verifier'),/^[A-Za-z0-9_-]{43}$/)
   const code=opts.body.get('code');if(used.has(code))return new Response('',{status:400});used.add(code)
   if(url.includes('googleapis'))return json({id_token:jwt(nonce,{sub:subject,...claims}),access_token:'not-stored'})
   return json({access_token:'not-stored'})
  }
  if(url==='https://api.github.com/user')return json({id:gh,login:'student'+gh})
  throw Error('Unexpected identity endpoint')
 })
 return {get fetches(){return fetches},setNonce:v=>{nonce=v},setSubject:v=>{subject=v},setGh:v=>{gh=v},setClaims:v=>{claims=v}}
}
async function begin(f,mock,p='github',opts={}){
 const link=opts.link,headers=link?{Cookie:opts.cookie??f.sessionCookie,Origin:origin,'X-DSAverse-User':opts.uid??'gh:1',...opts.headers}:opts.headers
 const r=await f.req('/api/auth/'+p+'/'+(link?'link':'start'),{method:link?'POST':'GET',headers})
 assert.equal(r.status,link?200:302)
 const loc=link?new URL((await r.json()).location):location(r),cookie=cookies(r)[0]
 mock.setNonce(loc.searchParams.get('nonce'))
 assert.equal(loc.searchParams.get('redirect_uri'),origin+'/api/auth/'+p+'/callback')
 assert.equal(loc.searchParams.get('code_challenge_method'),'S256')
 assert.equal(loc.searchParams.get('code_challenge'),createHash('sha256').update(cookie.split('=')[1].split('.')[1]).digest('base64url'))
 assert.match(r.headers.get('set-cookie'),/HttpOnly; SameSite=Lax; Max-Age=600; Secure/)
 return {loc,cookie,p,async callback(extra={},session=link?opts.cookie??f.sessionCookie:'',code=randomUUID()){
  const params=new URLSearchParams({code,state:loc.searchParams.get('state'),...extra})
  return f.req('/api/auth/'+p+'/callback?'+params,{headers:{Cookie:[cookie,session].filter(Boolean).join('; ')}})
 }}
}
test('strict public plan/enrollment safety and free judge disablement',()=>{
 const p=plan(),cfg=publicConfig(p),env={...cfg.vars,FREE_PILOT_ALLOWED_GITHUB_IDS:'1'}
 assert.equal(deploymentAccess(new Request(origin+'/api/health'),env).mode,'free-public')
 for(const patch of [{FREE_PUBLIC_SIGNUPS:'yes'},{FREE_PUBLIC_ACCOUNT_LIMIT:'501'},{FREE_PUBLIC_DAILY_ENROLLMENT:'0'},{JUDGE_ENABLED:'true'},{JUDGE_OPERATIONS_TOKEN:'x'},{STAGING_ALLOWED_GITHUB_IDS:'1'},{FREE_PILOT_ALLOWED_GITHUB_IDS:'1,1'}])assert.equal(deploymentAccess(new Request(origin+'/api/health'),{...env,...patch}),null)
 for(const patch of [{signupOpen:'false'},{googleClientId:'https://bad.example'},{accountLimit:501},{dailyEnrollment:21},{secret:'x'}])assert.throws(()=>validatePublicPlan({...p,...patch}))
 assert.equal(publicConfig({...p,googleClientId:null}).vars.GOOGLE_CLIENT_ID,undefined)
 assert.notEqual(configStem(p),configStem({...p,signupOpen:true}))
 assert.deepEqual(cfg.assets.run_worker_first,['/api','/api/*'])
 assert.equal(cfg.vars.JUDGE_ENABLED,'false')
})
test('migration preserves old session, notes and IDs; triggers backfill future legacy inserts',async t=>{
 const f=fixture(t)
 assert.deepEqual(f.db.prepare('SELECT provider,subject,user_id FROM auth_identities ORDER BY user_id').all().map(r=>({...r})),[{provider:'github',subject:'1',user_id:'gh:1'},{provider:'github',subject:'2',user_id:'gh:2'}])
 f.db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').run('gh:3','3','third',1,1)
 f.db.exec(migrations[8]);assert.equal(f.db.prepare('SELECT count(*) n FROM auth_identities').get().n,3)
 const s=await (await f.req('/api/auth/session',{headers:{Cookie:f.sessionCookie}})).json()
 assert.equal(s.user.id,'gh:1');assert.deepEqual(s.linkedProviders,['github']);assert.equal(s.signupOpen,false)
 assert.deepEqual(s.providers,{github:true,google:true})
 const progress=await f.req('/api/progress',{headers:{Cookie:f.sessionCookie,'X-DSAverse-User':'gh:1'}})
 assert.equal((await progress.json()).state['problem:array-sum'].note,'private note')
 for(const route of ['runner/claim','ops/status','archive/status'])assert.equal((await f.req('/api/judge/'+route)).status,403)
 assert.equal((await f.req('/api/progress',{headers:{Cookie:f.sessionCookie,'X-DSAverse-User':'gh:2'}})).status,409)
})
test('closed enrollments preserve existing GitHub users; public enrollments no longer require allowlisting',async t=>{
 const f=fixture(t),mock=identityMock(t)
 mock.setGh(2);let flow=await begin(f,mock),r=await flow.callback()
 assert.ok(sessionFrom(r));assert.equal((await (await f.req('/api/auth/session',{headers:{Cookie:sessionFrom(r)}})).json()).user.id,'gh:2')
 mock.setGh(3);flow=await begin(f,mock);assert.equal(result(await flow.callback()),'enrollment')
 assert.equal(f.db.prepare('SELECT count(*) n FROM users').get().n,2)
 f.env.FREE_PUBLIC_SIGNUPS='true';flow=await begin(f,mock);r=await flow.callback()
 assert.ok(sessionFrom(r));assert.equal((await (await f.req('/api/auth/session',{headers:{Cookie:sessionFrom(r)}})).json()).user.id,'gh:3')
})
test('Google RS256 signature and claims, state, nonce, code replay, provider mix-up and invalid identity claims',async t=>{
 const f=fixture(t),mock=identityMock(t);f.env.FREE_PUBLIC_SIGNUPS='true'
 const flow=await begin(f,mock,'google');const before=mock.fetches
 assert.equal(result(await flow.callback({state:'wrong'})),'failed');assert.equal(mock.fetches,before)
 assert.equal(result(await f.req('/api/auth/github/callback?code=abc&state='+flow.loc.searchParams.get('state'),{headers:{Cookie:flow.cookie}})),'failed')
 mock.setClaims({nonce:'wrong'});assert.equal(result(await flow.callback()),'failed')
 mock.setClaims({});const code=randomUUID(),r=await flow.callback({},'',code),session=sessionFrom(r)
 assert.ok(session);assert.equal(result(await flow.callback({},'',code)),'failed')
 const data=await (await f.req('/api/auth/session',{headers:{Cookie:session}})).json()
 assert.match(data.user.id,/^go:[a-f0-9]{64}$/);assert.equal(data.user.login,'Google Learner');assert.deepEqual(data.linkedProviders,['google'])
 assert.equal(scopeFor(data.user.id),data.user.id);assert.equal(isAccountId('go:abc'),false);assert.equal(scopeFor('go:abc'),'guest')
 const user=f.db.prepare('SELECT * FROM users WHERE id=?').get(data.user.id)
 assert.equal(JSON.stringify(user).includes('private@example'),false);assert.equal(JSON.stringify(user).includes('not-stored'),false)
 const state=await (await f.req('/api/progress',{headers:{Cookie:session,'X-DSAverse-User':data.user.id}})).json();assert.deepEqual(state.state,{})
 const patch=await f.req('/api/progress',{method:'PATCH',headers:{Cookie:session,'X-DSAverse-User':data.user.id,Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({changes:[{id:randomUUID(),key:'problem:array-sum',mode:'edit',patch:{note:'Google only'}}]})})
 assert.equal(patch.status,200);assert.equal(f.db.prepare('SELECT note FROM roadmap_progress WHERE user_id=?').get(data.user.id).note,'Google only')
 assert.equal(f.db.prepare('SELECT note FROM roadmap_progress WHERE user_id=?').get('gh:1').note,'private note')
 const n='nonce';const keyFetcher=()=>Promise.resolve(json({keys:[jwk]}))
 assert.equal((await verifyGoogleToken(jwt(n),googleClientId,n,keyFetcher)).subject,'synthetic-google-1')
 for(const bad of [{aud:'other'},{iss:'https://evil.example'},{exp:1},{iat:1},{azp:'other'},{sub:'bad subject'},{nonce:'bad'}])await assert.rejects(verifyGoogleToken(jwt(n,bad),googleClientId,n,keyFetcher))
 await assert.rejects(verifyGoogleToken(jwt(n,{}, {alg:'none'}),googleClientId,n,keyFetcher))
 const wrongKey=generateKeyPairSync('rsa',{modulusLength:2048}).privateKey
 await assert.rejects(verifyGoogleToken(jwt(n,{}, {},wrongKey),googleClientId,n,keyFetcher))
})
test('explicit linking requires recent same-account session and preserves all existing workspace data',async t=>{
 const f=fixture(t),mock=identityMock(t)
 const header={Cookie:f.sessionCookie,Origin:origin,'X-DSAverse-User':'gh:1'}
 assert.equal((await f.req('/api/auth/google/link',{method:'POST',headers:{...header,Origin:'https://evil.example'}})).status,403)
 assert.equal((await f.req('/api/auth/google/link',{method:'POST',headers:{...header,'X-DSAverse-User':'gh:2'}})).status,409)
 f.db.prepare('UPDATE sessions SET expires_at=?').run(Date.now()+13*86400000)
 assert.equal((await f.req('/api/auth/google/link',{method:'POST',headers:header})).status,403)
 f.db.prepare('UPDATE sessions SET expires_at=?').run(Date.now()+14*86400000)
 const flow=await begin(f,mock,'google',{link:true})
 assert.equal(result(await flow.callback({},'')),'reauth')
 assert.equal(result(await flow.callback()),'linked')
 assert.equal(sessionFrom(await flow.callback()),undefined)
 let r=await (await begin(f,mock,'google')).callback(),user=await (await f.req('/api/auth/session',{headers:{Cookie:sessionFrom(r)}})).json()
 assert.equal(user.user.id,'gh:1');assert.deepEqual(user.linkedProviders,['github','google'])
 const progress=await (await f.req('/api/progress',{headers:{Cookie:sessionFrom(r),'X-DSAverse-User':'gh:1'}})).json();assert.equal(progress.state['problem:array-sum'].note,'private note')
 mock.setGh(2);const second=sessionFrom(await (await begin(f,mock,'github')).callback())
 assert.equal(result(await (await begin(f,mock,'google',{link:true,cookie:second,uid:'gh:2'})).callback()),'link-conflict')
 assert.equal(f.db.prepare("SELECT user_id FROM auth_identities WHERE provider='google'").get().user_id,'gh:1')
})
test('atomic concurrent enrollment respects daily and total limits and existing identities',async t=>{
 const f=fixture(t);Object.assign(f.env,{FREE_PUBLIC_SIGNUPS:'true',FREE_PUBLIC_ACCOUNT_LIMIT:'20',FREE_PUBLIC_DAILY_ENROLLMENT:'10'})
 const access=deploymentAccess(new Request(origin),f.env)
 const now=Date.now(),attempts=Array.from({length:500},(_,i)=>({provider:'github',subject:String(i+3),login:'student'+i}))
 const ids=await Promise.all(attempts.map(a=>findOrEnroll(f.adapter,access,a,now)))
 assert.equal(ids.filter(Boolean).length,10);assert.equal(f.db.prepare('SELECT count(*) n FROM users').get().n,12)
 const next=await Promise.all(attempts.slice(10).map(a=>findOrEnroll(f.adapter,access,a,now+86400000)))
 assert.equal(next.filter(Boolean).length,8);assert.equal(f.db.prepare('SELECT count(*) n FROM users').get().n,20)
 assert.equal(await findOrEnroll(f.adapter,{...access,signupOpen:false},attempts[0]),ids[0])
 assert.equal(await findOrEnroll(f.adapter,{...access,signupOpen:false},{provider:'github',subject:'99999',login:'new'}),null)
})
test('Google unconfigured stays hidden and legacy free-pilot behavior is not changed',async t=>{
 const f=fixture(t);delete f.env.GOOGLE_CLIENT_SECRET
 assert.equal((await (await f.req('/api/auth/session')).json()).providers.google,false)
 assert.equal(result(await f.req('/api/auth/google/start')),'unconfigured')
 delete f.env.FREE_PUBLIC_SIGNUPS;delete f.env.FREE_PUBLIC_ACCOUNT_LIMIT;delete f.env.FREE_PUBLIC_DAILY_ENROLLMENT;f.env.APP_ENVIRONMENT='free-pilot'
 const data=await (await f.req('/api/auth/session')).json();assert.equal(data.publicAuth,undefined);assert.equal(data.browserOnly,true)
})
test('Google-owned workspace can connect GitHub without creating alias rows; newer sign-ins bound active sessions',async t=>{
 const f=fixture(t),mock=identityMock(t);f.env.FREE_PUBLIC_SIGNUPS='true'
 const googleSession=sessionFrom(await (await begin(f,mock,'google')).callback())
 const g=(await (await f.req('/api/auth/session',{headers:{Cookie:googleSession}})).json()).user
 mock.setGh(99)
 assert.equal(result(await (await begin(f,mock,'github',{link:true,cookie:googleSession,uid:g.id})).callback()),'linked')
 assert.equal(f.db.prepare('SELECT count(*) n FROM users WHERE id=?').get('gh:99').n,0)
 const marker='// private Google-owned draft',key='draft:array-sum'
 const headers={Cookie:googleSession,'X-DSAverse-User':g.id,Origin:origin,'Content-Type':'application/json'}
 assert.equal((await f.req('/api/workspace',{method:'PATCH',headers,body:JSON.stringify({changes:[{key,base:0,value:marker}]})})).status,200)
 for(let i=0;i<14;i++){const r=await (await begin(f,mock,'github')).callback();assert.ok(sessionFrom(r))}
 const recent=sessionFrom(await (await begin(f,mock,'github')).callback())
 assert.equal((await (await f.req('/api/auth/session',{headers:{Cookie:recent}})).json()).user.id,g.id)
 assert.equal((await (await f.req('/api/workspace?key='+key,{headers:{Cookie:recent,'X-DSAverse-User':g.id}})).json()).item.value,marker)
 assert.equal(f.db.prepare('SELECT count(*) n FROM sessions WHERE user_id=?').get(g.id).n,12)
 assert.throws(()=>f.db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').run('gh:99','99','duplicate',1,1))
})
