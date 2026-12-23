// Actual local dry-run Worker + HTTP loopback + ephemeral SQLite.
// Synthetic receipts only: never connects to a remote server or executes student code.
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {performance} from 'node:perf_hooks'
import {openLocalApi} from '../judge-live/local-api.mjs'
import {transport} from '../../apps/judge/runner.mjs'
const bundle=process.argv[2]
if(!bundle||process.argv.length!==3)throw Error('Usage: node scripts/judge-capacity/burst-smoke.mjs <local dry-run index.js>')
const f=await openLocalApi(bundle,{accountCount:500,capacityProfile:'classroom'})
try{
 const send=transport(f.runnerConfig)
 const runners=Array.from({length:12},(_,i)=>'synthetic-'+i)
 await Promise.all(runners.map(runnerId=>send('heartbeat',{runnerId,suites:f.registry})))
 const start=performance.now()
 const rows=await Promise.all(Array.from({length:500},(_,account)=>f.request('/api/judge/submissions','POST',{requestId:randomUUID(),problemId:'array-sum',language:'cpp20',source:'int main(){}'},account)))
 for(const r of rows)assert.equal(r.status,201,JSON.stringify(r.data))
 assert.equal(new Set(rows.map(r=>r.data.submission.id)).size,500)
 const m=await send('metrics',{})
 assert.equal(m.queued,500);assert.equal(m.profile,'classroom')
 console.log('SIMULATED — PASS 500 concurrent HTTP admissions, '+Math.round(performance.now()-start)+' ms local elapsed')
 // Complete with synthetic verdicts, not the executor. Refresh heartbeat periodically.
 let completed=0
 while(completed<500){
  if(completed%120===0)await Promise.all(runners.map(runnerId=>send('heartbeat',{runnerId,suites:f.registry})))
  const claims=await Promise.all(runners.map(runnerId=>send('claim',{runnerId})))
  const jobs=claims.map((r,i)=>({job:r.job,runnerId:runners[i]})).filter(x=>x.job)
  assert.ok(jobs.length>0)
  assert.equal(new Set(jobs.map(x=>x.job.submissionId)).size,jobs.length)
  await Promise.all(jobs.map(({job,runnerId})=>send('finish',{runnerId,submissionId:job.submissionId,leaseId:job.leaseId,verdict:'accepted',passedCases:job.totalCases,totalCases:job.totalCases,timeMs:10})))
  completed+=jobs.length
 }
 const end=await send('metrics',{})
 assert.equal(end.queued,0);assert.equal(end.running,0);assert.equal(end.retained,500)
 assert.equal(end.recent24h.find(r=>r.status==='accepted').count,500)
 const own=await f.request('/api/judge/submissions','GET',undefined,499)
 assert.equal(own.data.submissions.length,1);assert.equal(own.data.submissions[0].status,'accepted')
 assert.equal((await f.request('/api/judge/submissions/'+rows[499].data.submission.id,'GET',undefined,0)).status,404)
 assert.equal((await f.request('/api/workspace','GET',undefined,499)).status,200)
 assert.equal((await f.request('/api/progress','GET',undefined,499)).status,200)
 console.log('SIMULATED — PASS 500 synthetic verdicts, complete history, account isolation and workspace/progress API')
 console.log('SIMULATION PASSED; no Docker/gVisor execution or real Cloudflare D1 throughput measured.')
}finally{await f.close()}
