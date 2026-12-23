// Optional integration test of the bundled Worker, on a fresh in-memory Miniflare D1.
// Never connects to or alters a real DSAverse database. No learner code execution.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {releases as pilotReleases} from '../../apps/api/src/judge/releases.ts'
import {registryKey,privateIds} from '../../apps/api/src/judge/registry.ts'
import {buildPrivateRelease,loadPrivateRelease} from '../../apps/judge/private-release.mjs'
const scriptPath=process.argv[2]&&resolve(process.argv[2])
if(!scriptPath)throw Error('Usage: node scripts/judge-infrastructure/worker-smoke.mjs <dry-run index.js>')
const requireApi=createRequire(new URL('../../apps/api/package.json',import.meta.url))
const requireWrangler=createRequire(requireApi.resolve('wrangler/package.json'))
const {Miniflare,convertV4MiniflareOptions}=requireWrangler('miniflare')
const origin='http://localhost:5173',runnerToken=Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url')
const coverage=process.argv[3]==='--coverage'
const classroom=coverage||process.argv[3]==='--classroom'
const privateMode=classroom||process.argv[3]==='--private'
if(process.argv[3]!==undefined&&!privateMode)throw Error('Expected --private, --classroom or --coverage')
let temporary
let releases=pilotReleases,privateBindings={}
if(privateMode){
 temporary=await mkdtemp(join(tmpdir(),'dsa-worker-private-smoke-'))
 const directory=join(temporary,'release')
 const {problems}=await import('../../apps/web/src/arena/problems.ts')
 await buildPrivateRelease(directory,problems,coverage?undefined:['array-sum','binary-search'])
 releases=(await loadPrivateRelease(directory)).registry
 privateBindings={JUDGE_MODE:'private-preview',JUDGE_PRIVATE_REGISTRY_KEY:await registryKey(releases),...classroom?{JUDGE_CAPACITY_PROFILE:'classroom'}:{}}
}
const options={modules:true,script:readFileSync(scriptPath,'utf8'),compatibilityDate:'2026-12-13',d1Databases:{DB:'judge-smoke-only'},d1Persist:false,bindings:{APP_ORIGIN:origin,JUDGE_ENABLED:'true',JUDGE_RUNNER_TOKEN:runnerToken,...privateBindings}}
const mf=new Miniflare(convertV4MiniflareOptions?convertV4MiniflareOptions(options):options)
try{
 const db=await mf.getD1Database('DB')
 for(const file of ['0001_accounts_progress.sql','0002_workspace_sync.sql','0003_judge_submissions.sql','0004_judge_release_sets.sql','0005_judge_capacity.sql']){
  const raw=readFileSync(new URL('../../apps/api/migrations/'+file,import.meta.url),'utf8').replace(/^--.*$/gm,'')
  const triggers=[]
  const rest=raw.replace(/CREATE TRIGGER[\s\S]*?^END;/gm,t=>{triggers.push(t);return ''})
  const statements=[...rest.split(';').map(s=>s.trim()).filter(Boolean),...triggers]
  await db.batch(statements.map(s=>db.prepare(s)))
 }
 const user='gh:1',token=Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url')
 const hash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))).toString('base64url')
 await db.batch([db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').bind(user,'1','smoke',1,1),db.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(hash,user,Date.now()+600000)])
 const req=async(path,method='GET',body,runner=false)=>{
  const headers=runner?{Authorization:'Bearer '+runnerToken}:{Cookie:'dsaverse_session='+token,'X-DSAverse-User':user,Origin:origin}
  if(body!==undefined)headers['Content-Type']='application/json'
  const res=await mf.dispatchFetch(origin+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)})
  return {status:res.status,data:await res.json()}
 }
 assert.equal((await req('/api/health')).status,200)
 assert.equal((await req('/api/workspace')).status,200)
 assert.equal((await req('/api/progress')).status,200)
 assert.equal((await req('/api/judge/problems')).data.ready,false)
 assert.equal((await req('/api/judge/runner/heartbeat','POST',{runnerId:'smoke',suites:releases},true)).status,200)
 const availability=(await req('/api/judge/problems')).data
 assert.equal(availability.ready,true)
 if(coverage){assert.equal(availability.problems.length,privateIds.length);for(const r of releases)assert.equal(JSON.stringify(availability).includes(r.digest),false)}
 const payload={requestId:crypto.randomUUID(),problemId:'array-sum',language:'cpp20',source:'int main(){}'}
 const sub=await req('/api/judge/submissions','POST',payload)
 assert.equal(sub.status,201,JSON.stringify(sub.data))
 const id=sub.data.submission.id
 assert.equal((await req('/api/judge/submissions','POST',payload)).status,200)
 const claim=await req('/api/judge/runner/claim','POST',{runnerId:'smoke'},true)
 assert.equal(claim.status,200,JSON.stringify(claim.data))
 assert.equal(claim.data.job.submissionId,id)
 const release=releases.find(r=>r.problemId==='array-sum')
 const receipt={runnerId:'smoke',submissionId:id,leaseId:claim.data.job.leaseId,verdict:'wrong-answer',passedCases:0,totalCases:release.totalCases,timeMs:25}
 assert.equal((await req('/api/judge/runner/finish','POST',receipt,true)).status,200)
 assert.equal((await req('/api/judge/runner/finish','POST',receipt,true)).status,200)
 const detail=(await req('/api/judge/submissions/'+id)).data.submission
 assert.equal(detail.status,'wrong-answer')
 if(privateMode){assert.equal(detail.verification,'private-preview');assert.equal(detail.passedCases,null);assert.equal(detail.timeMs,null);assert.equal(JSON.stringify(detail).includes(release.digest),false)}
 assert.equal((await req('/api/judge/submissions')).data.submissions.length,1)
 const filtered=await req('/api/judge/submissions?problemId=array-sum')
 assert.equal(filtered.status,200);assert.equal(filtered.data.submissions.length,1);assert.equal(filtered.data.submissions[0].id,id)
 assert.equal('source' in filtered.data.submissions[0],false)
 assert.equal((await req('/api/judge/submissions?problemId=binary-search')).data.submissions.length,0)
 const found=await req('/api/judge/submissions/request/'+payload.requestId)
 assert.equal(found.status,200);assert.equal(found.data.submission.id,id);assert.equal(found.data.submission.source,payload.source)
 assert.equal((await req('/api/judge/submissions/request/'+crypto.randomUUID())).status,404)
 assert.equal((await req('/api/progress')).status,200)
 assert.equal((await req('/api/workspace')).status,200)
 console.log('Worker/D1 smoke passed: existing routes, migration schema, authentication, readiness, idempotence, claim, finish, filtered history and receipt recovery.')
 if(classroom){
  const synthetic=await Promise.all(Array.from({length:500},async(_,i)=>{
   const uid='gh:'+(i+2),session=Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url')
   const h=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(session))).toString('base64url')
   return {uid,session,h}
  }))
  for(let i=0;i<synthetic.length;i+=25){
   await db.batch(synthetic.slice(i,i+25).flatMap(({uid,h})=>[
    db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').bind(uid,uid.slice(3),'synthetic',1,1),
    db.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(h,uid,Date.now()+600000)
   ]))
  }
  const start=performance.now()
  const submissions=await Promise.all(synthetic.map(async({uid,session})=>{
   const response=await mf.dispatchFetch(origin+'/api/judge/submissions',{method:'POST',headers:{Cookie:'dsaverse_session='+session,'X-DSAverse-User':uid,Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({...payload,requestId:crypto.randomUUID()})})
   return {status:response.status,data:await response.json()}
  }))
  for(const r of submissions)assert.equal(r.status,201,JSON.stringify(r.data))
  assert.equal(new Set(submissions.map(r=>r.data.submission.id)).size,500)
  console.log('MINIFLARE — PASS 500 concurrent synthetic admissions ('+Math.round(performance.now()-start)+' ms local elapsed)')
  const m=await req('/api/judge/runner/metrics','POST',{},true)
  assert.equal(m.status,200);assert.equal(m.data.queued,500);assert.equal(m.data.retained,501);assert.equal(m.data.profile,'classroom')
  // Only synthetic receipts: no Docker or real learner code.
  const runners=Array.from({length:12},(_,i)=>'smoke-'+i)
  for(const runnerId of runners)assert.equal((await req('/api/judge/runner/heartbeat','POST',{runnerId,suites:releases},true)).status,200)
  let completed=0
  while(completed<500){
   if(completed%120===0)for(const runnerId of runners)assert.equal((await req('/api/judge/runner/heartbeat','POST',{runnerId,suites:releases},true)).status,200)
   const results=await Promise.all(runners.map(runnerId=>req('/api/judge/runner/claim','POST',{runnerId},true)))
   for(const r of results)assert.equal(r.status,200,JSON.stringify(r.data))
   const jobs=results.map((r,i)=>({job:r.data.job,runnerId:runners[i]})).filter(x=>x.job)
   assert.ok(jobs.length>0);assert.equal(new Set(jobs.map(x=>x.job.submissionId)).size,jobs.length)
   const finished=await Promise.all(jobs.map(({job,runnerId})=>req('/api/judge/runner/finish','POST',{runnerId,submissionId:job.submissionId,leaseId:job.leaseId,verdict:'accepted',passedCases:job.totalCases,totalCases:job.totalCases,timeMs:10},true)))
   for(const r of finished)assert.equal(r.status,200,JSON.stringify(r.data))
   completed+=jobs.length
  }
  const end=(await req('/api/judge/runner/metrics','POST',{},true)).data
  assert.equal(end.queued,0);assert.equal(end.running,0);assert.equal(end.retained,501)
  assert.equal(end.recent24h.find(r=>r.status==='accepted').count,500)
  console.log('MINIFLARE — PASS 500 synthetic terminal verdicts; local D1 emulation only, no remote or live sandbox verification')
 }
 if(coverage){
  assert.equal((await req('/api/judge/runner/heartbeat','POST',{runnerId:'smoke',suites:releases},true)).status,200)
  for(const problemId of ['cpp-basics-31','stl-vector-erase','strings-isomorphic','sorting-recursive-bubble']){
   const r=await req('/api/judge/submissions','POST',{...payload,requestId:crypto.randomUUID(),problemId})
   assert.equal(r.status,201,JSON.stringify(r.data))
   const claim=await req('/api/judge/runner/claim','POST',{runnerId:'smoke'},true)
   assert.equal(claim.status,200,JSON.stringify(claim.data))
   const job=claim.data.job
   assert.equal(job.problemId,problemId)
   assert.equal(job.submissionId,r.data.submission.id)
   assert.equal((await req('/api/judge/runner/finish','POST',{runnerId:'smoke',submissionId:job.submissionId,leaseId:job.leaseId,verdict:'accepted',passedCases:job.totalCases,totalCases:job.totalCases,timeMs:10},true)).status,200)
   const detail=(await req('/api/judge/submissions/'+job.submissionId)).data.submission
   assert.equal(detail.status,'accepted');assert.equal(detail.passedCases,job.totalCases);assert.equal(detail.timeMs,null);assert.equal(detail.verification,'private-preview')
   assert.equal(JSON.stringify(detail).includes(releases.find(x=>x.problemId===problemId).digest),false)
   const history=await req('/api/judge/submissions?problemId='+problemId);assert.equal(history.status,200);assert.equal(history.data.submissions[0].id,job.submissionId);assert.equal('source' in history.data.submissions[0],false)
  }
  console.log('MINIFLARE — PASS full private registry, representative expanded contracts, redacted receipts and history')
 }

}finally{await mf.dispose();if(temporary)await rm(temporary,{recursive:true,force:true})}
