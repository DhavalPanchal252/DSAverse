// Explicit staging-only read checks. Do not follow redirects, log response bodies or send learner credentials.
import {fileURLToPath} from 'node:url'
import {resolve,join} from 'node:path'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {readPlan,validatePlan,phaseFlags,root} from './plan.mjs'
import {config as opsConfig,fetchReport as opsFetch} from '../judge-operations/ops.mjs'
import {config as archiveConfig,fetchReport as archiveFetch} from '../judge-archive/archive.mjs'
const sha=b=>createHash('sha256').update(b).digest('hex')
const exact=(x,keys)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))
const requireCheck=(ok,stage)=>{if(!ok)throw Error(stage)}
async function bounded(r,max){
 if(!r.body)throw Error('Missing response')
 const reader=r.body.getReader(),chunks=[];let bytes=0
 try{while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>max){await reader.cancel();throw Error('Oversized response')}chunks.push(value)}}finally{reader.releaseLock()}
 return Buffer.concat(chunks)
}
async function json(r,status=200){
 requireCheck(r.status===status&&r.headers.get('content-type')?.includes('application/json'),'JSON route')
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await bounded(r,32768)))
}
export async function checkIdentity(plan,phase,fetcher=fetch){
 validatePlan(plan)
 const flags=phaseFlags(phase),r=await fetcher(plan.staging.origin+'/api/deployment',{method:'GET',redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)})
 const d=await json(r)
 requireCheck(exact(d,['environment','release','judgeEnabled','admissionsPaused'])&&d.environment==='staging'&&d.release===plan.releaseCommit&&d.judgeEnabled===flags.judgeEnabled&&d.admissionsPaused===flags.admissionsPaused&&r.headers.get('cache-control')?.includes('no-store'),'Staging release identity')
 return d
}
export async function smoke({plan,phase,env,expected,fetcher=fetch,ops=opsFetch,archive=archiveFetch,now=Date.now}){
 const p=validatePlan(plan),flags=phaseFlags(phase)
 const oc=opsConfig(env),ac=archiveConfig(env)
 requireCheck(oc.origin===p.staging.origin&&ac.origin===p.staging.origin&&oc.token!==ac.token,'Operator origin or token mismatch')
 const get=(path,method='GET',headers={})=>fetcher(p.staging.origin+path,{method,headers,redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(20000)})
 // Verify the public deployment identity before sending any operator credential.
 await checkIdentity(p,phase,fetcher)
 const finished=[]
 for(const path of ['/','/roadmap','/playground?problem=array-sum']){
  const r=await get(path,'GET',{Accept:'text/html'})
  requireCheck(r.status===200&&r.headers.get('content-type')?.includes('text/html')&&sha(await bounded(r,131072))===expected.indexSha256,'SPA routing or build mismatch')
 }
 finished.push('same-origin SPA and deep links')
 const health=await json(await get('/api/health'))
 requireCheck(health.success===true&&health.status==='healthy','API health')
 const sessionResponse=await get('/api/auth/session'),session=await json(sessionResponse)
 requireCheck(exact(session,['user','configured'])&&session.user===null&&session.configured===true&&sessionResponse.headers.get('cache-control')?.includes('no-store'),'Anonymous session or OAuth configuration')
 for(const path of ['/api/progress','/api/workspace','/api/judge/submissions'])await json(await get(path),401)
 await json(await get('/api/__dsaverse_staging_missing','GET',{Accept:'text/html'}),404)
 finished.push('API routing and anonymous account isolation')
 // This does not follow the OAuth redirect or authenticate an account.
 const oauth=await fetcher(p.staging.origin+'/api/auth/github/start',{method:'GET',redirect:'manual',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)})
 const location=new URL(oauth.headers.get('location')??'')
 const cookie=oauth.headers.get('set-cookie')??''
 requireCheck(oauth.status===302&&location.origin==='https://github.com'&&location.pathname==='/login/oauth/authorize'&&location.searchParams.get('redirect_uri')===p.staging.origin+'/api/auth/github/callback'&&location.searchParams.get('client_id')===p.staging.githubClientId&&location.searchParams.get('code_challenge_method')==='S256'&&/^[A-Za-z0-9_-]{43}$/.test(location.searchParams.get('state')??'')&&/^[A-Za-z0-9_-]{43}$/.test(location.searchParams.get('code_challenge')??'')&&cookie.startsWith('__Host-dsaverse_oauth=')&&/;\s*Secure(?:;|$)/i.test(cookie)&&/;\s*HttpOnly(?:;|$)/i.test(cookie)&&/;\s*SameSite=Lax(?:;|$)/i.test(cookie)&&/;\s*Path=\/(?:;|$)/i.test(cookie)&&!/;\s*Domain=/i.test(cookie),'OAuth callback or secure cookie')
 // Never print Location, Set-Cookie, state or verifier.
 finished.push('OAuth redirect and secure cookie (login still requires manual test)')
 for(const [name,content] of [['clang.wasm','application/wasm'],['sysroot.tar','application/x-tar']]){
  const r=await get('/compiler/browsercc/'+name,'HEAD'),info=expected.split[name]
  requireCheck(info&&r.status===200&&r.headers.get('content-type')?.startsWith(content)&&r.headers.get('etag')==='"'+info.sha256+'"'&&r.headers.get('x-dsaverse-asset-bytes')===String(info.bytes),'Compiler binary route')
 }
 for(const name of ['index.js','clang.js','lld.js','lld.wasm']){
  const r=await get('/compiler/browsercc/'+name,'HEAD')
  requireCheck(r.status===200&&!r.headers.get('content-type')?.includes('text/html'),'Browser compiler asset missing')
 }
 finished.push('compiler route headers (manual browser compilation still required)')
 const status=await ops(oc,'status',{},fetcher)
 requireCheck(Math.abs(now()-status.observedAt)<=120000&&status.retentionIndex&&status.profile==='pilot'&&status.judgeEnabled===flags.judgeEnabled&&status.repairEnabled===false&&status.expiry.leaseAnomalies===0&&!status.alerts.includes('invalid-judge-configuration'),'Judge operations readiness')
 if(flags.judgeEnabled)requireCheck(status.enrolledProblems===p.judge.expectedProblems&&status.readyRunners>=1,'Pinned release or runner is not ready')
 if(phase==='closed')requireCheck(status.queued===0&&status.running===0&&status.heldCancelled===0,'Staging not drained')
 const review=await archive(ac,'plan',{reviewDays:14},fetcher)
 requireCheck(Math.abs(now()-review.observedAt)<=120000&&!review.reclaimEnabled&&!review.restoreEnabled&&!review.capacityExpanded,'Archive schema or mutation flags')
 finished.push('D1 operations/retention and archive schema; mutations disabled')
 return {mode:'staging-read-smoke',phase,release:p.releaseCommit,checks:finished,readyRunners:status.readyRunners,queued:status.queued,running:status.running,heldCancelled:status.heldCancelled,liveSandboxVerified:false}
}
function expectedBuild(plan,project=root){
 const dir=join(project,'apps/api/.wrangler','dsaverse-assets-'+plan.releaseCommit)
 const manifest=JSON.parse(readFileSync(join(dir,'compiler/browsercc/chunks/manifest.json'),'utf8'))
 return {indexSha256:sha(readFileSync(join(dir,'index.html'))),split:manifest.files}
}
async function main(args){
 const [path,phase,ack,...extra]=args
 if(!path||!phase||ack!=='--confirm-staging-read-only'||extra.length)throw Error('Explicit staging confirmation required')
 const plan=readPlan(path),result=await smoke({plan,phase,expected:expectedBuild(plan),env:process.env})
 console.log(JSON.stringify(result,null,2))
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1]))main(process.argv.slice(2)).catch(()=>{console.error('Staging smoke stopped: verify the exact deployed release/phase, assets, OAuth, local operator credentials, migration and runner readiness. No response bodies or credentials printed.');process.exitCode=1})
