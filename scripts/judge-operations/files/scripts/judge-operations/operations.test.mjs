import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {randomBytes,randomUUID} from 'node:crypto'
import {databaseAdapter} from '../judge-live/local-api.mjs'
import {registryKey} from '../../apps/api/src/judge/registry.ts'
import {limits as L,classroomLimits} from '../../apps/api/src/judge/releases.ts'
import {argumentsFor,config,fetchReport,validateReport} from './ops.mjs'
registerHooks({resolve(s,c,next){if(c.parentURL?.endsWith('/account.ts')&&s==='./allowed-rows')return next(s+'.ts',c);return next(s,c)}})
const {accountApi}=await import('../../apps/api/src/account.ts')
const origin='http://localhost:5173',day=86400000,token=()=>randomBytes(32).toString('base64url')
const migrations=['0001_accounts_progress.sql','0002_workspace_sync.sql','0003_judge_submissions.sql','0004_judge_release_sets.sql','0005_judge_capacity.sql','0006_judge_operations.sql']
const sql=name=>readFileSync(new URL('../../apps/api/migrations/'+name,import.meta.url),'utf8')
const registry=[{problemId:'array-sum',version:'private-v1-'+'1'.repeat(24),digest:'a'.repeat(64),totalCases:12}]
async function fixture(t,{migration=true}={}){
 const now=Date.now();t.mock.method(Date,'now',()=>now)
 const db=new DatabaseSync(':memory:');t.after(()=>db.close())
 db.exec('PRAGMA foreign_keys=ON;'+migrations.slice(0,migration?6:5).map(sql).join('\n'))
 const runner=token(),ops=token(),session=token(),hash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(session))).toString('base64url')
 const env={DB:databaseAdapter(db),APP_ORIGIN:origin,JUDGE_ENABLED:'true',JUDGE_RUNNER_TOKEN:runner,JUDGE_MODE:'private-preview',JUDGE_PRIVATE_REGISTRY_KEY:await registryKey(registry),JUDGE_CAPACITY_PROFILE:'classroom',JUDGE_OPERATIONS_TOKEN:ops}
 db.exec("INSERT INTO users VALUES('gh:1','1','private-login',1,1),('gh:2','2','private-login2',1,1); INSERT INTO roadmap_progress VALUES('gh:1','row',1,1,'private-note',1); INSERT INTO workspace_clock VALUES('gh:1',4); INSERT INTO workspace_items VALUES('gh:1','draft:array-sum',4,'\"private-draft\"',NULL,NULL)")
 db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(hash,'gh:1',now+day)
 const fetcher=(url,opts)=>accountApi(new Request(url,opts),env)
 const request=async(path,payload={},auth=ops,options={})=>{
  const response=await fetcher((options.origin??origin)+path,{method:options.method??'POST',headers:{...(auth?{Authorization:'Bearer '+auth}:{}),'Content-Type':'application/json',...options.headers},body:options.method==='GET'?undefined:JSON.stringify(payload)})
  return {status:response.status,data:await response.json(),headers:response.headers}
 }
 const call=(action,payload={},auth=ops,options={})=>request('/api/judge/ops/'+action,payload,auth,options)
 const heartbeat=async()=>request('/api/judge/runner/heartbeat',{runnerId:'fresh',suites:registry},runner)
 const insert=db.prepare("INSERT INTO judge_submissions(id,user_id,request_id,problem_id,suite_version,suite_digest,language,source,source_hash,status,created_at,updated_at,attempts,runner_id,lease_id,lease_until,total_cases) VALUES(?,?,?,?,?,?,'cpp20',?,?,?,?,?,?,?,?,?,12)")
 const row=(status,{user='gh:1',created=now,updated=created,attempts=0,runnerId=null,lease=null,until=null}={})=>{
  const id=randomUUID();insert.run(id,user,randomUUID(),'array-sum',registry[0].version,registry[0].digest,'private-source','private-hash',status,created,updated,attempts,runnerId,lease,until);return id
 }
 const snap=()=>['users','sessions','roadmap_progress','workspace_clock','workspace_items','judge_submissions','judge_capacity_totals','judge_runners','judge_release_catalog'].map(name=>db.prepare('SELECT * FROM '+name+' ORDER BY rowid').all())
 return {db,env,now,ops,runner,session,call,request,heartbeat,row,snap,fetcher}
}
const denied=async(p,status)=>assert.equal((await p).status,status)
const expiredLease=(now,other={})=>({runnerId:'old',lease:randomUUID(),until:now-1,attempts:1,...other})
test('additive migration creates only an index, reapplying is safe, preserves all rows, and supports indexed review',async t=>{
 const f=await fixture(t,{migration:false});f.row('accepted',{created:f.now-20*day})
 const before=f.snap();f.db.exec(sql(migrations.at(-1)));f.db.exec(sql(migrations.at(-1)))
 assert.deepEqual(f.snap(),before)
 const query="EXPLAIN QUERY PLAN SELECT count(*) FROM judge_submissions WHERE status NOT IN ('queued','running') AND lease_id IS NULL AND lease_until IS NULL AND updated_at<=? AND created_at<=?"
 assert.match(JSON.stringify(f.db.prepare(query).all(f.now,f.now)),/judge_retention_review/)
 const anomalySql="EXPLAIN QUERY PLAN SELECT count(*) FROM judge_submissions INDEXED BY judge_lease_anomaly_review WHERE status IN ('queued','running','cancelled') AND ((status='running' AND (lease_id IS NULL OR lease_until IS NULL OR runner_id IS NULL)) OR (status='queued' AND (lease_id IS NOT NULL OR lease_until IS NOT NULL OR runner_id IS NOT NULL)) OR (status='cancelled' AND ((lease_id IS NULL AND lease_until IS NOT NULL) OR (lease_id IS NOT NULL AND (lease_until IS NULL OR runner_id IS NULL)))))"
 assert.match(JSON.stringify(f.db.prepare(anomalySql).all()),/judge_lease_anomaly_review/)
})
test('operations authorization is separate, fails closed, no browser identity or credential/data leakage',async t=>{
 const f=await fixture(t);f.row('accepted')
 await denied(f.call('status',{},null),401)
 await denied(f.call('status',{},f.runner),401)
 await denied(f.call('status',{},'x'.repeat(43)),401)
 await denied(f.call('status',{},null,{headers:{Cookie:'dsaverse_session='+f.session,'X-DSAverse-User':'gh:1'}}),401)
 await denied(f.call('status',{},f.ops,{origin:'http://example.test'}),401)
 await denied(f.call('status',{},f.ops,{method:'GET'}),404)
 await denied(f.call('status?x=1'),404)
 await denied(f.call('unknown'),404)
 await denied(f.call('status',{extra:true}),400)
 await denied(f.call('retention',{reviewDays:6}),400)
 await denied(f.call('retention',{reviewDays:366}),400)
 await denied(f.call('repair',{confirm:'repair-expired-only',limit:101}),400)
 await denied(f.call('repair',{confirm:'repair-expired-only',limit:1}),403)
 const res=await f.call('status')
 assert.equal(res.status,200);assert.equal(res.headers.get('Cache-Control'),'no-store')
 assert.equal(res.headers.get('Access-Control-Allow-Origin'),null)
 assert.ok(!/gh:|private-source|private-login|private-note|private-draft|private-hash|private-v1|aaaaaaaaaaaa/.test(JSON.stringify(res.data)))
 assert.equal(validateReport('status',res.data),res.data)
 delete f.env.JUDGE_OPERATIONS_TOKEN
 await denied(f.call('status'),503)
 f.env.JUDGE_OPERATIONS_TOKEN=f.runner
 await denied(f.call('status',{},f.runner),503)
})
test('monitor detects offline runner, health, backlog, retryable and exhausted leases; reads preserve all data',async t=>{
 const f=await fixture(t)
 f.row('queued',{created:f.now-L.queueMs})
 f.row('running',expiredLease(f.now))
 f.row('running',expiredLease(f.now,{attempts:L.maxAttempts}))
 f.row('running',{runnerId:'live',lease:randomUUID(),until:f.now+10000,created:f.now-L.queueMs})
 f.row('cancelled',expiredLease(f.now))
 f.row('cancelled',{runnerId:'live',lease:randomUUID(),until:f.now+10000})
 f.row('running') // anomaly; review only, never force finish
 f.row('judge-error')
 const before=f.snap()
 const offline=await f.call('status')
 assert.equal(offline.status,200)
 assert.ok(offline.data.alerts.includes('no-ready-runner'))
 assert.ok(offline.data.alerts.includes('no-enrolled-release'))
 assert.ok(offline.data.alerts.includes('recent-judge-error'))
 assert.deepEqual(offline.data.expiry,{queuedExpired:1,runningExhausted:1,runningRetryable:1,cancelledExpired:1,leaseAnomalies:1})
 assert.equal(offline.data.heldCancelled,1);assert.equal(offline.data.oldestQueuedMs,L.queueMs)
 assert.deepEqual(f.snap(),before)
 assert.equal((await f.heartbeat()).status,200)
 f.db.prepare('INSERT INTO judge_runners VALUES(?,?,?)').run('stale',f.now-L.heartbeatMs,f.env.JUDGE_PRIVATE_REGISTRY_KEY)
 const online=await f.call('status')
 assert.equal(online.data.readyRunners,1);assert.equal(online.data.staleRunners,1);assert.equal(online.data.enrolledProblems,1)
 assert.ok(!online.data.alerts.includes('no-ready-runner'))
 f.env.JUDGE_ENABLED='false';assert.ok((await f.call('status')).data.alerts.includes('judge-disabled'))
 f.env.JUDGE_MODE='bad';assert.ok((await f.call('status')).data.alerts.includes('invalid-judge-configuration'))
})
test('retention review is read-only: exact inclusive age boundary, excludes recent updates, live and held leases, aggregate per-user counts',async t=>{
 const f=await fixture(t),cutoff=f.now-14*day
 f.row('accepted',{created:cutoff,updated:cutoff})
 f.row('cancelled',{created:cutoff-1})
 f.row('wrong-answer',{created:cutoff-1,updated:cutoff+1})
 f.row('accepted',{created:cutoff+1,updated:cutoff-1})
 f.row('queued',{created:cutoff-1})
 f.row('running',expiredLease(f.now,{created:cutoff-1,attempts:L.maxAttempts}))
 f.row('cancelled',expiredLease(f.now,{created:cutoff-1}))
 f.row('judge-error',{created:cutoff-1,user:'gh:2'})
 const before=f.snap(),r=await f.call('retention',{reviewDays:14})
 assert.equal(r.status,200);validateReport('retention',r.data)
 assert.equal(r.data.eligible,3);assert.equal(r.data.measured,8);assert.equal(r.data.reported,8);assert.equal(r.data.deletionEnabled,false);assert.equal(r.data.perUser.maxRetained,7)
 assert.deepEqual(f.snap(),before)
 assert.ok(!JSON.stringify(r.data).includes('gh:'))
})
test('missing migration is visible; retention review refuses without index, existing student and runner routes still work',async t=>{
 const f=await fixture(t,{migration:false});const r=await f.call('status')
 assert.equal(r.status,200);assert.equal(r.data.retentionIndex,false);assert.ok(r.data.alerts.includes('retention-index-missing'))
 await denied(f.call('retention',{reviewDays:14}),503)
 assert.equal((await f.heartbeat()).status,200)
 const req=await f.request('/api/judge/problems',{},null,{method:'GET',headers:{Cookie:'dsaverse_session='+f.session,'X-DSAverse-User':'gh:1'}})
 assert.equal(req.status,200);assert.equal(req.data.ready,true)
})
test('bounded opt-in repair only resolves expired invalid jobs, preserves original data, leaves retryable/live leases and rejects late results',async t=>{
 const f=await fixture(t);await f.heartbeat();f.env.JUDGE_OPERATIONS_REPAIR='true'
 const queued=[1,2].map(()=>f.row('queued',{created:f.now-L.queueMs}))
 const running=[1,2].map(()=>f.row('running',expiredLease(f.now,{attempts:L.maxAttempts})))
 const held=[1,2].map(()=>f.row('cancelled',expiredLease(f.now)))
 const retry=f.row('running',expiredLease(f.now,{user:'gh:2'})),live=f.row('running',{runnerId:'live',lease:randomUUID(),until:f.now+1,created:f.now-L.queueMs})
 const liveCancel=f.row('cancelled',{runnerId:'live2',lease:randomUUID(),until:f.now+1})
 const anomaly=f.row('running',{until:f.now-1,attempts:L.maxAttempts})
 const fresh=f.row('queued',{created:f.now-L.queueMs+1})
 const oldTerminal=f.row('accepted',{created:f.now-100*day})
 const get=id=>f.db.prepare('SELECT * FROM judge_submissions WHERE id=?').get(id)
 const keep=[retry,live,liveCancel,anomaly,fresh,oldTerminal],original=keep.map(get),source=f.db.prepare('SELECT id,user_id,request_id,source,source_hash,created_at,attempts FROM judge_submissions ORDER BY id').all()
 const before=f.snap(),old=get(running[0])
 await denied(f.call('repair',{confirm:'no',limit:1}),400)
 const one=await f.call('repair',{confirm:'repair-expired-only',limit:1})
 assert.equal(one.status,200);validateReport('repair',one.data)
 assert.deepEqual(one.data.changed,{queued:1,running:1,cancelled:1})
 assert.equal(one.data.remaining.runningRetryable,1)
 const two=await f.call('repair',{confirm:'repair-expired-only',limit:1})
 assert.deepEqual(two.data.changed,{queued:1,running:1,cancelled:1})
 const three=await f.call('repair',{confirm:'repair-expired-only',limit:100})
 assert.deepEqual(three.data.changed,{queued:0,running:0,cancelled:0})
 assert.deepEqual(keep.map(get),original)
 assert.deepEqual(f.db.prepare('SELECT id,user_id,request_id,source,source_hash,created_at,attempts FROM judge_submissions ORDER BY id').all(),source)
 for(const id of [...queued,...running])assert.equal(get(id).status,'judge-error')
 for(const id of held){assert.equal(get(id).status,'cancelled');assert.equal(get(id).lease_id,null)}
 assert.deepEqual(f.snap().slice(0,5),before.slice(0,5));assert.deepEqual(f.snap().slice(6),before.slice(6))
 const late=await f.request('/api/judge/runner/finish',{runnerId:old.runner_id,submissionId:old.id,leaseId:old.lease_id,verdict:'accepted',passedCases:12,totalCases:12,timeMs:10},f.runner)
 assert.equal(late.status,409)
 // Retryable lease is still accounted for; no accidental terminalization of that row.
 assert.equal(get(retry).status,'running')
 const claimed=await f.request('/api/judge/runner/claim',{runnerId:'fresh'},f.runner)
 assert.equal(claimed.status,200);assert.ok(claimed.data.job);assert.equal(claimed.data.job.submissionId,retry)
})
test('D1-style atomic batch rollback on repair failure leaves all rows unchanged',async t=>{
 const f=await fixture(t);f.env.JUDGE_OPERATIONS_REPAIR='true'
 f.row('queued',{created:f.now-L.queueMs});f.row('running',expiredLease(f.now,{attempts:L.maxAttempts}))
 f.db.exec("CREATE TRIGGER fail_repair BEFORE UPDATE ON judge_submissions WHEN OLD.status='running' BEGIN SELECT RAISE(ABORT,'synthetic failure'); END")
 const before=f.snap();await denied(f.call('repair',{confirm:'repair-expired-only',limit:100}),503)
 assert.deepEqual(f.snap(),before)
})
test('120,000 retained rows: global pressure, exact counter and per-user review, no history deletion',async t=>{
 const f=await fixture(t),now=f.now
 // 114000 old + 6000 recent, constant tiny synthetic code; no real students or execution.
 const n=classroomLimits.globalHistory
 f.db.prepare("WITH RECURSIVE seq(x) AS (VALUES(1) UNION ALL SELECT x+1 FROM seq WHERE x<?) INSERT INTO judge_submissions(id,user_id,request_id,problem_id,suite_version,suite_digest,language,source,source_hash,status,created_at,updated_at,total_cases) SELECT 'synthetic-'||x,CASE WHEN x%2=0 THEN 'gh:1' ELSE 'gh:2' END,'request-'||x,'array-sum',?,'digest','cpp20','x','hash','accepted',CASE WHEN x<=? THEN ? ELSE ? END,CASE WHEN x<=? THEN ? ELSE ? END,12 FROM seq").run(n,registry[0].version,n-6000,now-20*day,now,n-6000,now-20*day,now)
 const s=await f.call('status'),r=await f.call('retention',{reviewDays:14})
 assert.equal(s.status,200);assert.equal(r.status,200)
 assert.equal(s.data.retained,n);assert.equal(s.data.daily,6000);assert.equal(s.data.historyHeadroom,0);assert.equal(s.data.estimatedFullDays,0)
 for(const code of ['history-pressure','history-limit','history-runway','daily-pressure'])assert.ok(s.data.alerts.includes(code),code)
 assert.equal(r.data.eligible,n-6000);assert.equal(r.data.measured,n);assert.equal(r.data.reported,n);assert.deepEqual(r.data.perUser,{maxRetained:n/2,nearLimit:2,atLimit:2})
 assert.equal(f.db.prepare('SELECT count(*) AS n FROM judge_submissions').get().n,n)
})
test('CLI rejects invalid arguments, duplicate token, insecure origins, redirects, unexpected or oversized responses',async t=>{
 const f=await fixture(t)
 assert.deepEqual(argumentsFor(['retention']),{action:'retention',payload:{reviewDays:14}})
 assert.deepEqual(argumentsFor(['repair','--confirm-expired-only','100']),{action:'repair',payload:{confirm:'repair-expired-only',limit:100}})
 for(const args of [['repair'],['repair','--confirm-expired-only','101'],['watch','1'],['retention','1e2'],['status','extra']])assert.throws(()=>argumentsFor(args))
 assert.throws(()=>config({DSAVERSE_JUDGE_URL:'http://example.com',JUDGE_OPERATIONS_TOKEN:f.ops}))
 assert.throws(()=>config({DSAVERSE_JUDGE_URL:origin,JUDGE_OPERATIONS_TOKEN:f.ops,JUDGE_RUNNER_TOKEN:f.ops}))
 const cfg=config({DSAVERSE_JUDGE_URL:origin,JUDGE_OPERATIONS_TOKEN:f.ops})
 const report=await fetchReport(cfg,'status',{},async(url,opts)=>{assert.equal(opts.redirect,'error');return f.fetcher(url,opts)})
 assert.equal(report.mode,'status')
 assert.throws(()=>validateReport('status',{...report,secret:'private-source'}))
 await assert.rejects(()=>fetchReport(cfg,'status',{},async()=>new Response('x'.repeat(17000))))
 await assert.rejects(()=>fetchReport(cfg,'status',{},async()=>new Response('private-source',{status:403})),/HTTP 403/)
})
