// Disposable real Worker bundle + emulated D1 and private R2, no remote or student code.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {randomBytes,randomUUID,createHash} from 'node:crypto'
import {registryKey} from '../../apps/api/src/judge/registry.ts'
import {validateReport} from './archive.mjs'
import {validateReport as validateOps} from '../judge-operations/ops.mjs'
const bundle=process.argv[2]&&resolve(process.argv[2])
if(!bundle)throw Error('Usage: node scripts/judge-archive/worker-smoke.mjs <dry-run index.js>')
const requireApi=createRequire(new URL('../../apps/api/package.json',import.meta.url))
const requireWrangler=createRequire(requireApi.resolve('wrangler/package.json'))
const {Miniflare,convertV4MiniflareOptions}=requireWrangler('miniflare')
const origin='http://localhost:5173',token=()=>randomBytes(32).toString('base64url'),archive=token(),ops=token(),runner=token(),cookie=token(),cookie2=token()
const registry=[{problemId:'array-sum',version:'private-v1-'+'1'.repeat(24),digest:'a'.repeat(64),totalCases:12}]
const options={modules:true,script:readFileSync(bundle,'utf8'),compatibilityDate:'2026-12-13',d1Databases:{DB:'archive-smoke-only'},d1Persist:false,r2Buckets:{JUDGE_SOURCE_ARCHIVE:'archive-smoke-only-private'},r2Persist:false,bindings:{APP_ORIGIN:origin,JUDGE_ENABLED:'true',JUDGE_RUNNER_TOKEN:runner,JUDGE_OPERATIONS_TOKEN:ops,JUDGE_ARCHIVE_TOKEN:archive,JUDGE_ARCHIVE_KEY:randomBytes(32).toString('hex'),JUDGE_ARCHIVE_RECLAIM:'true',JUDGE_ARCHIVE_RESTORE:'true',JUDGE_ARCHIVE_CAPACITY:'true',JUDGE_MODE:'private-preview',JUDGE_PRIVATE_REGISTRY_KEY:await registryKey(registry),JUDGE_CAPACITY_PROFILE:'classroom'}}
const mf=new Miniflare(convertV4MiniflareOptions?convertV4MiniflareOptions(options):options)
try{
 const db=await mf.getD1Database('DB'),bucket=await mf.getR2Bucket('JUDGE_SOURCE_ARCHIVE')
 const migrations=['0001_accounts_progress.sql','0002_workspace_sync.sql','0003_judge_submissions.sql','0004_judge_release_sets.sql','0005_judge_capacity.sql','0006_judge_operations.sql','0007_judge_source_archive.sql']
 for(const file of migrations){
  const raw=readFileSync(new URL('../../apps/api/migrations/'+file,import.meta.url),'utf8').replace(/^--.*$/gm,'')
  const triggers=[],rest=raw.replace(/CREATE TRIGGER[\s\S]*?^END;/gm,t=>{triggers.push(t);return ''})
  await db.batch([...rest.split(';').map(s=>s.trim()).filter(Boolean),...triggers].map(s=>db.prepare(s)))
 }
 const now=Date.now(),old=now-20*86400000,user='gh:1',student2='gh:2',hash=s=>createHash('sha256').update(s).digest('base64url'),id=randomUUID(),requestId=randomUUID(),source='\uFEFF// private-source λ 😀\r\nint main(){}\n'
 await db.batch([
  db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').bind(user,'1','smoke',1,1),
  db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').bind(student2,'2','smoke2',1,1),
  db.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(hash(cookie),user,now+600000),
  db.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(hash(cookie2),student2,now+600000),
  db.prepare('INSERT INTO roadmap_progress VALUES(?,?,?,?,?,?)').bind(user,'row',1,1,'private-note',1),
  db.prepare("INSERT INTO judge_submissions(id,user_id,request_id,problem_id,suite_version,suite_digest,language,source,source_hash,status,created_at,updated_at,attempts,total_cases,passed_cases) VALUES(?,?,?,?,?,?,'cpp20',?,?,'accepted',?,?,1,12,12)").bind(id,user,requestId,'array-sum',registry[0].version,registry[0].digest,source,createHash('sha256').update(source).digest('hex'),old,old)
 ])
 const request=async(path,body,auth=archive,method='POST')=>{
  const headers=auth===0||auth===1?{Cookie:'dsaverse_session='+(auth===0?cookie:cookie2),'X-DSAverse-User':auth===0?user:student2,Origin:origin}:{Authorization:'Bearer '+auth}
  if(body!==undefined)headers['Content-Type']='application/json'
  const res=await mf.dispatchFetch(origin+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)})
  return {status:res.status,data:await res.json()}
 }
 const call=(action,body,auth=archive)=>request('/api/judge/archive/'+action,body,auth)
 assert.equal((await call('plan',{reviewDays:14},runner)).status,401)
 assert.equal((await call('plan',{reviewDays:14},0)).status,401)
 assert.equal((await request('/api/judge/runner/heartbeat',{runnerId:'smoke',suites:registry},runner)).status,200)
 const before=await call('plan',{reviewDays:14});assert.equal(before.status,200);validateReport('plan',before.data);assert.equal(before.data.hot,1);assert.equal(before.data.eligible,1)
 const applied=await call('apply',{reviewDays:14,limit:1,confirm:'archive-verified-source-only'});assert.equal(applied.status,200,JSON.stringify(applied.data));validateReport('apply',applied.data);assert.equal(applied.data.archived,1,JSON.stringify(applied.data))
 const row=await db.prepare('SELECT * FROM judge_submissions WHERE id=?').bind(id).first();assert.equal(row.source,'');assert.ok(row.archive_key);assert.equal(row.created_at,old)
 const object=await bucket.get(row.archive_key);assert.ok(object);assert.ok(!Buffer.from(await object.arrayBuffer()).includes(Buffer.from('private-source')))
 const plan=await call('plan',{reviewDays:14});assert.equal(plan.data.hot,0);assert.equal(plan.data.receipts,1);assert.equal(plan.data.archived,1);assert.equal(plan.data.receiptLimit,480000)
 const detail=await request('/api/judge/submissions/'+id,undefined,0,'GET');assert.equal(detail.status,200);assert.equal(detail.data.submission.source,source)
 assert.equal((await request('/api/judge/submissions/'+id,undefined,1,'GET')).status,404)
 const replay=await request('/api/judge/submissions',{requestId,problemId:'array-sum',language:'cpp20',source},0);assert.equal(replay.status,200);assert.equal(replay.data.submission.id,id)
 const receipt=await request('/api/judge/submissions/request/'+requestId,undefined,0,'GET');assert.equal(receipt.data.submission.source,source)
 const verify=await call('verify',{after:null,limit:10});assert.equal(verify.status,200);assert.equal(verify.data.verified,1)
 // Emulated object tampering, verify and student detail must fail closed.
 const bytes=new Uint8Array(await (await bucket.get(row.archive_key)).arrayBuffer());const bad=bytes.slice();bad[15]^=1
 await bucket.put(row.archive_key,bad)
 assert.equal((await call('verify',{after:null,limit:10})).data.failed,1)
 assert.equal((await request('/api/judge/submissions/'+id,undefined,0,'GET')).status,503)
 await bucket.put(row.archive_key,bytes)
 const restore=await call('restore',{id,confirm:'restore-verified-source-only'});assert.equal(restore.status,200);assert.equal(restore.data.result,'restored')
 const restored=await db.prepare('SELECT * FROM judge_submissions WHERE id=?').bind(id).first();assert.equal(restored.source,source);assert.equal(restored.archive_key,null);assert.equal(restored.created_at,old);assert.equal(restored.status,'accepted')
 assert.ok(await bucket.get(row.archive_key));assert.equal((await call('plan',{reviewDays:14})).data.receipts,1)
 assert.equal((await db.prepare('SELECT note FROM roadmap_progress').first()).note,'private-note')
 const status=await request('/api/judge/ops/status',{},ops);assert.equal(status.status,200);validateOps('status',status.data);assert.equal(status.data.sourceCapacity.hot,1);assert.equal(status.data.limits.history,480000)
 console.log('MINIFLARE — PASS real Worker bundle, D1 migration 0007, private R2 conditional write/readback, encryption, owner-only source recovery, tamper failure, duplicate receipt, bounded restore and learning data preservation. No remote services or learner code.')
}finally{await mf.dispose()}
