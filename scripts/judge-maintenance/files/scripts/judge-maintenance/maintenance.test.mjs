import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes,randomUUID} from 'node:crypto'
import {mkdtempSync,mkdirSync,rmSync,readFileSync,writeFileSync,copyFileSync,readdirSync,existsSync,unlinkSync,lstatSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {archiveApi} from '../../apps/api/src/judge/archive.ts'
import {databaseAdapter} from '../judge-live/local-api.mjs'
import {fetchReport,validateReport} from '../judge-archive/archive.mjs'
import {verifyBackup,openVerifiedBackup,checkSeal,sha,DAY,candidateProof} from './backup.mjs'
import {atomicJson,initialize,readJson,locked,loadState,privateDir} from './state.mjs'
import {cycle,policy} from './maintenance.mjs'
const token=()=>randomBytes(32).toString('base64url'),key=()=>randomBytes(32).toString('hex')
const origin='http://127.0.0.1:8787'
const bundled=process.env.DSAVERSE_TEST_MAINTENANCE_BUNDLE? (await import(pathToFileURL(resolve(process.env.DSAVERSE_TEST_MAINTENANCE_BUNDLE)).href)).default:null
const sqlDir=new URL('../../apps/api/migrations/',import.meta.url)
// A test context runs after hooks in registration order; Windows refuses to
// unlink an open SQLite database. One hook owns all resources and closes them
// before removing its temporary directory, even when fixture setup fails.
function fixtureCleanup(root,remove=rmSync){
 const closers=[]
 return {
  defer:close=>closers.push(close),
  run(){
   const errors=[]
   for(const close of closers.splice(0).reverse()){
    try{close()}catch(error){errors.push(error)}
   }
   if(errors.length)throw new AggregateError(errors,'Fixture resource cleanup failed; temporary directory retained')
   // Bounded retries for transient filesystem locks; a persistent failure
   // still fails the test, rather than hiding a leak.
   remove(root,{recursive:true,force:true,maxRetries:5,retryDelay:100})
  }
 }
}
function local(t){
 const root=mkdtempSync(join(tmpdir(),'dsaverse-maintenance-'))
 const cleanup=fixtureCleanup(root)
 t.after(()=>cleanup.run())
 const state=join(root,'state'),backup=join(root,'backup')
 mkdirSync(state,{mode:0o700});mkdirSync(backup,{mode:0o700});mkdirSync(join(backup,'objects','judge-source-v1'),{recursive:true,mode:0o700})
 return {root,state,backup,cleanup}
}
function withDatabase(path,options,fn){
 const db=new DatabaseSync(path,options)
 try{return fn(db)}finally{db.close()}
}
async function fixture(t){
 const paths=local(t),now=Date.now(),db=new DatabaseSync(join(paths.root,'live.sqlite')),bucket=new Map()
 paths.cleanup.defer(()=>db.close())
 db.exec(readdirSync(sqlDir).filter(n=>/^000[1-7]_.+\.sql$/.test(n)).sort().map(n=>readFileSync(new URL(n,sqlDir),'utf8')).join('\n'))
 db.exec("INSERT INTO users VALUES('gh:1','1','synthetic',1,1); INSERT INTO roadmap_progress VALUES('gh:1','lesson',1,1,'private note',1); INSERT INTO workspace_clock VALUES('gh:1',1); INSERT INTO workspace_items VALUES('gh:1','draft:lesson',1,'\"private draft\"',NULL,NULL);")
 const env={DB:databaseAdapter(db),JUDGE_ARCHIVE_TOKEN:token(),JUDGE_OPERATIONS_TOKEN:token(),JUDGE_RUNNER_TOKEN:token(),JUDGE_ARCHIVE_KEY:key(),JUDGE_ARCHIVE_RECLAIM:'true',JUDGE_ARCHIVE_AUTOMATION:'true',JUDGE_SOURCE_ARCHIVE:{
  put:async(k,v,o)=>{assert.equal(o.onlyIf.get('If-None-Match'),'*');if(bucket.has(k))return null;bucket.set(k,Buffer.from(v));return {}},
  get:async k=>{const b=bucket.get(k);return b?{size:b.length,arrayBuffer:async()=>Uint8Array.from(b).buffer}:null}
 }}
 const cliEnv={...env,DSAVERSE_JUDGE_URL:origin,JUDGE_MAINTENANCE_SEAL_KEY:key(),DSAVERSE_MAINTENANCE_BACKUP_DIR:paths.backup,JUDGE_MAINTENANCE_ENABLED:'true',JUDGE_MAINTENANCE_ARCHIVE_DAILY:'10',JUDGE_MAINTENANCE_BATCHES:'2'}
 const row=(source='\uFEFF// synthetic 私\r\nint main(){}\n',status='accepted',created=now-30*DAY)=>{
  const id=randomUUID()
  db.prepare("INSERT INTO judge_submissions(id,user_id,request_id,problem_id,suite_version,suite_digest,language,source,source_hash,status,created_at,updated_at,total_cases) VALUES(?,'gh:1',?,'array-sum','v1',?,'cpp20',?,?,?,?,?,1)").run(id,randomUUID(),'a'.repeat(64),source,sha(source),status,created,created)
  return id
 }
 const fetcher=(url,opt)=>bundled?bundled.fetch(new Request(url,opt),env):archiveApi(new Request(url,opt),env,r=>r.json(),(x,status=200)=>Response.json(x,{status}))
 const call=async(action,payload,auth=env.JUDGE_ARCHIVE_TOKEN)=>{
  const response=await fetcher(origin+'/api/judge/archive/'+action,{method:'POST',headers:{Authorization:'Bearer '+auth,'Content-Type':'application/json'},body:JSON.stringify(payload)})
  return {status:response.status,data:await response.json()}
 }
 const archive=(cfg,action,payload)=>fetchReport(cfg,action,payload,fetcher)
 const get=id=>db.prepare('SELECT * FROM judge_submissions WHERE id=?').get(id)
 const snapshot=()=>{db.exec("VACUUM INTO '"+join(paths.backup,'database.sqlite').replaceAll("'","''")+"'");for(const [k,v] of bucket)writeFileSync(join(paths.backup,'objects',k),v)}
 const verify=()=>verifyBackup({path:paths.backup,origin,backupAt:now-1000,now,archiveKey:env.JUDGE_ARCHIVE_KEY,key:cliEnv.JUDGE_MAINTENANCE_SEAL_KEY})
 const setup=async()=>{snapshot();const seal=await verify();initialize(paths.state,origin,now);atomicJson(paths.state,'backup-seal.json',seal);return seal}
 const status=(over={})=>({observedAt:now,judgeEnabled:true,retentionIndex:true,enrolledProblems:1,queued:0,running:0,readyRunners:1,retained:db.prepare('SELECT retained FROM judge_capacity_totals').get().retained,limits:{active:600},expiry:{queuedExpired:0,runningExhausted:0,cancelledExpired:0,leaseAnomalies:0},alerts:[],repairEnabled:false,...over})
 const run=(opts={})=>cycle({env:cliEnv,dir:paths.state,now:()=>now,ops:async()=>status(),archive,...opts})
 return {...paths,db,bucket,env,cliEnv,now,row,call,archive,get,snapshot,verify,setup,status,run}
}
test('automation endpoints separately disabled, scoped token, strict candidate limits and no source/owner disclosure',async t=>{
 const f=await fixture(t),id=f.row(),p={reviewDays:14,limit:5}
 f.env.JUDGE_ARCHIVE_AUTOMATION='false';assert.equal((await f.call('candidates',p)).status,403)
 f.env.JUDGE_ARCHIVE_AUTOMATION='true';assert.equal((await f.call('candidates',p,f.env.JUDGE_OPERATIONS_TOKEN)).status,401)
 assert.equal((await f.call('candidates',{...p,limit:6})).status,400)
 const {data}=await f.call('candidates',p);assert.deepEqual(data,{mode:'archive-candidates',candidates:[{id,proof:candidateProof(f.get(id))}]})
 validateReport('candidates',data)
 assert.throws(()=>validateReport('candidates',{...data,source:'secret'}))
 assert.equal((await f.call('apply-backed',{reviewDays:14,candidates:[...data.candidates,...data.candidates],confirm:'archive-backed-source-only'})).status,400)
})
test('backed compaction never substitutes a different receipt or archives mismatched proof',async t=>{
 const f=await fixture(t),a=f.row(),b=f.row()
 const before=f.get(b),data=(await f.call('candidates',{reviewDays:14,limit:5})).data
 const original=data.candidates.find(c=>c.id===a),wrong={id:b,proof:'0'.repeat(64)}
 f.db.prepare('UPDATE judge_submissions SET updated_at=? WHERE id=?').run(f.now,a)
 const r=await f.call('apply-backed',{reviewDays:14,candidates:[original,wrong],confirm:'archive-backed-source-only'})
 assert.equal(r.status,200);assert.equal(r.data.skipped,2);assert.equal(r.data.archived,0);assert.deepEqual(f.get(b),before);assert.equal(f.bucket.size,0)
})
test('offline recovery verifies hot and encrypted archive source, counters, schema, integrity; backup unchanged',async t=>{
 const f=await fixture(t),id=f.row(),source=f.get(id).source
 await f.call('apply',{reviewDays:14,limit:1,confirm:'archive-verified-source-only'})
 const hot=f.row(),before=f.get(hot)
 f.snapshot();const file=join(f.backup,'database.sqlite'),bytes=sha(readFileSync(file)),seal=await f.verify()
 assert.equal(seal.archived,1);assert.equal(seal.hot,1);assert.ok(seal.tableCount>=10);assert.equal(sha(readFileSync(file)),bytes)
 const snap=await openVerifiedBackup({path:f.backup,seal,origin,key:f.cliEnv.JUDGE_MAINTENANCE_SEAL_KEY,now:f.now})
 try{
  assert.equal(snap.matches({id:hot,proof:candidateProof(before)}),true)
  assert.equal(snap.matches({id,proof:candidateProof(f.get(id))}),false)
 }finally{snap.close()}
 withDatabase(file,{readOnly:true},recovery=>{
  assert.equal(recovery.prepare('SELECT note FROM roadmap_progress').get().note,'private note')
  assert.equal(recovery.prepare('SELECT value FROM workspace_items').get().value,'"private draft"')
 })
 assert.notEqual(source,'')
})
test('missing/tampered/swapped archive object and wrong archive key block backup verification',async t=>{
 const f=await fixture(t),a=f.row('int main(){return 1;}'),b=f.row('int main(){return 2;}')
 await f.call('apply',{reviewDays:14,limit:5,confirm:'archive-verified-source-only'});f.snapshot()
 const ka=join(f.backup,'objects',f.get(a).archive_key),kb=join(f.backup,'objects',f.get(b).archive_key),old=readFileSync(ka)
 unlinkSync(ka);await assert.rejects(f.verify)
 writeFileSync(ka,readFileSync(kb));await assert.rejects(f.verify)
 const corrupt=Buffer.from(old);corrupt[15]^=1;writeFileSync(ka,corrupt);await assert.rejects(f.verify)
 writeFileSync(ka,old);const original=f.env.JUDGE_ARCHIVE_KEY;f.env.JUDGE_ARCHIVE_KEY=key();await assert.rejects(f.verify);f.env.JUDGE_ARCHIVE_KEY=original
 assert.equal((await f.verify()).archived,2)
})
test('backup seal rejects stale, mismatched origin, wrong signing key or modified SQLite backup',async t=>{
 const f=await fixture(t);f.row();f.snapshot();const seal=await f.verify(),k=f.cliEnv.JUDGE_MAINTENANCE_SEAL_KEY
 for(const [other,options] of [[{...seal,hot:2},{origin,key:k,now:f.now}],[seal,{origin:'https://elsewhere.invalid',key:k,now:f.now}],[seal,{origin,key:key(),now:f.now}],[seal,{origin,key:k,now:f.now+DAY}]])assert.throws(()=>checkSeal(other,options))
 withDatabase(join(f.backup,'database.sqlite'),{},db=>db.exec("UPDATE roadmap_progress SET note='changed'"))
 await assert.rejects(openVerifiedBackup({path:f.backup,seal,origin,key:k,now:f.now}))
})
test('backup denies missing schema, source corruption, counter drift and live SQLite sidecars',async t=>{
 const f=await fixture(t);const id=f.row();f.snapshot();const file=join(f.backup,'database.sqlite')
 withDatabase(file,{},db=>db.exec('UPDATE judge_capacity_totals SET retained=0'));await assert.rejects(f.verify)
 withDatabase(file,{},db=>{db.exec('UPDATE judge_capacity_totals SET retained=1');db.prepare("UPDATE judge_submissions SET source='bad' WHERE id=?").run(id)});await assert.rejects(f.verify)
 withDatabase(file,{},db=>{db.prepare('UPDATE judge_submissions SET source=? WHERE id=?').run(f.get(id).source,id);db.exec('DROP INDEX judge_archive_verify')});await assert.rejects(f.verify)
 writeFileSync(file+'-wal','synthetic');await assert.rejects(f.verify)
})
test('controller end-to-end compacts only verified backed sources, preserves history and learning data, daily budget charged before network calls',async t=>{
 const f=await fixture(t),ids=Array.from({length:7},()=>f.row()),old=f.get(ids[0])
 await f.setup();f.cliEnv.JUDGE_MAINTENANCE_ARCHIVE_DAILY='6'
 let requests=0
 const r=await f.run({archive:async(cfg,action,payload)=>{
  if(action==='apply-backed'){requests++;const s=readJson(join(f.state,'state.json'));assert.equal(s.pending.action,'archive');assert.ok(s.archiveReserved>=payload.candidates.length)}
  return f.archive(cfg,action,payload)
 }})
 assert.equal(r.result,'completed');assert.equal(r.archived,6);assert.equal(r.archiveReserved,6);assert.equal(requests,2);assert.equal(f.db.prepare('SELECT count(*) AS n FROM judge_submissions').get().n,7)
 const after=f.get(old.id);assert.equal(after.id,old.id);assert.equal(after.source_hash,old.source_hash);assert.equal(after.status,old.status);assert.equal(f.db.prepare('SELECT note FROM roadmap_progress').get().note,'private note')
 assert.equal((await f.run()).result,'idle-or-budget-exhausted')
})
test('later unbacked receipt blocks entire candidate batch, no network mutation or source loss',async t=>{
 const f=await fixture(t);const a=f.row();await f.setup();const b=f.row()
 const r=await f.run();assert.equal(r.result,'held');assert.equal(r.hold,'backup-mismatch');assert.equal(f.bucket.size,0);assert.ok(f.get(a).source&&f.get(b).source)
 assert.equal((await f.run()).result,'held')
})
test('network uncertainty persists across process restart and midnight, no extra attempt, no automatic refund',async t=>{
 const f=await fixture(t);f.row();await f.setup()
 let requests=0
 const r=await f.run({archive:async(cfg,action,payload)=>{
  if(action==='apply-backed'){requests++;await f.archive(cfg,action,payload);throw Error('response lost')}
  return f.archive(cfg,action,payload)
 }})
 assert.equal(r.result,'held');assert.equal(r.pending,true);assert.equal(r.archiveReserved,1)
 assert.equal((await f.run({now:()=>f.now+DAY})).result,'held');assert.equal(requests,1)
 const s=readJson(join(f.state,'state.json'));assert.equal(s.pending.action,'archive');assert.equal(s.archiveReserved,1)
})
test('single host lock, clock rollback, mode/health/queue guards and clean UTC budget reset',async t=>{
 const f=await fixture(t);f.row();await f.setup()
 await locked(f.state,async()=>{await assert.rejects(f.run())})
 await assert.rejects(f.run({now:()=>f.now-1}))
 f.cliEnv.JUDGE_MAINTENANCE_ENABLED='false';assert.equal((await f.run()).result,'disabled');f.cliEnv.JUDGE_MAINTENANCE_ENABLED='true'
 assert.equal((await f.run({ops:async()=>f.status({judgeEnabled:false})})).result,'unhealthy')
 assert.equal((await f.run({ops:async()=>f.status({alerts:['queue-pressure']})})).result,'idle-or-budget-exhausted')
 assert.equal(f.bucket.size,0)
 const s=loadState(f.state,origin,f.now+DAY);assert.equal(s.archiveReserved,0)
 assert.throws(()=>policy({...f.cliEnv,JUDGE_MAINTENANCE_ARCHIVE_DAILY:'6001'}))
})
test('expired-only repair independently budgeted per category, uncertain result stops controller',async t=>{
 const f=await fixture(t);f.row();await f.setup();f.cliEnv.JUDGE_MAINTENANCE_ARCHIVE_DAILY='0';f.cliEnv.JUDGE_MAINTENANCE_REPAIR_DAILY='3'
 const s=f.status({repairEnabled:true,expiry:{queuedExpired:2,runningExhausted:1,cancelledExpired:1,leaseAnomalies:0}})
 const result=await f.run({ops:async(cfg,action,payload)=>{
  if(action==='status')return s
  assert.deepEqual(payload,{limit:3,confirm:'repair-expired-only'})
  assert.equal(readJson(join(f.state,'state.json')).repairReserved,3)
  return {limitPerCategory:3,changed:{queued:2,running:1,cancelled:1},remaining:{leaseAnomalies:0}}
 }})
 assert.equal(result.repairChanged,4);assert.equal(result.repairReservedPerCategory,3)
 assert.equal((await f.run({ops:async()=>s})).result,'idle-or-budget-exhausted')
})

test('500 synthetic backed receipts drained over bounded sequential batches; original receipt counts and daily limit remain',async t=>{
 const f=await fixture(t)
 for(let i=0;i<500;i++)f.row('int main(){return '+i+';}')
 await f.setup();f.cliEnv.JUDGE_MAINTENANCE_ARCHIVE_DAILY='500';f.cliEnv.JUDGE_MAINTENANCE_BATCHES='12'
 let archived=0
 for(let i=0;i<9;i++){
  const result=await f.run();assert.equal(result.result,'completed');assert.ok(result.archived<=60);archived+=result.archived
 }
 assert.equal(archived,500);assert.equal(f.db.prepare('SELECT retained FROM judge_capacity_totals').get().retained,500)
 assert.equal(f.db.prepare('SELECT archived FROM judge_archive_totals').get().archived,500)
 assert.equal(readJson(join(f.state,'state.json')).archiveReserved,500)
 assert.equal((await f.run()).result,'idle-or-budget-exhausted')
})


test('fixture cleanup closes SQLite before unlink on Windows; cleanup failures are not suppressed',t=>{
 const root=mkdtempSync(join(tmpdir(),'dsaverse-maintenance-order-'))
 let db,closed=false,removed=false
 const cleanup=fixtureCleanup(root,(path,options)=>{
  // Windows denies deletion with an open database handle. Enforce that
  // prerequisite explicitly on every platform, before actually unlinking.
  assert.equal(closed,true)
  assert.throws(()=>db.prepare('SELECT 1'),/not open|closed/i)
  assert.equal(options.maxRetries,5)
  rmSync(path,options);removed=true
 })
 try{
  db=new DatabaseSync(join(root,'live.sqlite'))
  cleanup.defer(()=>{db.close();closed=true})
  db.exec('CREATE TABLE synthetic(x INTEGER)')
  cleanup.run()
  assert.equal(removed,true)
  assert.equal(existsSync(root),false)
 }finally{
  if(db&&!closed)db.close()
  if(existsSync(root))rmSync(root,{recursive:true,force:true,maxRetries:5,retryDelay:100})
 }
 const order=[]
 const failing=fixtureCleanup('synthetic-never-remove',()=>{throw Error('must not attempt removal')})
 failing.defer(()=>order.push('older-closed'))
 failing.defer(()=>{order.push('newer-failed');throw Error('synthetic close failure')})
 assert.throws(()=>failing.run(),error=>error instanceof AggregateError&&error.errors.length===1)
 assert.deepEqual(order,['newer-failed','older-closed'])
})
