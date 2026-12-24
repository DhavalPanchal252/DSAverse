import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {registerHooks} from 'node:module'
import {createHash,randomBytes,randomUUID} from 'node:crypto'
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,readdirSync,existsSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {deploymentAccess,admissionsPaused} from '../../apps/api/src/deployment.ts'
import {serveCompilerAsset} from '../../apps/api/src/compiler-assets.ts'
import {databaseAdapter} from '../judge-live/local-api.mjs'
import {registryKey} from '../../apps/api/src/judge/registry.ts'
import {validatePlan,configFor,phaseFlags,requireCleanCommit} from './plan.mjs'
import {createStagingAssets,chunkBytes,maxAsset} from './assets.mjs'
import {smoke,checkIdentity} from './smoke.mjs'
import {hostConfig,validateRelease} from './host.mjs'
registerHooks({resolve(s,c,next){if(c.parentURL?.endsWith('/account.ts')&&s==='./allowed-rows')return next(s+'.ts',c);return next(s,c)}})
const {accountApi}=await import('../../apps/api/src/account.ts')
const bundled=process.env.DSAVERSE_TEST_STAGING_BUNDLE?(await import(pathToFileURL(resolve(process.env.DSAVERSE_TEST_STAGING_BUNDLE)).href)).default:null
const token=()=>randomBytes(32).toString('base64url'),hash=b=>createHash('sha256').update(b).digest('hex')
const registry=[{problemId:'array-sum',version:'private-v1-'+'a'.repeat(24),digest:'ab'.repeat(32),totalCases:4}]
const makePlan=()=>({version:1,releaseCommit:'ab'.repeat(20),staging:{origin:'https://dsaverse-staging.syntheticacct.workers.dev',routing:'workers-dev',workerName:'dsaverse-staging',databaseName:'dsaverse-staging',databaseId:randomUUID(),githubClientId:'Iv1SyntheticStaging',archiveBucket:null},production:{origin:'https://dsaverse.syntheticacct.workers.dev',routing:'workers-dev',workerName:'dsaverse',databaseName:'dsaverse',databaseId:randomUUID(),githubClientId:'Iv1SyntheticProduction',archiveBucket:null},judge:{registryKey:'cd'.repeat(32),imageId:'sha256:'+'ef'.repeat(32),expectedProblems:1}})
const origin=makePlan().staging.origin
const flags=(p,phase)=>({...configFor(p,phase).vars,STAGING_ALLOWED_GITHUB_IDS:'1,2',GITHUB_CLIENT_SECRET:'synthetic-not-real',JUDGE_RUNNER_TOKEN:token(),JUDGE_OPERATIONS_TOKEN:token(),JUDGE_ARCHIVE_TOKEN:token()})
const tmp=t=>{const d=mkdtempSync(join(tmpdir(),'dsaverse-staging-'));t.after(()=>rmSync(d,{recursive:true,force:true,maxRetries:5,retryDelay:100}));return d}
async function fixture(t,phase='test'){
 const p=makePlan();p.judge.registryKey=await registryKey(registry)
 // No live SQLite files: all DBs explicitly closed, and temp asset paths contain no DB handles.
 const db=new DatabaseSync(':memory:');t.after(()=>db.close())
 const dir=new URL('../../apps/api/migrations/',import.meta.url)
 db.exec(readdirSync(dir).filter(n=>/^000[1-7]_.+\.sql$/.test(n)).sort().map(n=>readFileSync(new URL(n,dir),'utf8')).join('\n'))
 const env={DB:databaseAdapter(db),...flags(p,phase)}
 const sessions=[token(),token(),token()]
 for(let i=1;i<=3;i++){
  db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').run('gh:'+i,String(i),'synthetic'+i,1,1)
  db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(createHash('sha256').update(sessions[i-1]).digest('base64url'),'gh:'+i,Date.now()+3600000)
 }
 db.exec("INSERT INTO roadmap_progress VALUES('gh:1','cpp-basics-01',1,1,'private note',1); INSERT INTO workspace_clock VALUES('gh:1',1); INSERT INTO workspace_items VALUES('gh:1','draft:array-sum',1,'\"private draft\"',NULL,NULL);")
 const request=async(path,{method='GET',payload,user=0,bearer,host=origin,headers={}}={})=>{
  const h={...headers}
  if(user){h.Cookie='__Host-dsaverse_session='+sessions[user-1];h['X-DSAverse-User']='gh:'+user;h.Origin=origin}
  if(bearer)h.Authorization='Bearer '+bearer
  if(payload!==undefined)h['Content-Type']='application/json'
  const req=new Request(host+path,{method,headers:h,body:payload===undefined?undefined:JSON.stringify(payload)})
  return bundled?bundled.fetch(req,env):accountApi(req,env)
 }
 const runner=async(action,payload)=>request('/api/judge/runner/'+action,{method:'POST',payload,bearer:env.JUDGE_RUNNER_TOKEN})
 const post=async(payload,user=1)=>request('/api/judge/submissions',{method:'POST',payload,user})
 const row=id=>db.prepare('SELECT * FROM judge_submissions WHERE id=?').get(id)
 return {p,db,env,request,runner,post,row,sessions}
}
test('deployment gate is opt-in, rejects wrong HTTPS origin, invalid mode, missing/duplicate allowlist and unsafe phase',()=>{
 const p=makePlan(),req=new Request(origin+'/api/health'),env=flags(p,'closed')
 assert.equal(deploymentAccess(req,{}).mode,'legacy')
 assert.equal(deploymentAccess(req,env).mode,'staging')
 for(const patch of [{APP_ENVIRONMENT:'production'},{APP_ENVIRONMENT:undefined},{STAGING_ALLOWED_GITHUB_IDS:''},{STAGING_ALLOWED_GITHUB_IDS:'1,1'},{STAGING_ALLOWED_GITHUB_IDS:'01'},{STAGING_ALLOWED_GITHUB_IDS:'9007199254740992'},{APP_RELEASE_ID:'bad'},{JUDGE_ADMISSIONS_PAUSED:undefined},{JUDGE_ADMISSIONS_PAUSED:'false'},{JUDGE_MODE:'pilot'}])assert.equal(deploymentAccess(req,{...env,...patch}),null)
 assert.equal(deploymentAccess(new Request('https://other.syntheticacct.workers.dev/api/health'),env),null)
 assert.equal(admissionsPaused({}),false);assert.equal(admissionsPaused({JUDGE_ADMISSIONS_PAUSED:'true'}),true)
})
test('staging session and private APIs reject non-allowlisted and revoked existing sessions, preserve stored data',async t=>{
 const f=await fixture(t)
 assert.equal((await (await f.request('/api/auth/session',{user:1})).json()).user.id,'gh:1')
 assert.equal((await (await f.request('/api/auth/session',{user:3})).json()).user,null)
 for(const path of ['/api/progress','/api/workspace','/api/judge/problems'])assert.equal((await f.request(path,{user:3})).status,401)
 f.env.STAGING_ALLOWED_GITHUB_IDS='2';assert.equal((await f.request('/api/progress',{user:1})).status,401)
 assert.equal(f.db.prepare('SELECT note FROM roadmap_progress').get().note,'private note')
 assert.equal(f.db.prepare('SELECT count(*) AS n FROM sessions').get().n,3)
 assert.equal((await f.request('/api/judge/runner/heartbeat',{host:'https://wrong.example.org',method:'POST',payload:{},bearer:f.env.JUDGE_RUNNER_TOKEN})).status,503)
})
test('OAuth permits only staged test accounts before creating sessions; callback uses PKCE and secure cookie',async t=>{
 const f=await fixture(t)
 const start=await f.request('/api/auth/github/start'),location=new URL(start.headers.get('location'))
 assert.equal(location.origin,'https://github.com');assert.equal(location.searchParams.get('redirect_uri'),origin+'/api/auth/github/callback')
 const cookie=start.headers.get('set-cookie').split(';')[0]
 assert.match(start.headers.get('set-cookie'),/HttpOnly; SameSite=Lax;.*; Secure/)
 let id=4
 t.mock.method(globalThis,'fetch',async url=>{
  if(url==='https://github.com/login/oauth/access_token')return Response.json({access_token:'synthetic'})
  if(url==='https://api.github.com/user')return Response.json({id,login:'synthetic'+id})
  throw Error('Unexpected outbound request')
 })
 const callback=()=>f.request('/api/auth/github/callback?code=synthetic&state='+location.searchParams.get('state'),{headers:{Cookie:cookie}})
 const denied=await callback();assert.equal(denied.headers.get('location'),origin+'/account?auth=failed')
 assert.equal(f.db.prepare('SELECT count(*) AS n FROM users').get().n,3)
 id=2
 const allowed=await callback();assert.equal(allowed.headers.get('location'),origin+'/account')
 assert.match(allowed.headers.get('set-cookie'),/__Host-dsaverse_session=/)
 assert.equal(f.db.prepare('SELECT count(*) AS n FROM sessions').get().n,4)
})
test('pause blocks new receipts but preserves idempotent replay, running claims, terminal results and learner data',async t=>{
 const f=await fixture(t),rid='staging-vm-01',body={requestId:randomUUID(),problemId:'array-sum',source:'int main(){}',language:'cpp20'}
 assert.equal((await f.runner('heartbeat',{runnerId:rid,suites:registry})).status,200)
 const create=await f.post(body);assert.equal(create.status,201);const id=(await create.json()).submission.id
 f.env.JUDGE_ADMISSIONS_PAUSED='true'
 const unavailable=await (await f.request('/api/judge/problems',{user:1})).json()
 assert.equal(unavailable.enabled,false);assert.equal(unavailable.ready,false)
 assert.equal((await f.post({...body,requestId:randomUUID()})).status,503)
 assert.equal((await f.post(body)).status,200)
 assert.equal((await f.post({...body,source:'different'})).status,409)
 const claim=await f.runner('claim',{runnerId:rid});assert.equal(claim.status,200);const {job}=await claim.json();assert.equal(job.submissionId,id)
 const result=await f.runner('finish',{runnerId:rid,submissionId:id,leaseId:job.leaseId,verdict:'accepted',passedCases:4,totalCases:4,timeMs:25})
 assert.equal(result.status,200);assert.equal(f.row(id).status,'accepted')
 assert.equal((await f.request('/api/judge/submissions/'+id,{user:1})).status,200)
 assert.equal(f.db.prepare('SELECT count(*) AS n FROM judge_submissions').get().n,1)
 assert.equal(f.db.prepare('SELECT value FROM workspace_items').get().value,'"private draft"')
 f.env.JUDGE_ADMISSIONS_PAUSED='false'
 assert.equal((await f.post({...body,requestId:randomUUID()})).status,201)
})
test('strict plan rejects reused production resources, insecure/private origins, placeholders, unexpected secrets and unpinned image',()=>{
 const p=makePlan();assert.equal(validatePlan(p),p)
 for(const key of ['workerName','databaseName','databaseId','githubClientId','origin']){const q=structuredClone(p);q.staging[key]=q.production[key];assert.throws(()=>validatePlan(q))}
 for(const host of ['http://dsaverse-staging.syntheticacct.workers.dev','https://localhost','https://127.0.0.1','https://example.com','https://dsaverse-staging.syntheticacct.workers.dev/path','https://dsaverse-staging.syntheticacct.workers.dev:9999']){const q=structuredClone(p);q.staging.origin=host;assert.throws(()=>validatePlan(q))}
 const q=structuredClone(p);q.staging.databaseId='00000000-0000-0000-0000-000000000000';assert.throws(()=>validatePlan(q))
 assert.throws(()=>validatePlan({...p,secrets:{}}));assert.throws(()=>validatePlan({...p,judge:{...p.judge,imageId:'latest'}}))
})
test('rendered phases use correct staged binding, SPA API priority, asset tree and no secret or automatic mutation flags',()=>{
 const p=makePlan()
 for(const phase of ['closed','drain','test']){
  const c=configFor(p,phase),f=phaseFlags(phase)
  assert.equal(c.name,p.staging.workerName);assert.equal(c.d1_databases[0].database_id,p.staging.databaseId)
  assert.equal(c.assets.binding,'ASSETS');assert.ok(c.assets.run_worker_first.includes('/api/*'));assert.ok(c.assets.run_worker_first.includes('/compiler/browsercc/clang.wasm'))
  assert.equal(c.vars.JUDGE_ENABLED,String(f.judgeEnabled));assert.equal(c.vars.JUDGE_ADMISSIONS_PAUSED,String(f.admissionsPaused));assert.equal(c.vars.JUDGE_ARCHIVE_RECLAIM,'false')
  assert.equal(c.vars.JUDGE_OPERATIONS_REPAIR,'false');assert.equal(c.vars.STAGING_ALLOWED_GITHUB_IDS,undefined);assert.equal(c.vars.GITHUB_CLIENT_SECRET,undefined)
  assert.equal(c.preview_urls,false)
 }
 assert.throws(()=>configFor(p,'production'))
 const q=structuredClone(p);q.staging.routing='custom-domain';q.staging.origin='https://staging.synthetic-company.dev'
 const c=configFor(q,'closed');assert.equal(c.workers_dev,false);assert.deepEqual(c.routes,[{pattern:'staging.synthetic-company.dev',custom_domain:true}])
 assert.throws(()=>requireCleanCommit(p,'unused',(_,args)=>({status:0,stdout:args[0]==='rev-parse'?p.releaseCommit:' M file'})))
})
function assetFixture(t){
 const d=tmp(t),dist=join(d,'dist'),target=join(d,'stage')
 mkdirSync(join(dist,'compiler','browsercc'),{recursive:true})
 const html=Buffer.from('<html><title>DSAverse</title><div id="root"></div></html>')
 writeFileSync(join(dist,'index.html'),html)
 mkdirSync(join(dist,'catalog/sources'),{recursive:true});writeFileSync(join(dist,'catalog/sources','a'.repeat(24)+'.txt'),'')
 const prefix=join(dist,'compiler','browsercc'),first=Buffer.alloc(chunkBytes+137,19),second=Buffer.alloc(chunkBytes+3,31)
 for(const n of ['index.js','clang.js','lld.js','lld.wasm'])writeFileSync(join(prefix,n),'synthetic')
 writeFileSync(join(prefix,'clang.wasm'),first);writeFileSync(join(prefix,'sysroot.tar'),second)
 const report=createStagingAssets(dist,target)
 const binding={fetch:async url=>{
  const path=join(target,new URL(url).pathname.slice(1))
  if(!existsSync(path))return new Response('<html>missing</html>',{headers:{'Content-Type':'text/html'}})
  return new Response(readFileSync(path),{headers:{'Content-Type':'application/octet-stream'}})
 }}
 return {d,dist,target,html,first,second,report,binding}
}
test('staging assets leave original build unchanged, split and verify exact bytes, reject unexpected public files or modified published chunks',t=>{
 const f=assetFixture(t)
 assert.equal(f.report.split['clang.wasm'].parts,2);assert.equal(f.report.split['clang.wasm'].sha256,hash(f.first))
 assert.deepEqual(readFileSync(join(f.dist,'compiler/browsercc/clang.wasm')),f.first)
 assert.equal(existsSync(join(f.target,'compiler/browsercc/clang.wasm')),false)
 assert.equal(readFileSync(join(f.target,'catalog/sources','a'.repeat(24)+'.txt')).length,0)
 assert.deepEqual(createStagingAssets(f.dist,f.target),f.report)
 const manifest=JSON.parse(readFileSync(join(f.target,'compiler/browsercc/chunks/manifest.json'),'utf8'))
 for(const entry of Object.values(manifest.files))for(const x of entry.parts)assert.ok(x.bytes<=maxAsset)
 writeFileSync(join(f.dist,'.dev.vars'),'bad');assert.throws(()=>createStagingAssets(f.dist,join(f.d,'bad')))
 rmSync(join(f.dist,'.dev.vars'))
 const part=join(f.target,manifest.files['clang.wasm'].parts[0].path.slice(1));writeFileSync(part,'changed')
 assert.throws(()=>createStagingAssets(f.dist,f.target))
})
test('compiler endpoint preserves binary bytes, MIME, HEAD and ETag; corrupted or missing chunks fail closed',async t=>{
 const f=assetFixture(t),url=origin+'/compiler/browsercc/clang.wasm'
 const get=async(init={})=>serveCompilerAsset(new Request(url,init),f.binding)
 const head=await get({method:'HEAD'});assert.equal(head.status,200);assert.equal(head.headers.get('content-type'),'application/wasm');assert.equal(head.headers.get('x-dsaverse-asset-bytes'),String(f.first.length));assert.equal(await head.text(),'')
 const body=await get();assert.deepEqual(Buffer.from(await body.arrayBuffer()),f.first)
 const tar=await serveCompilerAsset(new Request(origin+'/compiler/browsercc/sysroot.tar'),f.binding);assert.deepEqual(Buffer.from(await tar.arrayBuffer()),f.second)
 assert.equal((await get({headers:{'If-None-Match':head.headers.get('etag')}})).status,304)
 const m=JSON.parse(readFileSync(join(f.target,'compiler/browsercc/chunks/manifest.json'),'utf8'))
 const file=join(f.target,m.files['clang.wasm'].parts[1].path.slice(1));writeFileSync(file,Buffer.alloc(137,99))
 const bad=await get();await assert.rejects(bad.arrayBuffer())
 rmSync(file);await assert.rejects((await get()).arrayBuffer())
})
test('host config requires Linux non-root, exact staging origin, private pin, immutable image, no cloud/operator credentials',async()=>{
 const p=makePlan();p.judge.registryKey=await registryKey(registry)
 const env={DSAVERSE_JUDGE_URL:p.staging.origin,JUDGE_MODE:'private-preview',JUDGE_PRIVATE_ACK:'development-only',JUDGE_PRIVATE_REGISTRY_KEY:p.judge.registryKey,JUDGE_IMAGE_ID:p.judge.imageId,JUDGE_RUNNER_ID:'staging-vm-01',JUDGE_RUNNER_TOKEN:token(),JUDGE_SUITE_DIR:'/srv/private'}
 const cfg=hostConfig(p,env,'linux',1000)
 for(const [os,uid] of [['win32',1000],['linux',0]])assert.throws(()=>hostConfig(p,env,os,uid))
 for(const patch of [{DSAVERSE_JUDGE_URL:p.production.origin},{JUDGE_IMAGE_ID:'latest'},{JUDGE_RUNNER_ID:'prod-01'},{JUDGE_OPERATIONS_TOKEN:token()},{JUDGE_DOCKER_BIN:'/tmp/docker'}])assert.throws(()=>hostConfig(p,{...env,...patch},'linux',1000))
 assert.equal(await validateRelease(p,cfg,async()=>({registry})),1);await assert.rejects(validateRelease(p,cfg,async()=>({registry:[]})))
})
test('staging smoke only reads approved origin, verifies release before sending tokens, checks OAuth and schema',async t=>{
 const f=await fixture(t,'closed'),assets=assetFixture(t),p=f.p
 f.env.ASSETS=assets.binding
 let operatorCalls=0
 const fetcher=async(url,options={})=>{
  const u=new URL(url);assert.equal(u.origin,p.staging.origin)
  if(options.headers?.Authorization)operatorCalls++
  const path=u.pathname
  if(['/','/roadmap','/playground'].includes(path))return new Response(assets.html,{headers:{'Content-Type':'text/html'}})
  if(path.startsWith('/compiler/browsercc/')){
   if(['clang.wasm','sysroot.tar'].includes(path.split('/').at(-1)))return serveCompilerAsset(new Request(url,options),assets.binding)
   return new Response(null,{headers:{'Content-Type':'application/octet-stream'}})
  }
  const req=new Request(url,options)
  if(bundled)return bundled.fetch(req,f.env)
  if(path==='/api/deployment')return Response.json({environment:'staging',release:p.releaseCommit,judgeEnabled:false,admissionsPaused:true},{headers:{'Cache-Control':'no-store'}})
  if(path==='/api/health')return Response.json({success:true,status:'healthy'})
  if(path==='/api/__dsaverse_staging_missing')return Response.json({error:'not found'},{status:404})
  return accountApi(req,f.env)
 }
 const env={DSAVERSE_JUDGE_URL:p.staging.origin,JUDGE_OPERATIONS_TOKEN:f.env.JUDGE_OPERATIONS_TOKEN,JUDGE_ARCHIVE_TOKEN:f.env.JUDGE_ARCHIVE_TOKEN}
 const expected={indexSha256:hash(assets.html),split:assets.report.split}
 const r=await smoke({plan:p,phase:'closed',env,expected,fetcher})
 assert.equal(r.checks.length,5);assert.equal(operatorCalls,2);assert.equal(r.liveSandboxVerified,false)
 operatorCalls=0
 await assert.rejects(smoke({plan:p,phase:'test',env,expected,fetcher}));assert.equal(operatorCalls,0)
 await assert.rejects(smoke({plan:p,phase:'closed',env:{...env,DSAVERSE_JUDGE_URL:p.production.origin},expected,fetcher}));assert.equal(operatorCalls,0)
})
