import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {DatabaseSync} from 'node:sqlite'
import {randomUUID,randomBytes} from 'node:crypto'
import {performance} from 'node:perf_hooks'
import {databaseAdapter} from '../judge-live/local-api.mjs'
import {registryKey} from '../../apps/api/src/judge/registry.ts'
import {classroomLimits,limits,capacity} from '../../apps/api/src/judge/releases.ts'
import {idlePollMs} from '../../apps/judge/runner.mjs'
import {judgePollMs} from '../../apps/web/src/arena/judge/polling.ts'
import {emptyJudgeState} from '../../apps/web/src/arena/judge/store.ts'
registerHooks({resolve(s,c,next){if(c.parentURL?.endsWith('/account.ts')&&s==='./allowed-rows')return next(s+'.ts',c);return next(s,c)}})
const {accountApi}=await import('../../apps/api/src/account.ts')
const origin='http://localhost:5173',base='/api/judge'
const registry=[{problemId:'array-sum',version:'private-v1-'+'1'.repeat(24),digest:'a'.repeat(64),totalCases:12}]
const migrations=['0001_accounts_progress.sql','0002_workspace_sync.sql','0003_judge_submissions.sql','0004_judge_release_sets.sql','0005_judge_capacity.sql']
const sql=name=>readFileSync(new URL('../../apps/api/migrations/'+name,import.meta.url),'utf8')
const token=()=>randomBytes(32).toString('base64url')
const payload=()=>({requestId:randomUUID(),problemId:'array-sum',language:'cpp20',source:'int main(){}'})
async function fixture(t,n=500){
 const db=new DatabaseSync(':memory:')
 t.after(()=>db.close())
 db.exec('PRAGMA foreign_keys=ON;'+migrations.map(sql).join('\n'))
 const secret=token(),key=await registryKey(registry),env={DB:databaseAdapter(db),APP_ORIGIN:origin,JUDGE_ENABLED:'true',JUDGE_RUNNER_TOKEN:secret,JUDGE_MODE:'private-preview',JUDGE_PRIVATE_REGISTRY_KEY:key,JUDGE_CAPACITY_PROFILE:'classroom'}
 const students=await Promise.all(Array.from({length:n},async(_,i)=>{
  const user='gh:'+(i+1),session=token(),hash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(session))).toString('base64url')
  return {user,session,hash}
 }))
 db.exec('BEGIN')
 for(const {user,hash} of students){
  db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').run(user,user.slice(3),'synthetic',1,1)
  db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(hash,user,Date.now()+86400000)
 }
 db.exec('COMMIT')
 const request=async(path,method='GET',data,student=0,auth=secret)=>{
  const headers=student===null?{Authorization:'Bearer '+auth}:{Cookie:'dsaverse_session='+students[student].session,'X-DSAverse-User':students[student].user,Origin:origin}
  if(data!==undefined)headers['Content-Type']='application/json'
  const r=await accountApi(new Request(origin+path,{method,headers,body:data===undefined?undefined:JSON.stringify(data)}),env)
  return {status:r.status,data:await r.json()}
 }
 const runner=(route,data,auth=secret)=>request(base+'/runner/'+route,'POST',data,null,auth)
 const heartbeat=id=>runner('heartbeat',{runnerId:id,suites:registry})
 const submit=(student=0,p=payload())=>request(base+'/submissions','POST',p,student)
 const claim=runnerId=>runner('claim',{runnerId})
 const finish=(runnerId,job)=>runner('finish',{runnerId,submissionId:job.submissionId,leaseId:job.leaseId,verdict:'accepted',passedCases:job.totalCases,totalCases:job.totalCases,timeMs:10})
 const metrics=()=>runner('metrics',{})
 const history=(student=0)=>request(base+'/submissions','GET',undefined,student)
 return {db,env,request,runner,heartbeat,submit,claim,finish,metrics,history,students}
}
function requireStatus(results,status){
 for(const r of results)assert.equal(r.status,status,JSON.stringify(r.data))
}
test('opt-in classroom profile cannot enable pilot/unknown profiles; polling stays bounded and jittered',()=>{
 assert.equal(capacity({}),limits)
 assert.equal(capacity({JUDGE_CAPACITY_PROFILE:'classroom'}),null)
 assert.equal(capacity({JUDGE_CAPACITY_PROFILE:'classroom',JUDGE_MODE:'private-preview'}),classroomLimits)
 assert.equal(capacity({JUDGE_CAPACITY_PROFILE:'anything'}),null)
 assert.ok(idlePollMs(1,()=>0)<idlePollMs(1,()=>0.999))
 assert.ok(idlePollMs(1000,()=>0.999)<=20000)
 const ready={...emptyJudgeState,availabilityState:'ready',historyState:'ready',availability:{ready:true}}
 assert.equal(judgePollMs(ready,()=>0),45000)
 assert.equal(judgePollMs({...ready,pending:[{}]},()=>0),8000)
 assert.equal(judgePollMs({...ready,historyState:'error'},()=>0),30000)
 assert.ok(judgePollMs(ready,()=>0.999)>judgePollMs(ready,()=>0))
})
test('migration backfills exact retained count and preserves existing data; replay and cascade keep counter consistent',()=>{
 const db=new DatabaseSync(':memory:')
 try{
  db.exec('PRAGMA foreign_keys=ON;'+migrations.slice(0,4).map(sql).join('\n'))
  db.exec("INSERT INTO users VALUES('gh:1','1','student',1,1); INSERT INTO sessions VALUES('session','gh:1',1); INSERT INTO roadmap_progress VALUES('gh:1','row',1,1,'note',1); INSERT INTO workspace_clock VALUES('gh:1',4); INSERT INTO workspace_items VALUES('gh:1','draft:array-sum',4,'\"old draft\"',NULL,NULL); INSERT INTO judge_submissions(id,user_id,request_id,problem_id,suite_version,suite_digest,language,source,source_hash,status,created_at,updated_at,total_cases) VALUES('id','gh:1','request','array-sum','version','digest','cpp20','source','hash','accepted',1,1,12);")
  const tables=['users','sessions','roadmap_progress','workspace_clock','workspace_items','judge_submissions','judge_release_catalog','judge_runners']
  const snapshot=()=>tables.map(name=>db.prepare('SELECT * FROM '+name).all())
  const before=snapshot()
  db.exec(sql(migrations.at(-1)))
  assert.deepEqual(snapshot(),before)
  const count=()=>db.prepare('SELECT retained FROM judge_capacity_totals').get().retained
  assert.equal(count(),1)
  db.exec("INSERT INTO judge_submissions SELECT 'id2',user_id,'request2',problem_id,suite_version,suite_digest,language,source,source_hash,status,created_at,updated_at,attempts,runner_id,lease_id,lease_until,finished_lease,passed_cases,total_cases,time_ms FROM judge_submissions WHERE id='id';")
  assert.equal(count(),2)
  db.exec("INSERT INTO judge_submissions SELECT 'id3',user_id,request_id,problem_id,suite_version,suite_digest,language,source,source_hash,status,created_at,updated_at,attempts,runner_id,lease_id,lease_until,finished_lease,passed_cases,total_cases,time_ms FROM judge_submissions WHERE id='id' ON CONFLICT(user_id,request_id) DO NOTHING;")
  assert.equal(count(),2)
  db.exec("DELETE FROM users WHERE id='gh:1'")
  assert.equal(count(),0)
 }finally{db.close()}
})
test('300 and 500 student concurrent admission, 600 queue bound, fair cross-runner claims, recovery, privacy',async t=>{
 // Control API time, not elapsed benchmark time or random UUID order.
 let now=Date.now()
 t.mock.method(Date,'now',()=>now)
 const f=await fixture(t),ids=Array.from({length:12},(_,i)=>'runner-'+i)
 for(const id of ids)assert.equal((await f.heartbeat(id)).status,200)
 const start=performance.now(),first=await Promise.all(Array.from({length:300},(_,i)=>f.submit(i)))
 requireStatus(first,201)
 t.diagnostic('300 concurrent admission calls: '+Math.round(performance.now()-start)+' ms (local SQLite, no execution)')
 const second=await Promise.all(Array.from({length:200},(_,i)=>f.submit(i+300)))
 requireStatus(second,201)
 assert.equal((await f.metrics()).data.queued,500)
 const extra=await Promise.all(Array.from({length:100},(_,i)=>f.submit(i)))
 requireStatus(extra,201)
 requireStatus(await Promise.all([f.submit(0),f.submit(1),f.submit(499)]),429)
 assert.equal((await f.metrics()).data.queued,600)
 assert.equal((await f.runner('metrics',{},'x'.repeat(43))).status,401)
 assert.equal((await f.request(base+'/runner/metrics','POST',{},0)).status,401)
 assert.ok(!JSON.stringify((await f.metrics()).data).includes('gh:'))
 assert.ok(!JSON.stringify((await f.metrics()).data).includes('int main'))
 const before=f.db.prepare('SELECT id,user_id,created_at FROM judge_submissions ORDER BY created_at,id').all(),owner=new Map(before.map(r=>[r.id,r.user_id]))
 const oldest=before[0]
 const claims=await Promise.all(ids.map(id=>f.claim(id)))
 requireStatus(claims,200)
 const jobs=claims.map(r=>r.data.job)
 assert.equal(new Set(jobs.map(r=>r.submissionId)).size,ids.length)
 assert.equal(new Set(jobs.map(r=>owner.get(r.submissionId))).size,ids.length)
 assert.equal((await f.claim(ids[0])).data.job,null)
 // Exercise the FIFO oldest submission, regardless of concurrent response ordering.
 const originalIndex=jobs.findIndex(job=>job.submissionId===oldest.id)
 assert.notEqual(originalIndex,-1,'the oldest eligible submission must have been claimed')
 const a=jobs[originalIndex],originalRunner=ids[originalIndex]
 // Explicitly reproduce a delay beyond the old one-second assumption.
 now+=2500
 assert.ok(now-oldest.created_at>1000)
 // Only expire the lease: never rewrite the original submission's timestamp.
 f.db.prepare('UPDATE judge_submissions SET lease_until=? WHERE id=?').run(now-1,a.submissionId)
 assert.equal((await f.heartbeat('replacement')).status,200)
 const replacement=await f.claim('replacement')
 assert.equal(replacement.status,200,JSON.stringify(replacement.data))
 const b=replacement.data.job
 assert.ok(b,'replacement must reclaim an eligible job')
 assert.equal(b.submissionId,a.submissionId)
 assert.notEqual(b.leaseId,a.leaseId)
 assert.equal((await f.finish(originalRunner,a)).status,409)
 assert.equal((await f.finish('replacement',b)).status,200)
 assert.equal((await f.finish('replacement',b)).status,200)
 const recovered=f.db.prepare('SELECT created_at,attempts,status FROM judge_submissions WHERE id=?').get(a.submissionId)
 assert.equal(recovered.created_at,oldest.created_at)
 assert.equal(recovered.attempts,2)
 assert.equal(recovered.status,'accepted')
 requireStatus(await Promise.all(ids.map((id,i)=>({id,job:jobs[i],i})).filter(x=>x.i!==originalIndex).map(({id,job})=>f.finish(id,job))),200)
 const own=await f.history(0),other=await f.request(base+'/submissions/'+first[0].data.submission.id,'GET',undefined,1)
 assert.equal(own.status,200);assert.equal(other.status,404)
 assert.ok(!JSON.stringify(own.data).includes('source'))
 assert.equal((await f.metrics()).data.retained,600)
 // Drain all 600; no duplicate claims and no history lost.
 let drained=jobs.length
 for(;;){
  const batch=await Promise.all(ids.map(id=>f.claim(id)))
  requireStatus(batch,200)
  const pairs=batch.map((r,i)=>[ids[i],r.data.job]).filter(([,job])=>job)
  if(!pairs.length)break
  assert.equal(new Set(pairs.map(([,j])=>owner.get(j.submissionId))).size,pairs.length)
  requireStatus(await Promise.all(pairs.map(([id,j])=>f.finish(id,j))),200)
  drained+=pairs.length
 }
 assert.equal(drained,600)
 assert.deepEqual(f.db.prepare("SELECT status,count(*) AS n FROM judge_submissions GROUP BY status").all().map(x=>({...x})),[{status:'accepted',n:600}])
 const m=(await f.metrics()).data
 assert.equal(m.queued,0);assert.equal(m.running,0);assert.equal(m.retained,600)
 assert.equal(m.oldestQueuedMs,null)
 t.diagnostic('600 synthetic jobs drained via 12 virtual runners; no Docker or live D1')
})
test('one user cannot occupy two live classroom slots; admission remains idempotent during overload',async t=>{
 const f=await fixture(t,2)
 await f.heartbeat('a');await f.heartbeat('b')
 const p=payload(),dup=await Promise.all([f.submit(0,p),f.submit(0,p),f.submit(0,p)])
 assert.equal(dup.filter(r=>r.status===201).length,1);assert.equal(new Set(dup.map(r=>r.data.submission.id)).size,1)
 requireStatus(await Promise.all([f.submit(0),f.submit(0)]),201)
 assert.equal((await f.submit(0)).status,429)
 const a=(await f.claim('a')).data.job
 assert.ok(a)
 assert.equal((await f.claim('b')).data.job,null)
 const other=await f.submit(1)
 const b=(await f.claim('b')).data.job
 assert.equal(b.submissionId,other.data.submission.id)
 assert.equal((await f.request(base+'/submissions/'+a.submissionId+'/cancel','POST',undefined,0)).status,200)
 assert.equal((await f.metrics()).data.heldCancelled,1)
 assert.equal((await f.claim('a')).data.job,null)
 assert.equal((await f.finish('b',b)).status,200)
 assert.equal((await f.claim('b')).data.job,null)
 // A receipt bearing the wrong lease must not free the physical slot.
 assert.equal((await f.finish('a',{...a,leaseId:randomUUID()})).status,409)
 assert.equal((await f.metrics()).data.heldCancelled,1)
 assert.equal((await f.finish('a',a)).status,409)
 assert.equal((await f.metrics()).data.heldCancelled,0)
 const next=(await f.claim('b')).data.job
 assert.ok(next)
 assert.equal((await f.request(base+'/submissions/'+next.submissionId+'/cancel','POST',undefined,0)).status,200)
 f.db.prepare('UPDATE judge_submissions SET lease_until=? WHERE id=?').run(Date.now()-1,next.submissionId)
 assert.ok((await f.claim('a')).data.job)
 assert.equal((await f.metrics()).data.heldCancelled,0)
 assert.equal((await f.finish('b',next)).status,409)
})
test('6000 daily submissions from 300 learners, with rolling rate, retained budget, and immutable history',async t=>{
 let now=Date.now()
 t.mock.method(Date,'now',()=>now)
 const f=await fixture(t,300),ids=Array.from({length:12},(_,i)=>'day-'+i)
 const start=performance.now()
 for(let round=0;round<20;round++){
  now+=61000
  requireStatus(await Promise.all(ids.map(id=>f.heartbeat(id))),200)
  const admitted=await Promise.all(Array.from({length:300},(_,i)=>f.submit(i)))
  requireStatus(admitted,201)
  for(let i=0;i<300;i+=ids.length){
   const claims=await Promise.all(ids.map(id=>f.claim(id)))
   requireStatus(claims,200)
   assert.equal(claims.filter(r=>r.data.job).length,ids.length)
   requireStatus(await Promise.all(claims.map((r,i)=>f.finish(ids[i],r.data.job))),200)
  }
 }
 const m=(await f.metrics()).data
 assert.equal(m.retained,6000);assert.equal(m.queued,0);assert.equal(m.running,0)
 assert.equal(m.recent24h.find(r=>r.status==='accepted').count,6000)
 assert.equal((await f.history(123)).data.submissions.length,20)
 const insert=f.db.prepare("INSERT INTO judge_submissions(id,user_id,request_id,problem_id,suite_version,suite_digest,language,source,source_hash,status,created_at,updated_at,total_cases) VALUES(?,?,?,?,?,?,'cpp20','x','hash','cancelled',?,?,?)")
 f.db.exec('BEGIN')
 for(let i=6000;i<classroomLimits.globalPerDay;i++)insert.run(randomUUID(),'gh:300',randomUUID(),registry[0].problemId,registry[0].version,registry[0].digest,now,now,12)
 f.db.exec('COMMIT')
 assert.equal((await f.submit(0)).status,429)
 assert.equal((await f.metrics()).data.retained,classroomLimits.globalPerDay)
 // Age records beyond the rolling day, but don't delete them.
 now+=86400001
 f.db.prepare('UPDATE sessions SET expires_at=?').run(now+600000)
 await f.heartbeat(ids[0])
 assert.equal((await f.submit(0)).status,201)
 assert.equal((await f.metrics()).data.retained,classroomLimits.globalPerDay+1)
 t.diagnostic('6000 admitted/claimed/completed through real API handlers in '+Math.round(performance.now()-start)+' ms; simulated clock and execution, not a throughput benchmark')
})
