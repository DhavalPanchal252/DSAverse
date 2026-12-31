// Read-only smoke; exact free-public endpoint, no credentials, no response dumps.
import {fileURLToPath} from 'node:url'
import {resolve,join} from 'node:path'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {readPublicPlan,validatePublicPlan,configStem} from './plan.mjs'
import {root} from '../judge-staging/plan.mjs'
const sha=b=>createHash('sha256').update(b).digest('hex')
const check=(ok,stage)=>{if(!ok)throw Error(stage)}
async function bounded(r,max){
 if(!r.body)throw Error('Missing response')
 const reader=r.body.getReader(),chunks=[];let bytes=0
 try{while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>max){await reader.cancel();throw Error('Oversized response')}chunks.push(value)}}finally{reader.releaseLock()}
 return Buffer.concat(chunks)
}
async function json(r,status=200){check(r.status===status&&r.headers.get('content-type')?.includes('application/json'),'JSON route');return JSON.parse(await bounded(r,32768))}
export async function smokePublic({plan,expected,manifest,fetcher=fetch}){
 const p=validatePublicPlan(plan),get=(path,method='GET',redirect='error',headers={})=>fetcher(p.origin+path,{method,headers,redirect,credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(20000)})
 const idRes=await get('/api/deployment'),id=await json(idRes)
 check(id.environment==='free-public'&&id.identitiesReady===true&&id.signupOpen===p.signupOpen&&id.accountLimit===p.accountLimit&&id.dailyEnrollment===p.dailyEnrollment&&id.providers?.github===true&&id.providers?.google===Boolean(p.googleClientId)&&id.release===p.releaseCommit&&id.judgeEnabled===false&&id.admissionsPaused===true&&id.progressValidatorReady===true&&idRes.headers.get('cache-control')?.includes('no-store'),'Release identity / D1 migration')
 for(const path of ['/','/roadmap','/playground?problem=array-sum']){
  const r=await get(path,'GET','error',{Accept:'text/html'})
  check(r.status===200&&r.headers.get('content-type')?.includes('text/html')&&sha(await bounded(r,131072))===expected.indexSha256,'SPA / release HTML')
 }
 const s=await get('/api/auth/session'),session=await json(s)
 check(session.user===null&&session.publicAuth===true&&session.signupOpen===p.signupOpen&&session.providers?.github===true&&session.providers?.google===Boolean(p.googleClientId)&&session.configured===true&&session.browserOnly===true&&s.headers.get('cache-control')?.includes('no-store'),'Anonymous session configuration')
 for(const p of ['/api/progress','/api/workspace','/api/judge/submissions'])await json(await get(p),401)
 for(const p of ['/api/judge/runner/claim','/api/judge/ops/status','/api/judge/archive/status'])await json(await get(p),403)
 await json(await get('/api/__dsaverse_free_missing'),404)
 for(const provider of p.googleClientId?['github','google']:['github']){
  const google=provider==='google',oauth=await get('/api/auth/'+provider+'/start','GET','manual'),location=new URL(oauth.headers.get('location')??''),cookie=oauth.headers.get('set-cookie')??''
  check(oauth.status===302&&location.origin===(google?'https://accounts.google.com':'https://github.com')&&location.pathname===(google?'/o/oauth2/v2/auth':'/login/oauth/authorize')&&location.searchParams.get('redirect_uri')===p.origin+'/api/auth/'+provider+'/callback'&&location.searchParams.get('client_id')===(google?p.googleClientId:p.githubClientId)&&location.searchParams.get('code_challenge_method')==='S256'&&/^[A-Za-z0-9_-]{43}$/.test(location.searchParams.get('state')??'')&&/^[A-Za-z0-9_-]{43}$/.test(location.searchParams.get('code_challenge')??'')&&location.searchParams.get('scope')===(google?'openid profile':'')&&(!google||/^[A-Za-z0-9_-]{43}$/.test(location.searchParams.get('nonce')??''))&&cookie.startsWith('__Host-dsaverse_public_'+provider+'=')&&/;\s*Secure(?:;|$)/i.test(cookie)&&/;\s*HttpOnly(?:;|$)/i.test(cookie)&&/;\s*SameSite=Lax(?:;|$)/i.test(cookie)&&/;\s*Path=\/(?:;|$)/i.test(cookie)&&!/;\s*Domain=/i.test(cookie),'OAuth redirect/cookie '+provider)
 }
 check(/^free-loader\.[a-f0-9]{24}\.js$/.test(expected.loader),'Loader name')
 const loaderRes=await get('/compiler/browsercc/'+expected.loader)
 check(loaderRes.status===200&&loaderRes.headers.get('cache-control')?.includes('immutable')&&sha(await bounded(loaderRes,32768)).startsWith(expected.loader.split('.')[1]),'Static compiler loader')
 for(const name of ['index.js','clang.js','lld.js','lld.wasm']){
  const r=await get('/compiler/browsercc/'+name,'HEAD');check(r.status===200&&!r.headers.get('content-type')?.includes('text/html'),'Static compiler asset')
 }
 for(const name of ['clang.wasm','sysroot.tar']){
  const parts=manifest[name]?.parts;check(Array.isArray(parts)&&parts.length>=1&&parts.length<=16,'Manifest')
  for(const [i,c] of parts.entries()){
   check(typeof c.sha256==='string'&&/^[a-f0-9]{64}$/.test(c.sha256)&&c.path==='/compiler/browsercc/chunks/'+name+'.'+i+'.'+c.sha256.slice(0,24)+'.bin','Manifest chunk path')
   const r=await get(c.path,'HEAD');check(r.status===200&&!r.headers.get('content-type')?.includes('text/html')&&r.headers.get('cache-control')?.includes('immutable'),'Immutable static compiler chunk')
  }
 }
 return {mode:'free-public-read-smoke',release:p.releaseCommit,checks:['release identity and D1 schema','deep-link SPA','anonymous account isolation','all judge operations disabled','OAuth redirect and secure cookie','compiler asset headers and loader hash'],privateJudgeEnabled:false,liveLoginAndBrowserCompileRequired:true}
}
async function main(){
 const [file,ack,...rest]=process.argv.slice(2);if(!file||ack!=='--confirm-public-read-only'||rest.length)throw Error('Explicit free read-only confirmation required')
 const plan=readPublicPlan(file),dir=join(root,'apps/api/.wrangler'),expected=JSON.parse(readFileSync(join(dir,configStem(plan)+'-assets.json'),'utf8')),manifest=JSON.parse(readFileSync(join(dir,'dsaverse-free-assets-'+plan.releaseCommit,'compiler/browsercc/chunks/manifest.json'),'utf8')).files
 console.log(JSON.stringify(await smokePublic({plan,expected,manifest}),null,2))
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1]))main().catch(()=>{console.error('Public-auth smoke stopped. Verify the reviewed URL/release, migration, OAuth and static asset headers. No response bodies or credentials printed.');process.exitCode=1})
