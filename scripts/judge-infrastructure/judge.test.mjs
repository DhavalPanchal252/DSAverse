import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {DatabaseSync} from 'node:sqlite'
registerHooks({resolve(s,c,next){if(c.parentURL?.endsWith('/account.ts')&&s==='./allowed-rows')return next(s+'.ts',c);return next(s,c)}})
const {accountApi}=await import('../../apps/api/src/account.ts')
const {releases,limits}=await import('../../apps/api/src/judge/releases.ts')
const origin='http://localhost:5173',base='/api/judge',token='a'.repeat(43),runnerId='runner-test'
class D1{
 constructor(){this.db=new DatabaseSync(':memory:');this.db.exec('PRAGMA foreign_keys=ON;'+['0001_accounts_progress.sql','0002_workspace_sync.sql','0003_judge_submissions.sql','0004_judge_release_sets.sql','0005_judge_capacity.sql'].map(f=>readFileSync(new URL('../../apps/api/migrations/'+f,import.meta.url),'utf8')).join('\n'))}
 prepare(query){const db=this.db;return new class{params=[];bind(...v){this.params=v;return this}async first(){return db.prepare(query).get(...this.params)??null}async all(){return {results:db.prepare(query).all(...this.params)}}async run(){return db.prepare(query).run(...this.params)}}}
 async batch(stmts){this.db.exec('BEGIN');try{const out=[];for(const stmt of stmts)out.push(await stmt.run());this.db.exec('COMMIT');return out}catch(e){this.db.exec('ROLLBACK');throw e}}
}
async function fixture(){
 const DB=new D1(),env={DB,APP_ORIGIN:origin,JUDGE_ENABLED:'true',JUDGE_RUNNER_TOKEN:token},tokens={}
 for(const id of [1,2]){
  const uid='gh:'+id,t=Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url')
  tokens[uid]=t
  const hash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t))).toString('base64url')
  DB.db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').run(uid,String(id),'student'+id,1,1)
  DB.db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(hash,uid,Date.now()+600000)
 }
 const req=async(path,method='GET',body,uid='gh:1',headers={})=>{
  const response=await accountApi(new Request(origin+base+path,{method,headers:{Origin:origin,...uid?{Cookie:'dsaverse_session='+tokens[uid],'X-DSAverse-User':uid}:{},...body!==undefined?{'Content-Type':'application/json'}:{},...headers},body:body===undefined?undefined:JSON.stringify(body)}),env)
  return {status:response.status,data:await response.json(),headers:response.headers}
 }
 const runner=(path,body,auth=token)=>req('/runner/'+path,'POST',body,null,{Authorization:'Bearer '+auth})
 const heartbeat=()=>runner('heartbeat',{runnerId,suites:releases})
 const claim=(id=runnerId)=>runner('claim',{runnerId:id})
 const payload=(extra={})=>({requestId:crypto.randomUUID(),problemId:'array-sum',language:'cpp20',source:'int main(){}',...extra})
 const submit=(p=payload(),uid='gh:1')=>req('/submissions','POST',p,uid)
 const finish=(job,extra={})=>runner('finish',{runnerId,submissionId:job.submissionId,leaseId:job.leaseId,verdict:'accepted',passedCases:7,totalCases:7,timeMs:12,...extra})
 return {DB,env,req,runner,heartbeat,claim,payload,submit,finish}
}
test('disabled and unavailable readiness, invalid heartbeat, runner auth, user CSRF and account matching',async()=>{
 const f=await fixture()
 assert.equal((await f.req('/problems','GET',undefined,null)).status,401)
 assert.equal((await f.req('/submissions','POST',f.payload(),'gh:1',{Origin:'https://other.example'})).status,403)
 assert.equal((await f.req('/problems','GET',undefined,'gh:1',{'X-DSAverse-User':'gh:2'})).status,409)
 f.env.JUDGE_ENABLED='false'
 assert.equal((await f.req('/problems')).data.enabled,false)
 assert.equal((await f.submit()).status,503)
 f.env.JUDGE_ENABLED='true'
 assert.equal((await f.submit()).status,503)
 assert.equal((await f.claim()).status,409)
 assert.equal((await f.runner('heartbeat',{runnerId,suites:releases},'b'.repeat(43))).status,401)
 assert.equal((await f.req('/runner/claim','POST',{runnerId})).status,401)
 assert.equal((await f.runner('heartbeat',{runnerId,suites:[{...releases[0],digest:'wrong'}]})).status,409)
 assert.equal((await f.heartbeat()).status,200)
 assert.equal((await f.req('/problems')).data.ready,true)
 f.DB.db.prepare('UPDATE judge_runners SET last_seen=?').run(Date.now()-limits.heartbeatMs-1)
 assert.equal((await f.req('/problems')).data.ready,false)
})
test('strict payload, no injection or private data, idempotence even offline, ownership and history',async()=>{
 const f=await fixture();await f.heartbeat()
 for(const p of [f.payload({source:' '}),f.payload({source:'a'.repeat(32769)}),f.payload({source:'漢'.repeat(11000)}),f.payload({language:'python'}),f.payload({requestId:'x'}),f.payload({expected:'1'}),f.payload({source:'\0'})])assert.equal((await f.submit(p)).status,400)
 assert.equal((await f.submit(f.payload({problemId:'binary-search'}))).status,422)
 const p=f.payload(),r=await f.submit(p),id=r.data.submission.id
 assert.equal(r.status,201);assert.equal(r.data.submission.source,p.source);assert.equal(r.data.submission.status,'queued')
 assert.equal(r.headers.get('Cache-Control'),'no-store')
 f.env.JUDGE_ENABLED='false'
 assert.equal((await f.submit(p)).data.submission.id,id)
 assert.equal((await f.submit({...p,source:'different'})).status,409)
 assert.equal((await f.req('/submissions/'+id,'GET',undefined,'gh:2')).status,404)
 assert.equal((await f.req('/submissions/'+id+'/cancel','POST',undefined,'gh:2')).status,404)
 assert.equal((await f.req('/submissions','GET',undefined,'gh:2')).data.submissions.length,0)
 const list=(await f.req('/submissions')).data.submissions
 assert.equal(list.length,1);assert.equal('source' in list[0],false)
 assert.equal('suiteDigest' in list[0],false);assert.equal('leaseId' in list[0],false)
 assert.equal((await f.req('/submissions?before=bad')).status,400)
})
test('atomic duplicate/rate/active quotas and independent accounts',async()=>{
 const f=await fixture();await f.heartbeat()
 const p=f.payload()
 const duplicates=await Promise.all(Array.from({length:8},()=>f.submit(p)))
 assert.equal(new Set(duplicates.map(x=>x.data.submission.id)).size,1)
 assert.equal(duplicates.filter(x=>x.status===201).length,1)
 const r=await Promise.all(Array.from({length:8},()=>f.submit()))
 assert.equal(r.filter(x=>x.status===201).length,2)
 assert.equal(r.filter(x=>x.status===429).length,6)
 assert.equal((await f.submit(f.payload(),'gh:2')).status,201)
 const ids=(await f.req('/submissions')).data.submissions.map(x=>x.id)
 for(const id of ids)assert.equal((await f.req('/submissions/'+id+'/cancel','POST')).status,200)
 for(let i=0;i<7;i++){const a=await f.submit();assert.equal(a.status,201);await f.req('/submissions/'+a.data.submission.id+'/cancel','POST')}
 assert.equal((await f.submit()).status,429)
})
test('lease lifecycle, one claim per runner, validated verdict, duplicate receipt, terminal immutability',async()=>{
 const f=await fixture();await f.heartbeat()
 const r=await f.submit(),id=r.data.submission.id
 const claims=await Promise.all([f.claim(),f.claim()])
 const job=claims.find(x=>x.data.job).data.job
 assert.equal(claims.filter(x=>x.data.job).length,1)
 assert.equal((await f.req('/submissions/'+id)).data.submission.status,'running')
 for(const extra of [{passedCases:6},{totalCases:9,passedCases:9},{verdict:'wrong-answer'},{timeMs:-1},{verdict:'compile-error',passedCases:1},{verdict:'accepted',output:'private'}])assert.ok([400,409].includes((await f.finish(job,extra)).status))
 assert.equal((await f.finish(job,{leaseId:crypto.randomUUID()})).status,409)
 assert.equal((await f.finish(job)).status,200)
 assert.equal((await f.finish(job)).status,200)
 assert.equal((await f.finish(job,{timeMs:13})).status,409)
 assert.equal((await f.req('/submissions/'+id+'/cancel','POST')).status,409)
 const detail=(await f.req('/submissions/'+id)).data.submission
 assert.equal(detail.status,'accepted');assert.equal(detail.verification,'pilot');assert.equal(detail.passedCases,7)
 assert.equal('leaseId' in detail,false);assert.equal('runnerId' in detail,false);assert.equal('expected' in detail,false)
 assert.equal(f.DB.db.prepare('SELECT count(*) AS n FROM roadmap_progress').get().n,0)
})
test('lease expiration, reclaims, stale receipt, cancellation and max retries',async()=>{
 const f=await fixture();await f.heartbeat()
 const id=(await f.submit()).data.submission.id
 const a=(await f.claim()).data.job
 f.DB.db.prepare('UPDATE judge_submissions SET lease_until=? WHERE id=?').run(Date.now()-1,id)
 assert.equal((await f.finish(a)).status,409)
 const b=(await f.claim()).data.job;assert.notEqual(b.leaseId,a.leaseId)
 assert.equal((await f.finish(a)).status,409)
 await f.req('/submissions/'+id+'/cancel','POST')
 assert.equal((await f.finish(b)).status,409)
 assert.equal((await f.req('/submissions/'+id)).data.submission.status,'cancelled')
 const second=(await f.submit()).data.submission.id
 for(let i=0;i<3;i++){assert.equal((await f.claim()).data.job.submissionId,second);f.DB.db.prepare('UPDATE judge_submissions SET lease_until=? WHERE id=?').run(Date.now()-1,second)}
 assert.equal((await f.claim()).data.job,null)
 assert.equal((await f.req('/submissions/'+second)).data.submission.status,'judge-error')
 const third=(await f.submit()).data.submission.id
 f.DB.db.prepare('UPDATE judge_submissions SET created_at=? WHERE id=?').run(Date.now()-limits.queueMs-1,third)
 assert.equal((await f.claim()).data.job,null)
 assert.equal((await f.req('/submissions/'+third)).data.submission.status,'judge-error')
})
test('keyset history returns no duplicates even with identical timestamps; retained states unchanged',async()=>{
 const f=await fixture();await f.heartbeat()
 for(let i=0;i<6;i++){const id=(await f.submit()).data.submission.id;await f.req('/submissions/'+id+'/cancel','POST');f.DB.db.prepare('UPDATE judge_submissions SET created_at=? WHERE id=?').run(100,id)}
 const row=f.DB.db.prepare('SELECT * FROM judge_submissions LIMIT 1').get()
 for(let i=0;i<16;i++)f.DB.db.prepare('INSERT INTO judge_submissions(id,user_id,request_id,problem_id,suite_version,suite_digest,language,source,source_hash,status,created_at,updated_at,total_cases) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)').run(crypto.randomUUID(),row.user_id,crypto.randomUUID(),row.problem_id,row.suite_version,row.suite_digest,row.language,row.source,row.source_hash,'cancelled',100,100,7)
 const first=(await f.req('/submissions')).data,second=(await f.req('/submissions?before='+first.next)).data
 assert.equal(first.submissions.length,20);assert.equal(second.submissions.length,2);assert.equal(second.next,null)
 assert.equal(new Set([...first.submissions,...second.submissions].map(x=>x.id)).size,22)
})
test('migration preserves existing sessions, notes, receipts and workspace content byte-for-byte',()=>{
 const db=new DatabaseSync(':memory:')
 const sql=name=>readFileSync(new URL('../../apps/api/migrations/'+name,import.meta.url),'utf8')
 db.exec('PRAGMA foreign_keys=ON;'+sql('0001_accounts_progress.sql')+sql('0002_workspace_sync.sql'))
 db.exec(`INSERT INTO users VALUES('gh:1','1','student',1,1);
 INSERT INTO sessions VALUES('session-hash','gh:1',100000000);
 INSERT INTO roadmap_progress VALUES('gh:1','row',1,1,'old note',1);
 UPDATE roadmap_progress SET note='new note',updated_at=2;
 INSERT INTO progress_receipts VALUES('gh:1','receipt',1);
 INSERT INTO workspace_clock VALUES('gh:1',12);
 INSERT INTO workspace_items VALUES('gh:1','draft:array-sum',12,'"private draft"',NULL,NULL);`)
 const names=['users','sessions','roadmap_progress','progress_receipts','workspace_clock','workspace_items','roadmap_note_versions']
 const snapshot=()=>names.map(t=>db.prepare('SELECT * FROM '+t).all())
 const before=snapshot();db.exec(sql('0003_judge_submissions.sql'))
 assert.deepEqual(snapshot(),before)
 assert.equal(db.prepare('SELECT count(*) AS n FROM judge_submissions').get().n,0)
 db.close()
})
test('global daily and retained-history budgets deny insertion without deleting any history',async()=>{
 const f=await fixture();await f.heartbeat()
 const db=f.DB.db
 const insert=db.prepare("INSERT INTO judge_submissions(id,user_id,request_id,problem_id,suite_version,suite_digest,language,source,source_hash,status,created_at,updated_at,total_cases) VALUES(?,?,?,?,?,?,?,?,?,'cancelled',?,?,7)")
 db.exec('BEGIN')
 const r=releases[0],now=Date.now()
 for(let i=0;i<limits.globalPerDay;i++)insert.run(crypto.randomUUID(),'gh:2',crypto.randomUUID(),r.problemId,r.version,r.digest,'cpp20','x','hash',now,now)
 db.exec('COMMIT')
 assert.equal((await f.submit()).status,429)
 db.prepare('UPDATE judge_submissions SET created_at=?').run(now-86400001)
 db.exec('BEGIN')
 for(let i=limits.globalPerDay;i<limits.globalHistory;i++)insert.run(crypto.randomUUID(),'gh:2',crypto.randomUUID(),r.problemId,r.version,r.digest,'cpp20','x','hash',now-86400001,now-86400001)
 db.exec('COMMIT')
 assert.equal((await f.submit()).status,429)
 assert.equal(db.prepare('SELECT count(*) AS n FROM judge_submissions').get().n,limits.globalHistory)
})

const {registryKey}=await import('../../apps/api/src/judge/registry.ts')
const releaseA={problemId:'array-sum',version:'private-v1-'+'1'.repeat(24),digest:'a'.repeat(64),totalCases:12}
const releaseB={problemId:'binary-search',version:'private-v1-'+'1'.repeat(24),digest:'b'.repeat(64),totalCases:10}
test('private release requires exact operator-pinned metadata; old pilot heartbeat cannot accept or claim jobs',async()=>{
 const f=await fixture();await f.heartbeat()
 const legacy=(await f.submit()).data.submission.id
 const registry=[releaseA,releaseB],key=await registryKey(registry)
 f.env.JUDGE_MODE='private-preview';f.env.JUDGE_PRIVATE_REGISTRY_KEY=key
 const status=(await f.req('/problems')).data
 assert.equal(status.verification,'private-preview');assert.equal(status.ready,false);assert.deepEqual(status.problems,[])
 assert.equal((await f.submit()).status,503)
 assert.equal((await f.claim()).status,409)
 assert.equal((await f.heartbeat()).status,409)
 for(const suites of [[releaseA],[releaseA,releaseA],[releaseA,{...releaseB,digest:'c'.repeat(64)}],[releaseA,{...releaseB,expected:'hidden'}],[releaseA,{...releaseB,totalCases:13}]])assert.equal((await f.runner('heartbeat',{runnerId,suites})).status,409)
 assert.equal((await f.runner('heartbeat',{runnerId,suites:[releaseB,releaseA]})).status,200)
 const enrolled=(await f.req('/problems')).data
 assert.equal(enrolled.ready,true);assert.equal(enrolled.problems.length,2)
 assert.equal(JSON.stringify(enrolled).includes(releaseA.digest),false)
 const old=(await f.req('/submissions/'+legacy)).data.submission
 assert.equal(old.verification,'pilot');assert.equal(old.status,'queued')
 const p=await f.submit(f.payload({problemId:'binary-search'}))
 assert.equal(p.status,201);assert.equal(p.data.submission.verification,'private-preview')
 assert.equal((await f.submit(f.payload({problemId:'two-sum'}))).status,422)
 const job=(await f.claim()).data.job
 assert.equal(job.submissionId,p.data.submission.id);assert.equal(job.digest,releaseB.digest);assert.equal(job.totalCases,10)
 assert.equal((await f.finish(job,{verdict:'wrong-answer',passedCases:3,totalCases:10,timeMs:22})).status,200)
 const detail=(await f.req('/submissions/'+job.submissionId)).data.submission
 assert.equal(detail.status,'wrong-answer');assert.equal(detail.passedCases,null);assert.equal(detail.timeMs,null);assert.equal(detail.verification,'private-preview')
 assert.equal((await f.req('/submissions/'+job.submissionId,'GET',undefined,'gh:2')).status,404)
 assert.equal((await f.claim()).data.job,null)
 const catalog=f.DB.db.prepare('SELECT registry_json FROM judge_release_catalog WHERE release_set=?').get(key).registry_json
 assert.equal(JSON.stringify(JSON.parse(catalog)).includes('input'),false)
})
test('release rotation requires fresh exact heartbeat, preserves old job receipts and does not claim incompatible historical jobs',async()=>{
 const f=await fixture(),registry=[releaseA,releaseB]
 f.env.JUDGE_MODE='private-preview';f.env.JUDGE_PRIVATE_REGISTRY_KEY=await registryKey(registry)
 await f.runner('heartbeat',{runnerId,suites:registry})
 const a=(await f.submit()).data.submission.id
 const oldJob=(await f.claim()).data.job
 assert.equal(oldJob.submissionId,a)
 const queued=(await f.submit()).data.submission.id
 const newRelease={...releaseA,version:'private-v1-'+'2'.repeat(24),digest:'c'.repeat(64)}
 f.env.JUDGE_PRIVATE_REGISTRY_KEY=await registryKey([newRelease])
 assert.equal((await f.req('/problems')).data.ready,false)
 assert.equal((await f.claim()).status,409)
 assert.equal((await f.runner('heartbeat',{runnerId,suites:registry})).status,409)
 // The already leased immutable job may complete under the original receipt.
 assert.equal((await f.finish(oldJob,{passedCases:12,totalCases:12})).status,200)
 assert.equal((await f.req('/submissions/'+a)).data.submission.passedCases,12)
 assert.equal((await f.runner('heartbeat',{runnerId,suites:[newRelease]})).status,200)
 assert.equal((await f.claim()).data.job,null)
 const fresh=(await f.submit()).data.submission.id
 const newJob=(await f.claim()).data.job
 assert.equal(newJob.submissionId,fresh);assert.equal(newJob.digest,newRelease.digest)
 assert.equal((await f.req('/submissions/'+queued)).data.submission.status,'queued')
 f.DB.db.prepare('UPDATE judge_submissions SET created_at=? WHERE id=?').run(Date.now()-limits.queueMs-1,queued)
 await f.req('/submissions/'+queued)
 assert.equal((await f.req('/submissions/'+queued)).data.submission.status,'judge-error')
 assert.equal((await f.req('/submissions/'+a)).data.submission.status,'accepted')
})
test('malformed/private mode config disables grading rather than falling back to pilot; history remains available',async()=>{
 const f=await fixture();await f.heartbeat();const id=(await f.submit()).data.submission.id
 for(const config of [{JUDGE_MODE:'private-preview'},{JUDGE_MODE:'private-preview',JUDGE_PRIVATE_REGISTRY_KEY:'bad'},{JUDGE_MODE:'pilot',JUDGE_PRIVATE_REGISTRY_KEY:'a'.repeat(64)},{JUDGE_MODE:'other'}]){
  delete f.env.JUDGE_PRIVATE_REGISTRY_KEY;Object.assign(f.env,config)
  const status=(await f.req('/problems')).data
  assert.equal(status.enabled,false);assert.equal(status.ready,false);assert.equal(status.verification,'unconfigured')
  assert.equal((await f.submit()).status,503)
  assert.equal((await f.req('/submissions/'+id)).data.submission.id,id)
 }
})
test('migration 0004 preserves the submission ledger and invalidates only stale heartbeat readiness',()=>{
 const db=new DatabaseSync(':memory:')
 const sql=name=>readFileSync(new URL('../../apps/api/migrations/'+name,import.meta.url),'utf8')
 db.exec(sql('0001_accounts_progress.sql')+sql('0002_workspace_sync.sql')+sql('0003_judge_submissions.sql'))
 db.exec("INSERT INTO users VALUES('gh:1','1','student',1,1);INSERT INTO judge_runners VALUES('old',100)")
 db.prepare('INSERT INTO judge_submissions(id,user_id,request_id,problem_id,suite_version,suite_digest,language,source,source_hash,status,created_at,updated_at,total_cases) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)').run('id','gh:1','request','array-sum','pilot-v1',releases[0].digest,'cpp20','code','hash','accepted',1,2,7)
 const before=db.prepare('SELECT * FROM judge_submissions').all()
 db.exec(sql('0004_judge_release_sets.sql'))
 assert.deepEqual(db.prepare('SELECT * FROM judge_submissions').all(),before)
 assert.equal(db.prepare('SELECT release_set FROM judge_runners').get().release_set,'')
 assert.equal(db.prepare('SELECT count(*) AS n FROM judge_release_catalog').get().n,0)
 db.close()
})

test('problem-filtered history and request receipt are account-scoped, read-only and paginated',async()=>{
 const f=await fixture()
 const registry=[releaseA,releaseB]
 f.env.JUDGE_MODE='private-preview';f.env.JUDGE_PRIVATE_REGISTRY_KEY=await registryKey(registry)
 assert.equal((await f.runner('heartbeat',{runnerId,suites:registry})).status,200)
 const a=f.payload({problemId:'array-sum'}),b=f.payload({problemId:'binary-search'})
 const r1=await f.submit(a),r2=await f.submit(b)
 assert.equal(r1.status,201);assert.equal(r2.status,201)
 const first=(await f.req('/submissions?problemId=array-sum')).data
 assert.equal(first.submissions.length,1);assert.equal(first.submissions[0].id,r1.data.submission.id);assert.equal('source' in first.submissions[0],false)
 const receipt=await f.req('/submissions/request/'+a.requestId)
 assert.equal(receipt.status,200);assert.equal(receipt.data.submission.source,a.source)
 assert.equal(receipt.data.submission.id,r1.data.submission.id)
 assert.equal((await f.req('/submissions/request/'+a.requestId,'GET',undefined,'gh:2')).status,404)
 assert.equal((await f.req('/submissions/request/'+crypto.randomUUID())).status,404)
 assert.equal((await f.req('/submissions?problemId=../invalid')).status,400)
 assert.equal((await f.req('/submissions?problemId=array-sum','GET',undefined,'gh:2')).data.submissions.length,0)
 const db=f.DB.db,insert=db.prepare("INSERT INTO judge_submissions(id,user_id,request_id,problem_id,suite_version,suite_digest,language,source,source_hash,status,created_at,updated_at,total_cases) VALUES(?,?,?,?,?,?,?,?,?,'cancelled',?,?,?)")
 for(let i=0;i<25;i++)insert.run(crypto.randomUUID(),'gh:1',crypto.randomUUID(),'array-sum',releaseA.version,releaseA.digest,'cpp20','code','hash',100,100,releaseA.totalCases)
 const page=(await f.req('/submissions?problemId=array-sum')).data
 assert.equal(page.submissions.length,20);assert.ok(page.next)
 const next=(await f.req('/submissions?problemId=array-sum&before='+encodeURIComponent(page.next))).data
 assert.equal(next.submissions.length,6);assert.equal(next.next,null)
 assert.equal(new Set([...page.submissions,...next.submissions].map(r=>r.id)).size,26)
 assert.equal((await f.req('/submissions?problemId=binary-search')).data.submissions.length,1)
 assert.equal(db.prepare('SELECT count(*) AS n FROM judge_submissions').get().n,27)
})
