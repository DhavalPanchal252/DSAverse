import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {randomBytes,randomUUID,createHash} from 'node:crypto'
import {registryKey} from '../../apps/api/src/judge/registry.ts'
import {databaseAdapter} from '../judge-live/local-api.mjs'
import {classroomLimits as L} from '../../apps/api/src/judge/releases.ts'
import {argumentsFor,config,validateReport,fetchReport} from './archive.mjs'
import {validateReport as validateStatus} from '../judge-operations/ops.mjs'
registerHooks({resolve(s,c,next){if(c.parentURL?.endsWith('/account.ts')&&s==='./allowed-rows')return next(s+'.ts',c);return next(s,c)}})
const {accountApi}=await import('../../apps/api/src/account.ts')
const origin='http://localhost:5173',DAY=86400000,token=()=>randomBytes(32).toString('base64url'),hash=s=>createHash('sha256').update(s).digest('hex')
const migrations=['0001_accounts_progress.sql','0002_workspace_sync.sql','0003_judge_submissions.sql','0004_judge_release_sets.sql','0005_judge_capacity.sql','0006_judge_operations.sql','0007_judge_source_archive.sql']
const sql=name=>readFileSync(new URL('../../apps/api/migrations/'+name,import.meta.url),'utf8')
const registry=[{problemId:'array-sum',version:'private-v1-'+'1'.repeat(24),digest:'a'.repeat(64),totalCases:12}]
class MemoryBucket{
 objects=new Map();failPut=false;failRead=false;corruptRead=false;onPut=null;onGet=null
 async put(k,bytes,opts){
  assert.equal(opts.onlyIf.get('If-None-Match'),'*')
  if(this.failPut)throw Error('put failure')
  if(this.objects.has(k))return null
  this.objects.set(k,Buffer.from(bytes));await this.onPut?.(k)
  return {key:k}
 }
 async get(k){
  if(this.failRead)throw Error('get failure')
  const value=this.objects.get(k);if(!value)return null
  const bytes=Buffer.from(value);if(this.corruptRead)bytes[15]^=1
  await this.onGet?.(k)
  return {size:bytes.length,arrayBuffer:async()=>Uint8Array.from(bytes).buffer}
 }
}
async function fixture(t,{migration=true}={}){
 const now=Date.now();t.mock.method(Date,'now',()=>now)
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());db.exec('PRAGMA foreign_keys=ON;'+migrations.slice(0,migration?7:6).map(sql).join('\n'))
 const bucket=new MemoryBucket(),archiveToken=token(),runner=token(),ops=token(),sessions=[token(),token()]
 const env={DB:databaseAdapter(db),APP_ORIGIN:origin,JUDGE_SOURCE_ARCHIVE:bucket,JUDGE_ARCHIVE_TOKEN:archiveToken,JUDGE_ARCHIVE_KEY:randomBytes(32).toString('hex'),JUDGE_OPERATIONS_TOKEN:ops,JUDGE_RUNNER_TOKEN:runner,JUDGE_ENABLED:'true',JUDGE_MODE:'private-preview',JUDGE_PRIVATE_REGISTRY_KEY:await registryKey(registry),JUDGE_CAPACITY_PROFILE:'classroom'}
 for(let i=0;i<2;i++){const u='gh:'+(i+1),h=createHash('sha256').update(sessions[i]).digest('base64url');db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').run(u,String(i+1),'synthetic',1,1);db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(h,u,now+DAY)}
 db.exec("INSERT INTO roadmap_progress VALUES('gh:1','row',1,1,'private-note',1); INSERT INTO workspace_clock VALUES('gh:1',4); INSERT INTO workspace_items VALUES('gh:1','draft:array-sum',4,'\"private-draft\"',NULL,NULL)")
 const fetcher=(url,opts)=>accountApi(new Request(url,opts),env)
 const request=async(path,body,auth=archiveToken,method='POST',otherOrigin=origin)=>{
  const headers=typeof auth==='number'?{Cookie:'dsaverse_session='+sessions[auth],'X-DSAverse-User':'gh:'+(auth+1),Origin:origin}:auth?{Authorization:'Bearer '+auth}:{}
  if(body!==undefined)headers['Content-Type']='application/json'
  const res=await fetcher(otherOrigin+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)})
  return {status:res.status,data:await res.json()}
 }
 const call=(action,body,auth=archiveToken)=>request('/api/judge/archive/'+action,body,auth)
 const insert=db.prepare("INSERT INTO judge_submissions(id,user_id,request_id,problem_id,suite_version,suite_digest,language,source,source_hash,status,created_at,updated_at,attempts,runner_id,lease_id,lease_until,total_cases,passed_cases,time_ms,finished_lease) VALUES(?,?,?,?,?,?,'cpp20',?,?,?,?,?,?,?,?,?,12,?,?,?)")
 const row=({source='// private-code\nint main(){}\n',user='gh:1',status='accepted',created=now-20*DAY,updated=created,attempts=1,runnerId='old',lease=null,until=null,sourceHash=hash(source),id=randomUUID(),requestId=randomUUID()}={})=>{
  insert.run(id,user,requestId,'array-sum',registry[0].version,registry[0].digest,source,sourceHash,status,created,updated,attempts,runnerId,lease,until,status==='accepted'?12:null,status==='accepted'?10:null,status==='accepted'?randomUUID():null);return id
 }
 const get=id=>db.prepare('SELECT * FROM judge_submissions WHERE id=?').get(id)
 const snap=()=>['users','sessions','roadmap_progress','workspace_clock','workspace_items','judge_submissions','judge_capacity_totals','judge_runners','judge_release_catalog'].map(n=>db.prepare('SELECT * FROM '+n+' ORDER BY rowid').all())
 const apply=(days=14,limit=5)=>call('apply',{reviewDays:days,limit,confirm:'archive-verified-source-only'})
 const restore=id=>call('restore',{id,confirm:'restore-verified-source-only'})
 const plan=(days=14)=>call('plan',{reviewDays:days})
 const heartbeat=()=>request('/api/judge/runner/heartbeat',{runnerId:'fresh',suites:registry},runner)
 const submit=(requestId=randomUUID(),source='int main(){}',user=0)=>request('/api/judge/submissions',{requestId,problemId:'array-sum',language:'cpp20',source},user)
 const detail=(id,user=0)=>request('/api/judge/submissions/'+id,undefined,user,'GET')
 const recover=(id,user=0)=>request('/api/judge/submissions/request/'+id,undefined,user,'GET')
 return {db,now,env,bucket,archiveToken,runner,ops,request,call,row,get,snap,apply,restore,plan,heartbeat,submit,detail,recover,fetcher}
}
const protectedFields=r=>{const {source,archive_key,archived_at,...rest}=r;return rest}
const responseStatus=async(result,code)=>{const r=await result;assert.equal(r.status,code,JSON.stringify(r.data));return r}
test('007 migration is additive, preserves all existing receipt and learning data; trigger rejects invalid pointer transitions',async t=>{
 const f=await fixture(t,{migration:false}),id=f.row(),before=f.get(id),snap=f.snap().slice(0,5)
 f.db.exec(sql(migrations.at(-1)))
 assert.deepEqual(protectedFields(f.get(id)),Object.fromEntries(Object.entries(before).filter(([k])=>k!=='source')))
 assert.equal(f.get(id).source,before.source);assert.equal(f.get(id).archive_key,null);assert.deepEqual(f.snap().slice(0,5),snap)
 assert.throws(()=>f.db.prepare("UPDATE judge_submissions SET archive_key='x',archived_at=1 WHERE id=?").run(id))
 assert.equal(f.db.prepare('SELECT archived FROM judge_archive_totals').get().archived,0)
})
test('separate archive authorization, mutation opt-ins, strict bounds, old schema fail closed and default admission unaffected',async t=>{
 const f=await fixture(t)
 await responseStatus(f.call('plan',{reviewDays:14},f.runner),401)
 await responseStatus(f.call('plan',{reviewDays:14},f.ops),401)
 await responseStatus(f.call('plan',{reviewDays:14},0),401)
 await responseStatus(f.request('/api/judge/archive/plan',{reviewDays:14},f.archiveToken,'POST','http://example.test'),401)
 await responseStatus(f.call('plan',{reviewDays:6}),400)
 await responseStatus(f.call('apply',{reviewDays:14,limit:6,confirm:'archive-verified-source-only'}),400)
 await responseStatus(f.call('apply',{reviewDays:14,limit:1,confirm:'wrong'}),400)
 await responseStatus(f.apply(),403)
 await responseStatus(f.restore(randomUUID()),403)
 f.env.JUDGE_ARCHIVE_TOKEN=f.ops
 await responseStatus(f.call('plan',{reviewDays:14},f.ops),503)
 f.env.JUDGE_ARCHIVE_TOKEN=f.archiveToken
 delete f.env.JUDGE_SOURCE_ARCHIVE
 assert.equal((await f.plan()).data.storageConfigured,false)
 f.env.JUDGE_ARCHIVE_RECLAIM='true';await responseStatus(f.apply(),503)
 assert.equal((await f.heartbeat()).status,200);assert.equal((await f.submit()).status,201)
 f.env.JUDGE_ARCHIVE_CAPACITY='true';await responseStatus(f.submit(),503)
})
test('verified archive exact UTF-8/BOM/newlines; preserves receipt and learning data, list privacy, same-request recovery and conflict handling',async t=>{
 const f=await fixture(t),source='\uFEFF// private-source λ 😀\r\nint main(){}  \n',id=f.row({source}),before=f.get(id),state=f.snap().slice(0,5)
 f.env.JUDGE_ARCHIVE_RECLAIM='true'
 const plan=await responseStatus(f.plan(),200);validateReport('plan',plan.data);assert.equal(plan.data.eligible,1);assert.equal(plan.data.hot,1);assert.equal(plan.data.capacityExpanded,false)
 const archived=await responseStatus(f.apply(),200);validateReport('apply',archived.data);assert.equal(archived.data.archived,1)
 const after=f.get(id);assert.equal(after.source,'');assert.ok(after.archive_key);assert.deepEqual(protectedFields(after),protectedFields(before));assert.deepEqual(f.snap().slice(0,5),state)
 assert.equal(f.bucket.objects.size,1);assert.ok(![...f.bucket.objects.values()][0].includes(Buffer.from('private-source')))
 assert.equal((await f.plan()).data.hot,0);assert.equal((await f.plan()).data.receipts,1);assert.equal((await f.plan()).data.eligible,0)
 assert.equal((await responseStatus(f.detail(id),200)).data.submission.source,source)
 assert.equal((await responseStatus(f.recover(before.request_id),200)).data.submission.source,source)
 assert.equal((await responseStatus(f.submit(before.request_id,source),200)).data.submission.id,id)
 await responseStatus(f.submit(before.request_id,'different source'),409)
 await responseStatus(f.detail(id,1),404);await responseStatus(f.recover(before.request_id,1),404)
 const list=await responseStatus(f.request('/api/judge/submissions',undefined,0,'GET'),200)
 assert.equal(list.data.submissions[0].id,id);assert.ok(!JSON.stringify(list.data).includes('source'));assert.ok(!JSON.stringify(list.data).includes(after.archive_key))
 const review=await responseStatus(f.request('/api/judge/ops/retention',{reviewDays:14},f.ops),200)
 assert.equal(review.data.eligible,0)
 assert.equal((await f.apply()).data.attempted,0)
 // Reads keep working after writes are disabled, and history remains account-scoped.
 f.env.JUDGE_ARCHIVE_RECLAIM='false';assert.equal((await responseStatus(f.detail(id),200)).data.submission.source,source)
})
test('archive excludes recent creation/update, active jobs, held cancellations; bounded batch and integrity failure never clear source',async t=>{
 const f=await fixture(t),old=f.now-14*DAY
 const ids=[f.row({created:old,updated:old}),f.row({created:old,updated:old}),f.row({created:old,updated:old})]
 const excluded=[f.row({created:old+1}),f.row({created:old,updated:old+1}),f.row({status:'queued'}),f.row({status:'running',lease:randomUUID(),until:f.now+1}),f.row({status:'cancelled',lease:randomUUID(),until:f.now-1})]
 f.env.JUDGE_ARCHIVE_RECLAIM='true'
 assert.equal((await f.plan()).data.eligible,3)
 const first=await f.apply(14,1);assert.equal(first.data.archived,1)
 const second=await f.apply(14,5);assert.equal(second.data.archived,2)
 for(const id of ids)assert.equal(f.get(id).source,'')
 for(const id of excluded)assert.notEqual(f.get(id).source,'')
 const invalid=f.row({created:old-1,sourceHash:'1'.repeat(64)})
 const r=await f.apply();assert.equal(r.data.failed,1);assert.notEqual(f.get(invalid).source,'')
})
test('failed upload, failed or tampered readback, and D1 CAS failure preserve hot source; no destructive compensation',async t=>{
 const f=await fixture(t),id=f.row(),before=f.get(id)
 f.env.JUDGE_ARCHIVE_RECLAIM='true'
 f.bucket.failPut=true;assert.equal((await f.apply()).data.failed,1);assert.deepEqual(f.get(id),before)
 f.bucket.failPut=false;f.bucket.failRead=true;assert.equal((await f.apply()).data.failed,1);assert.deepEqual(f.get(id),before)
 f.bucket.failRead=false;f.bucket.corruptRead=true;assert.equal((await f.apply()).data.failed,1);assert.deepEqual(f.get(id),before)
 f.bucket.corruptRead=false
 f.db.exec("CREATE TRIGGER synthetic_archive_failure BEFORE UPDATE OF archive_key ON judge_submissions WHEN NEW.archive_key IS NOT NULL BEGIN SELECT RAISE(ABORT,'synthetic failure'); END")
 assert.equal((await f.apply()).data.uncertain,1);assert.deepEqual(f.get(id),before)
 assert.equal(f.bucket.objects.size,3)
 f.db.exec('DROP TRIGGER synthetic_archive_failure')
 assert.equal((await f.apply()).data.archived,1)
})
test('concurrent apply only compacts once; concurrent receipt mutation invalidates CAS, preserves source',async t=>{
 const f=await fixture(t),id=f.row()
 f.env.JUDGE_ARCHIVE_RECLAIM='true'
 const [a,b]=await Promise.all([f.apply(14,1),f.apply(14,1)])
 assert.equal(a.data.archived+b.data.archived,1)
 assert.equal((await f.plan()).data.archived,1)
 const fresh=f.row()
 f.bucket.onGet=()=>{f.db.prepare('UPDATE judge_submissions SET updated_at=? WHERE id=?').run(f.now,fresh);f.bucket.onGet=null}
 const r=await f.apply();assert.equal(r.data.skipped,1);assert.notEqual(f.get(fresh).source,'')
 assert.equal(f.get(id).source,'')
})
test('tampering, swapped envelopes, missing object or wrong key fail closed without replacing receipts; verify pagination and restore exact source',async t=>{
 const f=await fixture(t),a=f.row({source:'private source A'}),b=f.row({source:'private source B'}),original=f.get(a)
 f.env.JUDGE_ARCHIVE_RECLAIM='true';f.env.JUDGE_ARCHIVE_RESTORE='true'
 assert.equal((await f.apply()).data.archived,2)
 const ka=f.get(a).archive_key,kb=f.get(b).archive_key,objectA=f.bucket.objects.get(ka),objectB=f.bucket.objects.get(kb)
 f.bucket.objects.set(ka,objectB)
 await responseStatus(f.detail(a),503);await responseStatus(f.restore(a),503)
 const v=await responseStatus(f.call('verify',{after:null,limit:10}),200);assert.equal(v.data.failed,1)
 f.bucket.objects.set(ka,objectA);const key=f.env.JUDGE_ARCHIVE_KEY;f.env.JUDGE_ARCHIVE_KEY=randomBytes(32).toString('hex')
 await responseStatus(f.detail(a),503);f.env.JUDGE_ARCHIVE_KEY=key
 f.bucket.objects.delete(ka);await responseStatus(f.detail(a),503);f.bucket.objects.set(ka,objectA)
 const first=await responseStatus(f.call('verify',{after:null,limit:1}),200);validateReport('verify',first.data);assert.equal(first.data.verified,1);assert.ok(first.data.next)
 const next=await responseStatus(f.call('verify',{after:first.data.next,limit:1}),200);assert.equal(next.data.verified,1);assert.equal(next.data.next,null)
 const restored=await responseStatus(f.restore(a),200);assert.equal(restored.data.result,'restored')
 assert.deepEqual(protectedFields(f.get(a)),protectedFields(original));assert.equal(f.get(a).source,original.source);assert.equal(f.get(a).archive_key,null);assert.ok(f.bucket.objects.has(ka))
 assert.equal((await f.restore(a)).data.result,'already-hot');assert.equal((await f.plan()).data.receipts,2);assert.equal((await f.plan()).data.hot,1)
})
test('opt-in classroom capacity enforces hot, daily, active and hard receipt limits; actual compaction frees one hot slot',async t=>{
 const f=await fixture(t),old=f.row({created:f.now-30*DAY}),source=f.get(old).source
 f.env.JUDGE_ARCHIVE_CAPACITY='true';f.env.JUDGE_ARCHIVE_RECLAIM='true';f.env.JUDGE_ARCHIVE_RESTORE='true';assert.equal((await f.heartbeat()).status,200)
 // Actual 3,000 hot receipts for one learner, old enough not to hit daily quota.
 f.db.prepare("WITH RECURSIVE seq(x) AS (VALUES(1) UNION ALL SELECT x+1 FROM seq WHERE x<?) INSERT INTO judge_submissions(id,user_id,request_id,problem_id,suite_version,suite_digest,language,source,source_hash,status,created_at,updated_at,total_cases) SELECT 'synthetic-'||x,'gh:1','request-'||x,'array-sum',?,'digest','cpp20','x','hash','accepted',?,?,12 FROM seq").run(L.history-1,registry[0].version,f.now-20*DAY,f.now-20*DAY)
 assert.equal((await f.plan()).data.hot,L.history)
 await responseStatus(f.submit(),429)
 assert.equal((await f.apply(14,1)).data.archived,1)
 const submitted=await responseStatus(f.submit(),201);assert.equal((await f.plan()).data.hot,L.history);assert.equal((await f.plan()).data.receipts,L.history+1)
 assert.equal((await f.restore(old)).data.result,'blocked-or-conflict');assert.equal((await f.detail(old)).data.submission.source,source)
 await responseStatus(f.submit(),429)
 assert.equal((await f.request('/api/judge/submissions/'+submitted.data.submission.id+'/cancel',{},0)).status,200)
 await responseStatus(f.submit(),429) // cancellation remains hot
 // Counter-only synthetic boundary probe exercises the global gate without inserting 480k records.
 // The original-row tests above and migration triggers separately verify exact counting.
 const actual=f.db.prepare('SELECT retained FROM judge_capacity_totals').get().retained
 f.db.prepare('UPDATE judge_capacity_totals SET retained=?').run(L.globalHistory+1)
 const status=await responseStatus(f.request('/api/judge/ops/status',{},f.ops),200);validateStatus('status',status.data);assert.equal(status.data.sourceCapacity.hot,L.globalHistory);assert.ok(status.data.alerts.includes('hot-limit'))
 await responseStatus(f.submit(randomUUID(),'int main(){}',1),429)
 f.db.prepare('UPDATE judge_archive_totals SET archived=?').run(L.globalHistory+1)
 f.db.prepare('UPDATE judge_capacity_totals SET retained=?').run(L.globalHistory*4)
 await responseStatus(f.submit(randomUUID(),'int main(){}',1),429)
 f.db.prepare('UPDATE judge_capacity_totals SET retained=?').run(actual)
 f.db.prepare('UPDATE judge_archive_totals SET archived=1').run()
 f.env.JUDGE_ARCHIVE_CAPACITY='false'
 await responseStatus(f.submit(),429)
})
test('archive schema missing fails closed for archive routes and expanded capacity, legacy receipts still accessible',async t=>{
 const f=await fixture(t,{migration:false}),id=f.row()
 await responseStatus(f.plan(),503)
 assert.equal((await responseStatus(f.detail(id),200)).data.submission.source,f.get(id).source)
 assert.equal((await f.heartbeat()).status,200)
 await responseStatus(f.submit(),201)
 f.env.JUDGE_ARCHIVE_CAPACITY='true'
 await responseStatus(f.submit(),503)
 const availability=await f.request('/api/judge/problems',undefined,0,'GET');assert.equal(availability.data.ready,false)
})
test('CLI validates explicit confirmation, bounds, private credentials, sanitized responses and no redirects',async t=>{
 const f=await fixture(t)
 assert.deepEqual(argumentsFor(['plan']),{action:'plan',payload:{reviewDays:14}})
 assert.throws(()=>argumentsFor(['apply','14','5']))
 assert.throws(()=>argumentsFor(['apply','14','6','--confirm-verified-source-only']))
 assert.throws(()=>argumentsFor(['restore',randomUUID()]))
 assert.throws(()=>config({DSAVERSE_JUDGE_URL:'http://example.com',JUDGE_ARCHIVE_TOKEN:f.archiveToken}))
 assert.throws(()=>config({DSAVERSE_JUDGE_URL:origin,JUDGE_ARCHIVE_TOKEN:f.ops,JUDGE_OPERATIONS_TOKEN:f.ops}))
 const cfg=config({DSAVERSE_JUDGE_URL:origin,JUDGE_ARCHIVE_TOKEN:f.archiveToken})
 const plan=await fetchReport(cfg,'plan',{reviewDays:14},(url,opts)=>{assert.equal(opts.redirect,'error');return f.fetcher(url,opts)})
 assert.equal(plan.mode,'archive-plan')
 assert.throws(()=>validateReport('plan',{...plan,source:'private-source'}))
 await assert.rejects(()=>fetchReport(cfg,'plan',{},async()=>new Response('x'.repeat(9000))))
})
