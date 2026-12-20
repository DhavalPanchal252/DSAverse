import {randomUUID} from 'node:crypto'
import {setTimeout as sleep} from 'node:timers/promises'
import {runRunner} from '../../apps/judge/runner.mjs'
import {probes,cancellationProbe,correctArray} from './probes.mjs'
const requireCheck=(condition,message)=>{if(!condition)throw Error(message)}
const terminal=new Set(['accepted','wrong-answer','compile-error','runtime-error','time-limit','memory-limit','output-limit','judge-error','cancelled'])
export async function verifyLiveSuite(api,executor,{log=()=>{},shouldStop=()=>false,deadlineMs=180000,pollMs=250}={}){
 const {request,registry}=api
 const problems='/api/judge/problems',submissions='/api/judge/submissions'
 let stopping=false,runnerFailure=false,runnerDone=false
 const status=async()=>{const response=await request(problems);requireCheck(response.status===200,'Judge status API failed');return response.data}
 requireCheck(!(await status()).ready,'Fixture unexpectedly ready before runner preflight')
 const task=runRunner(api.runnerConfig,{executor,stop:()=>stopping||shouldStop()}).catch(()=>{runnerFailure=true}).finally(()=>{runnerDone=true})
 const waitFor=async(read,match,label)=>{
  const end=Date.now()+deadlineMs
  while(Date.now()<end){
   requireCheck(!shouldStop(),'Verification interrupted')
   requireCheck(!runnerFailure&&!runnerDone&&executor.healthy(),'Runner stopped or became unhealthy')
   const value=await read()
   if(match(value))return value
   await sleep(pollMs)
  }
  throw Error(label+' did not complete within verification deadline')
 }
 const detail=async id=>{
  const response=await request(submissions+'/'+id)
  requireCheck(response.status===200,'Submission detail failed')
  return response.data.submission
 }
 const post=async probe=>{
  const payload={requestId:randomUUID(),problemId:probe.problemId,source:probe.source,language:'cpp20'}
  const response=await request(submissions,'POST',payload)
  requireCheck(response.status===201,'Submission creation failed for '+probe.name)
  const id=response.data.submission.id
  requireCheck(typeof id==='string','Missing receipt')
  const replay=await request(submissions,'POST',payload)
  requireCheck(replay.status===200&&replay.data.submission.id===id,'Idempotent receipt verification failed')
  const denied=await request(submissions+'/'+id,'GET',undefined,1)
  requireCheck(denied.status===404,'Cross-account submission access must be denied')
  return {id,payload}
 }
 try{
  await waitFor(status,s=>s.ready===true,'Runner readiness')
  const seen=[]
  for(const probe of probes){
   const {id,payload}=await post(probe)
   const d=await waitFor(()=>detail(id),s=>terminal.has(s.status),probe.name)
   requireCheck(d.status===probe.verdict,probe.name+': expected '+probe.verdict+', received '+d.status)
   requireCheck(d.source===payload.source&&d.verification==='private-preview'&&d.timeMs===null,'Private receipt mismatch')
   const r=registry.find(r=>r.problemId===probe.problemId)
   requireCheck(d.totalCases===r.totalCases&&d.passedCases===(d.status==='accepted'?r.totalCases:null),'Private case-count redaction mismatch')
   requireCheck(!['leaseId','suiteDigest','expected','input','output','diagnostics'].some(k=>Object.hasOwn(d,k)),'Private data escaped into detail')
   seen.push(id)
   log('PASS '+probe.name+' → '+d.status)
  }
  // Cancel after the job is acquired (not simply before the queue sees it).
  const {id}=await post(cancellationProbe)
  await waitFor(()=>detail(id),d=>d.status==='running','Cancellation job claim')
  const cancelled=await request(submissions+'/'+id+'/cancel','POST',{})
  requireCheck(cancelled.status===200&&cancelled.data.submission.status==='cancelled','Cancellation failed')
  seen.push(id)
  // A later accepted job proves the runner recovered after the cancelled job.
  // Use a second synthetic account to avoid hitting the first account's 10/minute quota.
  const next={requestId:randomUUID(),problemId:'array-sum',source:correctArray,language:'cpp20'}
  const after=await request(submissions,'POST',next,1)
  requireCheck(after.status===201,'Post-cancellation submission creation failed')
  const otherId=after.data.submission.id
  await waitFor(async()=>{const r=await request(submissions+'/'+otherId,'GET',undefined,1);requireCheck(r.status===200,'Second account receipt unavailable');return r.data.submission},d=>terminal.has(d.status),'Post-cancellation run').then(d=>requireCheck(d.status==='accepted','Runner did not recover after cancellation'))
  requireCheck((await detail(id)).status==='cancelled','Late verdict overwrote cancellation')
  const list=await request(submissions)
  requireCheck(list.status===200&&list.data.submissions.length===seen.length&&list.data.submissions.every(s=>seen.includes(s.id)&&!Object.hasOwn(s,'source')),'Own history isolation failed')
  requireCheck((await request(submissions+'/'+otherId)).status===404,'Second account isolation failed')
  log('PASS Cancellation, runner recovery, private receipt and account isolation')
  requireCheck((await request('/api/progress')).status===200&&(await request('/api/workspace')).status===200,'Existing learning APIs failed')
 }finally{
  stopping=true
  await task // Drain the bounded job before checking for leftovers or disposing the API.
 }
 requireCheck(!runnerFailure&&executor.healthy(),'Runner stopped unhealthy')
 await executor.assertClean()
 log('PASS No labeled judge containers remain')
}
