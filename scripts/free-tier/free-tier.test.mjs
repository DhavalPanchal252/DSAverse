import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {registerHooks} from 'node:module'
import {createHash,randomBytes,randomUUID} from 'node:crypto'
import {readFileSync,readdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {deploymentAccess} from '../../apps/api/src/deployment.ts'
import {allowedRows} from '../../apps/api/src/allowed-rows.ts'
import {refreshGate,jittered} from '../../apps/web/src/network/refresh.ts'
import {createLoader} from './browser-loader.mjs'
import {freeConfig,validateFreePlan} from './plan.mjs'
import {judgeIndicator,submitBlock} from '../../apps/web/src/arena/judge/presentation.ts'
registerHooks({resolve(s,c,next){if(c.parentURL?.endsWith('/account.ts')&&s==='./allowed-rows'||c.parentURL?.endsWith('/progress.ts')&&s==='../roadmap/model'||c.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(s))return next(s+'.ts',c);return next(s,c)}})
const {accountApi}=await import('../../apps/api/src/account.ts')
const {ProgressStore}=await import('../../apps/web/src/account/progress.ts')
const bundled=process.env.DSAVERSE_TEST_FREE_BUNDLE?(await import(pathToFileURL(resolve(process.env.DSAVERSE_TEST_FREE_BUNDLE)).href)).default:null
const hash=b=>createHash('sha256').update(b).digest('hex')
const token=()=>randomBytes(32).toString('base64url')
const origin='https://dsaverse-free.syntheticacct.workers.dev'
const plan=()=>({version:1,releaseCommit:'ab'.repeat(20),origin,workerName:'dsaverse-free',databaseName:'dsaverse-free',databaseId:randomUUID(),githubClientId:'SyntheticClient'})
const migrationDir=new URL('../../apps/api/migrations/',import.meta.url)
const migrations=readdirSync(migrationDir).filter(n=>/^000[1-8]_.+\.sql$/.test(n)).sort().map(n=>readFileSync(new URL(n,migrationDir),'utf8'))
function adapter(db,stats){
 return {prepare(sql){let values=[];const isSelect=/^\s*SELECT\b/i.test(sql)
  const all=()=>{const rows=db.prepare(sql).all(...values);if(sql.includes('FROM roadmap_progress WHERE user_id=? ORDER BY row_key'))stats.progressRows+=rows.length;return {results:rows}}
  const run=()=>isSelect?all():db.prepare(sql).run(...values)
  return {bind(...args){values=args;return this},async first(){return db.prepare(sql).get(...values)??null},async all(){return all()},async run(){return run()},runSync:run}
 },async batch(stmts){db.exec('BEGIN');try{const results=stmts.map(s=>s.runSync());db.exec('COMMIT');return results}catch(e){db.exec('ROLLBACK');throw e}}}
}
function fixture(t,count=3,graduate=true){
 const db=new DatabaseSync(':memory:'),stats={progressRows:0},sessions=[]
 t.after(()=>db.close());db.exec('PRAGMA foreign_keys=ON')
 db.exec(migrations.slice(0,7).join('\n'))
 const insertUser=db.prepare('INSERT INTO users VALUES(?,?,?,?,?)'),insertSession=db.prepare('INSERT INTO sessions VALUES(?,?,?)')
 db.exec('BEGIN')
 for(let i=1;i<=count;i++){const s=token();sessions.push(s);insertUser.run('gh:'+i,String(i),'synthetic'+i,1,1);insertSession.run(createHash('sha256').update(s).digest('base64url'),'gh:'+i,Date.now()+3600000)}
 db.exec('COMMIT')
 const env={DB:adapter(db,stats),...freeConfig(plan()).vars,GITHUB_CLIENT_SECRET:'synthetic-not-real',FREE_PILOT_ALLOWED_GITHUB_IDS:(count===3?[1,2]:Array.from({length:count},(_,i)=>i+1)).join(',')}
 if(graduate)db.exec(migrations[7])
 const request=(path,{user=0,method='GET',headers={},payload}={})=>{
  const h=new Headers(headers);if(user){h.set('Cookie','__Host-dsaverse_session='+sessions[user-1]);h.set('X-DSAverse-User','gh:'+user);h.set('Origin',origin)}
  if(payload!==undefined)h.set('Content-Type','application/json')
  const r=new Request(origin+path,{method,headers:h,body:payload===undefined?undefined:JSON.stringify(payload)})
  return bundled?bundled.fetch(r,env):accountApi(r,env)
 }
 return {db,stats,env,request}
}
const row='problem:array-sum'
test('free plan has only API Worker routing and fails closed on all incompatible judge and staging configuration',()=>{
 const p=plan(),cfg=freeConfig(p),env={...cfg.vars,FREE_PILOT_ALLOWED_GITHUB_IDS:'1,2'},req=new Request(origin+'/api/health')
 assert.deepEqual(cfg.assets.run_worker_first,['/api','/api/*']);assert.equal(cfg.r2_buckets,undefined);assert.equal(cfg.vars.GITHUB_CLIENT_SECRET,undefined)
 assert.equal(deploymentAccess(req,env).mode,'free-pilot')
 for(const patch of [{JUDGE_ENABLED:'true'},{JUDGE_ADMISSIONS_PAUSED:'false'},{JUDGE_RUNNER_TOKEN:'secret'},{JUDGE_OPERATIONS_TOKEN:'secret'},{JUDGE_ARCHIVE_KEY:'secret'},{JUDGE_ARCHIVE_TOKEN:'secret'},{JUDGE_SOURCE_ARCHIVE:{}},{JUDGE_ARCHIVE_RESTORE:'true'},{JUDGE_ARCHIVE_AUTOMATION:'true'},{JUDGE_ARCHIVE_CAPACITY:'true'},{JUDGE_ARCHIVE_RECLAIM:'true'},{JUDGE_OPERATIONS_REPAIR:'true'},{JUDGE_PRIVATE_REGISTRY_KEY:'x'},{JUDGE_MODE:'private-preview'},{STAGING_ALLOWED_GITHUB_IDS:'1'},{FREE_PILOT_ALLOWED_GITHUB_IDS:'1,1'},{FREE_PILOT_ALLOWED_GITHUB_IDS:Array.from({length:501},(_,i)=>i+1).join(',')}])assert.equal(deploymentAccess(req,{...env,...patch}),null)
 assert.equal(deploymentAccess(new Request('https://wrong.example.org/api/health'),env),null)
 for(const patch of [{workerName:'dsaverse'},{databaseName:'dsaverse-prod'},{origin:'http://localhost:5173'},{origin:'https://dsaverse-free.syntheticacct.workers.dev/path'},{secrets:{}},{githubClientId:'replace-me'}])assert.throws(()=>validateFreePlan({...p,...patch}))
})
test('free pilot allowlist and judge routes fail closed, revoked sessions preserve notes and history',async t=>{
 const f=fixture(t)
 assert.equal((await (await f.request('/api/auth/session')).json()).browserOnly,true)
 assert.equal((await (await f.request('/api/auth/session',{user:1})).json()).user.id,'gh:1')
 assert.equal((await (await f.request('/api/auth/session',{user:3})).json()).user,null)
 const availability=await (await f.request('/api/judge/problems',{user:1})).json();assert.equal(availability.enabled,false);assert.deepEqual(availability.problems,[])
 for(const path of ['/api/judge/runner/claim','/api/judge/ops/status','/api/judge/archive/status'])assert.equal((await f.request(path)).status,403)
 assert.equal((await f.request('/api/judge/submissions',{user:1,method:'POST',payload:{}})).status,503)
 assert.equal((await f.request('/api/progress',{user:3})).status,401)
 f.db.prepare('INSERT INTO roadmap_progress VALUES(?,?,?,?,?,?)').run('gh:1',row,1,1,'private',1)
 f.env.FREE_PILOT_ALLOWED_GITHUB_IDS='2';assert.equal((await f.request('/api/progress',{user:1})).status,401)
 assert.equal(f.db.prepare('SELECT note FROM roadmap_progress').get().note,'private')
})
test('additive migration backfills and conditional sync isolates accounts, updates/delete invalidate, receipts are idempotent',async t=>{
 const f=fixture(t,3,false)
 f.db.prepare('INSERT INTO roadmap_progress VALUES(?,?,?,?,?,?)').run('gh:1',row,1,0,'old',1);f.db.exec(migrations[7])
 const get=(user,tag)=>f.request('/api/progress',{user,headers:tag?{'If-None-Match':tag}:{}})
 const initial=await get(1),tag=initial.headers.get('etag');assert.equal((await initial.json()).state[row].note,'old');assert.equal(initial.headers.get('cache-control'),'private, no-store')
 const unchanged=await get(1,tag);assert.equal(unchanged.status,304);assert.equal(await unchanged.text(),'')
 const other=await get(2,tag);assert.equal(other.status,200);assert.deepEqual((await other.json()).state,{})
 const otherTag=other.headers.get('etag')
 const patch={changes:[{id:randomUUID(),key:row,mode:'edit',patch:{note:'changed'}}]}
 const write=()=>f.request('/api/progress',{user:1,method:'PATCH',payload:patch})
 assert.equal((await write()).status,200)
 const fresh=await get(1,tag),newTag=fresh.headers.get('etag');assert.notEqual(newTag,tag);assert.equal((await fresh.json()).state[row].note,'changed')
 assert.equal((await write()).status,200);assert.equal((await get(1,newTag)).status,304)
 assert.equal((await get(2,otherTag)).status,304)
 f.db.prepare('DELETE FROM roadmap_progress WHERE user_id=?').run('gh:1')
 const removed=await get(1,newTag);assert.equal(removed.status,200);assert.deepEqual((await removed.json()).state,{})
})
test('300 learners with 509 saved rows each: unchanged sync skips all lesson-row reads in SQLite model',async t=>{
 const f=fixture(t,300),insert=f.db.prepare('INSERT INTO roadmap_progress VALUES(?,?,?,?,?,?)')
 f.db.exec('BEGIN');for(let i=1;i<=300;i++)for(const k of allowedRows)insert.run('gh:'+i,k,1,0,'',1);f.db.exec('COMMIT')
 const tags=[]
 for(let i=1;i<=300;i++){const r=await f.request('/api/progress',{user:i});assert.equal(r.status,200);tags.push(r.headers.get('etag'));await r.text()}
 assert.equal(f.stats.progressRows,300*allowedRows.size)
 const before=f.stats.progressRows
 for(let i=1;i<=300;i++){const r=await f.request('/api/progress',{user:i,headers:{'If-None-Match':tags[i-1]}});assert.equal(r.status,304)}
 assert.equal(f.stats.progressRows,before)
})
class Storage{m=new Map();get length(){return this.m.size}key(i){return [...this.m.keys()][i]??null}getItem(k){return this.m.get(k)??null}setItem(k,v){this.m.set(k,String(v))}removeItem(k){this.m.delete(k)}}
test('browser ProgressStore keeps offline outbox, receives 304 and remote edits, isolates per-account cached state',async t=>{
 const f=fixture(t),storage=new Storage();let offline=false,codes=[]
 const send=async (path,opts)=>{if(offline)throw Error('network down');const res=await f.request(path,{user:1,method:opts.method,headers:opts.headers,payload:opts.body?JSON.parse(opts.body):undefined});codes.push(res.status);return res}
 const store=new ProgressStore('gh:1',storage,send,()=>assert.fail('unexpected session change'),true);t.after(()=>store.stop())
 await store.sync();await store.sync();assert.deepEqual(codes,[200,304])
 f.db.prepare('INSERT INTO roadmap_progress VALUES(?,?,?,?,?,?)').run('gh:1',row,1,0,'remote',1)
 await store.sync();assert.equal(store.getSnapshot().state[row].note,'remote')
 offline=true;store.change(row,{note:'local queued'});await store.sync();assert.equal(store.getSnapshot().pending,1);assert.equal(store.getSnapshot().state[row].note,'local queued')
 offline=false;await store.sync();assert.equal(store.getSnapshot().pending,0);assert.equal(store.getSnapshot().state[row].note,'local queued');assert.equal(f.db.prepare('SELECT note FROM roadmap_progress').get().note,'local queued')
 const other=new ProgressStore('gh:2',storage,send,()=>{},true);assert.deepEqual(other.getSnapshot().state,{});other.stop()
 store.refreshFromStorage();await store.sync();assert.equal(codes.at(-1),200)
})
test('visible cadence is bounded and browser-only indicator cannot imply private judging',()=>{
 let now=0;const gate=refreshGate(300000,()=>now)
 now=299999;assert.equal(gate('focus',true),false);now=300000;assert.equal(gate('timer',false),false);assert.equal(gate('focus',true),true)
 now+=1999;assert.equal(gate('online',true),false);now++;assert.equal(gate('online',true),true)
 assert.equal(jittered(600000,()=>0),600000);assert.equal(jittered(600000,()=>0.5),660000)
 assert.equal(judgeIndicator({},null,false,'array-sum',true).label,'Browser practice');assert.match(submitBlock({},'gh:1',true,'array-sum','code',false,true),/disabled/)
})
test('content-addressed loader checks exact bytes, memoizes, retries corruption once, rejects bad paths',async()=>{
 const data=Buffer.from('synthetic compiler'),base=origin+'/compiler/browsercc/free-loader.'+'a'.repeat(24)+'.js'
 const entry=name=>({bytes:data.length,sha256:hash(data),parts:[{path:'/compiler/browsercc/chunks/'+name+'.0.'+hash(data).slice(0,24)+'.bin',bytes:data.length,sha256:hash(data)}]})
 const manifest={'clang.wasm':entry('clang.wasm'),'sysroot.tar':entry('sysroot.tar')}
 const calls=[]
 const load=createLoader(manifest,base,async(url,options)=>{calls.push(options);assert.equal(new URL(url).origin,origin);assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');return new Response(options.cache==='force-cache'?Buffer.alloc(data.length):data)})
 assert.deepEqual(Buffer.from(await load('clang.wasm')),data);assert.equal(calls.length,2);assert.equal(calls[1].cache,'reload');await load('clang.wasm');assert.equal(calls.length,2)
 const broken=createLoader(manifest,base,async()=>new Response('bad'));await assert.rejects(broken('sysroot.tar'))
 const bad=structuredClone(manifest);bad['clang.wasm'].parts[0].path='/api/progress';assert.throws(()=>createLoader(bad,base))
})
test('offline budget distinguishes planning headroom from a concurrent service guarantee',async()=>{
 const {estimate}=await import('./budget.mjs')
 const e=estimate({students:300});assert.equal(e.baseline,43200);assert.equal(e.total,55200);assert.equal(e.headroom,44800);assert.equal(e.estimateOnly,true)
 assert.equal(estimate({students:500,devices:2}).withinPlanningLimit,false);assert.throws(()=>estimate({students:501}))
})
test('free smoke stops before any other calls on wrong release or missing migration',async()=>{
 const {smokeFree}=await import('./smoke.mjs')
 let calls=0
 await assert.rejects(smokeFree({plan:plan(),expected:{},manifest:{},fetcher:async()=>{calls++;return Response.json({environment:'free-pilot',release:'wrong',judgeEnabled:false,admissionsPaused:true,progressValidatorReady:false},{headers:{'Cache-Control':'no-store'}})}}))
 assert.equal(calls,1)
})
