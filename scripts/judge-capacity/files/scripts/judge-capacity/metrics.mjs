// Operator-only aggregate snapshot. No learner identifiers, code or tests.
import {transport} from '../../apps/judge/runner.mjs'
const url=new URL(process.env.DSAVERSE_JUDGE_URL??'')
if(url.origin!==process.env.DSAVERSE_JUDGE_URL||!(url.protocol==='https:'||url.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(url.hostname)))throw Error('Configure the trusted HTTPS judge origin (loopback HTTP only)')
const token=process.env.JUDGE_RUNNER_TOKEN
if(!/^[A-Za-z0-9_-]{43,128}$/.test(token??''))throw Error('Configure the protected runner token')
const metrics=await transport({url:url.origin,token})('metrics',{})
const {profile,queued,running,heldCancelled,oldestQueuedMs,readyRunners,retained,recent24h,limits}=metrics
if(!['pilot','classroom'].includes(profile)||![queued,running,heldCancelled,readyRunners,retained,limits?.active,limits?.daily,limits?.history].every(v=>Number.isSafeInteger(v)&&v>=0)||!(oldestQueuedMs===null||Number.isSafeInteger(oldestQueuedMs)&&oldestQueuedMs>=0)||!Array.isArray(recent24h))throw Error('Invalid metrics response')
const statuses=new Set(['queued','running','accepted','wrong-answer','compile-error','runtime-error','time-limit','memory-limit','output-limit','judge-error','cancelled'])
if(!recent24h.every(r=>statuses.has(r.status)&&Number.isSafeInteger(r.count)&&r.count>=0))throw Error('Invalid metrics counts')
const daily=recent24h.reduce((n,r)=>n+r.count,0)
const warnings=[]
if(!readyRunners)warnings.push('No fresh runner heartbeat')
if(queued+running>=limits.active*0.8)warnings.push('Active queue at or above 80%')
if(daily>=limits.daily*0.8)warnings.push('Rolling daily submission budget at or above 80%')
if(retained>=limits.history*0.8)warnings.push('Retained history at or above 80%; plan verified backup/archive migration before admitting more submissions')
if(oldestQueuedMs!==null&&oldestQueuedMs>=120000)warnings.push('Oldest queued submission is at least two minutes old')
console.log(JSON.stringify({profile,queued,running,heldCancelled,oldestQueuedMs,readyRunners,retained,daily,recent24h:recent24h.map(({status,count})=>({status,count})),limits:{active:limits.active,daily:limits.daily,history:limits.history},warnings},null,2))
