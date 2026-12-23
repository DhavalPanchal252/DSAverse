// Real local Worker + Miniflare D1 integration. No cloud database or learner code.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {randomBytes,randomUUID} from 'node:crypto'
import {registryKey} from '../../apps/api/src/judge/registry.ts'
import {validateReport} from './ops.mjs'
const bundle=process.argv[2]&&resolve(process.argv[2])
if(!bundle)throw Error('Usage: node scripts/judge-operations/worker-smoke.mjs <dry-run index.js>')
const requireApi=createRequire(new URL('../../apps/api/package.json',import.meta.url))
const requireWrangler=createRequire(requireApi.resolve('wrangler/package.json'))
const {Miniflare,convertV4MiniflareOptions}=requireWrangler('miniflare')
const origin='http://localhost:5173',token=()=>randomBytes(32).toString('base64url'),ops=token(),runner=token(),cookie=token()
const registry=[{problemId:'array-sum',version:'private-v1-'+'1'.repeat(24),digest:'a'.repeat(64),totalCases:12}]
const options={modules:true,script:readFileSync(bundle,'utf8'),compatibilityDate:'2026-12-13',d1Databases:{DB:'ops-smoke-only'},d1Persist:false,bindings:{APP_ORIGIN:origin,JUDGE_ENABLED:'true',JUDGE_RUNNER_TOKEN:runner,JUDGE_OPERATIONS_TOKEN:ops,JUDGE_OPERATIONS_REPAIR:'true',JUDGE_MODE:'private-preview',JUDGE_PRIVATE_REGISTRY_KEY:await registryKey(registry),JUDGE_CAPACITY_PROFILE:'classroom'}}
const mf=new Miniflare(convertV4MiniflareOptions?convertV4MiniflareOptions(options):options)
try{
 const db=await mf.getD1Database('DB')
 const migrations=['0001_accounts_progress.sql','0002_workspace_sync.sql','0003_judge_submissions.sql','0004_judge_release_sets.sql','0005_judge_capacity.sql','0006_judge_operations.sql']
 for(const file of migrations){
  const raw=readFileSync(new URL('../../apps/api/migrations/'+file,import.meta.url),'utf8').replace(/^--.*$/gm,'')
  const triggers=[],rest=raw.replace(/CREATE TRIGGER[\s\S]*?^END;/gm,t=>{triggers.push(t);return ''})
  await db.batch([...rest.split(';').map(s=>s.trim()).filter(Boolean),...triggers].map(s=>db.prepare(s)))
 }
 const now=Date.now(),user='gh:1',hash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(cookie))).toString('base64url')
 await db.batch([db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').bind(user,'1','smoke',1,1),db.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(hash,user,now+600000),db.prepare('INSERT INTO roadmap_progress VALUES(?,?,?,?,?,?)').bind(user,'row',1,1,'private-note',1)])
 const request=async(path,body,auth=ops,method='POST')=>{
  const headers=auth?{Authorization:'Bearer '+auth}:{Cookie:'dsaverse_session='+cookie,'X-DSAverse-User':user,Origin:origin}
  if(body!==undefined)headers['Content-Type']='application/json'
  const res=await mf.dispatchFetch(origin+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)})
  return {status:res.status,data:await res.json()}
 }
 const call=(action,body={},auth=ops)=>request('/api/judge/ops/'+action,body,auth)
 assert.equal((await call('status',{},runner)).status,401)
 assert.equal((await call('status',{},null)).status,401)
 assert.equal((await request('/api/judge/runner/heartbeat',{runnerId:'worker-smoke',suites:registry},runner)).status,200)
 const old=now-20*86400000,ids=Array.from({length:5},()=>randomUUID())
 const rows=[
  [ids[0],user,randomUUID(),'array-sum',registry[0].version,registry[0].digest,'accepted',old,old,1,null,null,null],
  [ids[1],user,randomUUID(),'array-sum',registry[0].version,registry[0].digest,'queued',old,old,0,null,null,null],
  [ids[2],user,randomUUID(),'array-sum',registry[0].version,registry[0].digest,'running',now-100,now-100,3,'offline',randomUUID(),now-1],
  [ids[3],user,randomUUID(),'array-sum',registry[0].version,registry[0].digest,'cancelled',old,old,1,'offline',randomUUID(),now-1],
  [ids[4],user,randomUUID(),'array-sum',registry[0].version,registry[0].digest,'running',now-100,now-100,1,'live',randomUUID(),now+120000]
 ]
 // D1 statements are separately prepared because bind may return a new statement.
 await db.batch(rows.map(row=>db.prepare("INSERT INTO judge_submissions(id,user_id,request_id,problem_id,suite_version,suite_digest,language,source,source_hash,status,created_at,updated_at,attempts,runner_id,lease_id,lease_until,total_cases) VALUES(?,?,?,?,?,?,'cpp20','private-source','hash',?,?,?,?,?,?,?,12)").bind(...row)))
 const status=await call('status');assert.equal(status.status,200,JSON.stringify(status.data));validateReport('status',status.data)
 assert.equal(status.data.readyRunners,1);assert.equal(status.data.retained,5);assert.equal(status.data.expiry.queuedExpired,1);assert.equal(status.data.expiry.runningExhausted,1);assert.equal(status.data.expiry.cancelledExpired,1)
 assert.ok(!/private-source|private-note|gh:1|aaaaaaaa/.test(JSON.stringify(status.data)))
 const before=await db.prepare("SELECT id,source,created_at,request_id,attempts FROM judge_submissions ORDER BY id").all()
 const review=await call('retention',{reviewDays:14});assert.equal(review.status,200,JSON.stringify(review.data));validateReport('retention',review.data);assert.equal(review.data.eligible,1)
 const repair=await call('repair',{confirm:'repair-expired-only',limit:1});assert.equal(repair.status,200,JSON.stringify(repair.data));validateReport('repair',repair.data)
 assert.deepEqual(repair.data.changed,{queued:1,running:1,cancelled:1})
 assert.equal((await db.prepare('SELECT status FROM judge_submissions WHERE id=?').bind(ids[4]).first()).status,'running')
 assert.deepEqual((await db.prepare("SELECT id,source,created_at,request_id,attempts FROM judge_submissions ORDER BY id").all()).results,before.results)
 const after=await call('repair',{confirm:'repair-expired-only',limit:100});assert.deepEqual(after.data.changed,{queued:0,running:0,cancelled:0})
 const detail=await request('/api/judge/submissions/'+ids[0],undefined,null,'GET');assert.equal(detail.status,200);assert.equal(detail.data.submission.source,'private-source')
 assert.equal((await db.prepare('SELECT retained FROM judge_capacity_totals').first()).retained,5)
 assert.equal((await db.prepare('SELECT note FROM roadmap_progress').first()).note,'private-note')
 console.log('MINIFLARE — PASS operator authorization, index migration, diagnostics, retention review, bounded repair, receipt/source preservation and idempotence; no remote D1 or live sandbox')
}finally{await mf.dispose()}
