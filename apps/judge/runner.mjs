import {fileURLToPath} from 'node:url'
import {setTimeout as sleep} from 'node:timers/promises'
import {loadPilot,manifest} from './suites.mjs'
import {makeExecutor,grade} from './executor.mjs'
import {loadPrivateRelease} from './private-release.mjs'
import {registryKey} from '../api/src/judge/registry.ts'
export function runnerConfig(env){
 const url=new URL(env.DSAVERSE_JUDGE_URL??'')
 if(url.origin!==env.DSAVERSE_JUDGE_URL||url.username||url.password||!(url.protocol==='https:'||url.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(url.hostname)))throw Error('Set an HTTPS origin (HTTP loopback only)')
 if(!/^[A-Za-z0-9_-]{43,128}$/.test(env.JUDGE_RUNNER_TOKEN??'')||!/^[-\w]{1,64}$/.test(env.JUDGE_RUNNER_ID??''))throw Error('Configure runner token and unique runner ID')
 const mode=env.JUDGE_MODE??'pilot'
 if(mode==='pilot'){
  if(env.JUDGE_PILOT_ACK!=='development-only'||env.JUDGE_PRIVATE_REGISTRY_KEY!==undefined)throw Error('Development-only pilot acknowledgement required')
 }else if(mode==='private-preview'){
  if(env.JUDGE_PRIVATE_ACK!=='development-only'||!env.JUDGE_SUITE_DIR||!(/^[a-f0-9]{64}$/.test(env.JUDGE_PRIVATE_REGISTRY_KEY??'')))throw Error('Private preview acknowledgement, directory and registry key required')
 }else throw Error('Unsupported judge mode')
 return {mode,key:env.JUDGE_PRIVATE_REGISTRY_KEY,url:url.origin,token:env.JUDGE_RUNNER_TOKEN,runnerId:env.JUDGE_RUNNER_ID,image:env.JUDGE_IMAGE_ID,docker:env.JUDGE_DOCKER_BIN||'/usr/bin/docker',directory:env.JUDGE_SUITE_DIR||fileURLToPath(new URL('./fixtures/',import.meta.url))}
}
export function transport(cfg,fetcher=fetch){
 return async(path,payload)=>{
  const response=await fetcher(cfg.url+'/api/judge/runner/'+path,{method:'POST',headers:{Authorization:'Bearer '+cfg.token,'Content-Type':'application/json'},body:JSON.stringify(payload),redirect:'error',signal:AbortSignal.timeout(10000)})
  if(!response.ok){const e=Error('Judge API rejected '+path+' ('+response.status+')');e.status=response.status;throw e}
  return response.json()
 }
}
// Jitter spreads independent hosts; bounded waits keep new submissions responsive.
export function idlePollMs(emptyClaims,random=Math.random){
 const base=Math.min(16000,1000*2**Math.min(4,Math.max(1,emptyClaims)))
 return Math.floor(base*(0.75+0.5*random()))
}
export async function runRunner(cfg,{executor=makeExecutor(cfg),send=transport(cfg),stop=()=>false}={}){
 const runnerId=cfg.runnerId
 let suites,registry
 if(cfg.mode==='private-preview'){
  const loaded=await loadPrivateRelease(cfg.directory)
  registry=loaded.registry;suites=loaded.suites
  if(await registryKey(registry)!==cfg.key)throw Error('Private release key mismatch')
 }else{const suite=await loadPilot(cfg.directory);suites=[suite];registry=[manifest(suite)]}
 await executor.preflight()
 const heartbeat=()=>send('heartbeat',{runnerId,suites:registry})
 await heartbeat()
 let pending=false,failed=false,emptyClaims=0
 const interval=setInterval(async()=>{if(pending||!executor.healthy())return;pending=true;try{await heartbeat();failed=false}catch{failed=true}finally{pending=false}},15000)
 try{
  while(!stop()&&executor.healthy()){
   try{
    if(failed){await heartbeat();failed=false}
    const {job}=await send('claim',{runnerId})
    if(!job){await sleep(idlePollMs(++emptyClaims));continue}
    emptyClaims=0
    if(!job.leaseId||!job.submissionId||!Number.isSafeInteger(job.leaseUntil))throw Error('Invalid job lease')
    const suite=suites.find(s=>s.problemId===job.problemId&&s.version===job.version&&s.digest===job.digest&&s.cases.length===job.totalCases)
    if(!suite)throw Error('Runner received a job outside its pinned release')
    const verdict=await grade(executor,job,suite)
    const payload={runnerId,submissionId:job.submissionId,leaseId:job.leaseId,...verdict}
    // Retry the same terminal receipt after a lost response; never change its contents.
    while(Date.now()<job.leaseUntil){
     try{await send('finish',payload);break}catch(e){if(e.status===409||e.status===400)break;await sleep(2000)}
    }
    if(!executor.healthy())throw Error('Sandbox cleanup failed')
   }catch{if(!executor.healthy())break;await sleep(idlePollMs(++emptyClaims))}
  }
 }finally{clearInterval(interval)}
 if(!executor.healthy())throw Error('Executor unhealthy; inspect host before restarting')
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 let stopping=false
 process.on('SIGINT',()=>{stopping=true})
 process.on('SIGTERM',()=>{stopping=true})
 Promise.resolve().then(()=>runRunner(runnerConfig(process.env),{stop:()=>stopping})).catch(()=>{console.error('Judge runner stopped: verify configuration, sandbox preflight, API, and cleanup. No learner data logged.');process.exitCode=1})
}
