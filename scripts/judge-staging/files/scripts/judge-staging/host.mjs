// Dedicated Linux host only. No sudo, Docker installation, remote shell or cloud provisioning.
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {access,constants} from 'node:fs/promises'
import {spawnSync} from 'node:child_process'
import {readPlan,validatePlan,requireCleanCommit} from './plan.mjs'
import {checkIdentity} from './smoke.mjs'
import {runnerConfig,runRunner} from '../../apps/judge/runner.mjs'
import {loadPrivateRelease} from '../../apps/judge/private-release.mjs'
import {registryKey} from '../../apps/api/src/judge/registry.ts'
import {makeExecutor} from '../../apps/judge/executor.mjs'
import {verifyIsolation} from '../judge-live/probes.mjs'
export function hostConfig(plan,env,platform=process.platform,uid=process.getuid?.()){
 validatePlan(plan)
 if(platform!=='linux'||!Number.isSafeInteger(uid)||uid===0)throw Error('Use a dedicated non-root Linux runner service')
 const cfg=runnerConfig(env)
 if(cfg.mode!=='private-preview'||cfg.url!==plan.staging.origin||cfg.key!==plan.judge.registryKey||cfg.image!==plan.judge.imageId||cfg.docker!=='/usr/bin/docker'||!/^staging-[A-Za-z0-9_-]{1,55}$/.test(cfg.runnerId))throw Error('Runner does not match the staging plan')
 if(['JUDGE_ARCHIVE_KEY','JUDGE_ARCHIVE_TOKEN','JUDGE_OPERATIONS_TOKEN','GITHUB_CLIENT_SECRET','CLOUDFLARE_API_TOKEN'].some(k=>env[k]!==undefined))throw Error('Keep runner and operator/cloud credentials separate')
 return cfg
}
export async function validateRelease(plan,cfg,load=loadPrivateRelease){
 const release=await load(cfg.directory)
 if(release.registry.length!==plan.judge.expectedProblems||await registryKey(release.registry)!==cfg.key)throw Error('Private release mismatch')
 return release.registry.length
}
async function main(args){
 const [action,path,ack,bundle,...extra]=args
 if(!['verify','rehearse','start'].includes(action)||!path||ack!=='--ack-isolated-staging-linux-host'||extra.length||(action==='rehearse')!==Boolean(bundle))throw Error('Explicit staging host acknowledgement required')
 const plan=readPlan(path),cfg=hostConfig(plan,process.env)
 requireCleanCommit(plan)
 await validateRelease(plan,cfg);await access(cfg.docker,constants.X_OK)
 if(action==='rehearse'){
  // Child uses only the reviewed local Worker bundle and fixed synthetic suite, not staged credentials.
  const cli=fileURLToPath(new URL('../judge-live/live-verify.mjs',import.meta.url))
  const result=spawnSync(process.execPath,[cli,'--ack-isolated-linux-host',resolve(bundle)],{env:{PATH:'/usr/bin:/bin',LANG:'C',JUDGE_IMAGE_ID:cfg.image},stdio:'inherit',timeout:1800000})
  if(result.status!==0)throw Error('Live host rehearsal did not finish')
  return
 }
 const executor=makeExecutor(cfg)
 await verifyIsolation(executor)
 if(action==='verify'){console.log('STAGING HOST CHECK PASSED — pinned private release, real isolated synthetic C++ probe, no live admissions.');return}
 // Check the exact deployed release and explicitly paused phase before sending a runner token.
 await checkIdentity(plan,'drain')
 let stopping=false
 process.on('SIGINT',()=>{stopping=true})
 process.on('SIGTERM',()=>{stopping=true})
 await runRunner(cfg,{executor,stop:()=>stopping})
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1]))main(process.argv.slice(2)).catch(()=>{console.error('Staging runner stopped. Check dedicated Linux host, reviewed Docker/gVisor image, private release, exact staging plan, clean release and safe phase. No learner data or credentials printed.');process.exitCode=1})
