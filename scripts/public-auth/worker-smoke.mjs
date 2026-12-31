// Local Miniflare/D1 only, no real OAuth provider or cloud resource contact.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync,readdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {createHash,randomBytes,randomUUID} from 'node:crypto'
import {publicConfig} from './plan.mjs'
const bundle=process.argv[2]&&resolve(process.argv[2]);if(!bundle)throw Error('Usage: node scripts/public-auth/worker-smoke.mjs <dry-run bundle>')
const reqApi=createRequire(new URL('../../apps/api/package.json',import.meta.url)),reqWrangler=createRequire(reqApi.resolve('wrangler/package.json'))
const {Miniflare,convertV4MiniflareOptions}=reqWrangler('miniflare')
const origin='https://dsaverse-free.syntheticacct.workers.dev',googleClientId='1234567890-synthetic.apps.googleusercontent.com'
const config=publicConfig({version:1,releaseCommit:'ab'.repeat(20),origin,workerName:'dsaverse-free',databaseName:'dsaverse-free',databaseId:randomUUID(),githubClientId:'SyntheticClient',googleClientId,signupOpen:false,accountLimit:20,dailyEnrollment:10})
const options={modules:true,script:readFileSync(bundle,'utf8'),compatibilityDate:'2026-12-13',d1Databases:{DB:'public-auth-local-test-only'},d1Persist:false,bindings:{...config.vars,GITHUB_CLIENT_SECRET:'synthetic-not-real',GOOGLE_CLIENT_SECRET:'synthetic-not-real'}}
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
 assert.equal((await get('/api/auth/google/link',h(gh,'gh:1'),'POST')).status,200)
 assert.equal((await get('/api/judge/runner/claim')).status,403)
 assert.equal((await get('/api/auth/logout',h(go,googleId),'POST')).status,200)
 assert.equal((await (await get('/api/auth/session',h(go,googleId))).json()).user,null)
 console.log('PASS real local Worker + Miniflare D1: additive migration, existing GitHub and Google scopes, isolated progress, link start, secure redirects and logout, judge disabled. No live OAuth.')
}finally{await mf.dispose()}
