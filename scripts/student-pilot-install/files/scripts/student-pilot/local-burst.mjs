// Synthetic, ephemeral Miniflare/D1 only. No production URL, OAuth call,
// Wrangler deploy, remote DB, actual account, secret or .dev.vars is used.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {createHash,randomBytes,randomUUID} from 'node:crypto'
import {publicConfig} from '../public-auth/plan.mjs'
import {allowedRows} from '../../apps/api/src/allowed-rows.ts'
const root=fileURLToPath(new URL('../../',import.meta.url))
const reqApi=createRequire(new URL('../../apps/api/package.json',import.meta.url))
const reqWrangler=createRequire(reqApi.resolve('wrangler/package.json'))
const origin='https://dsaverse-free.syntheticacct.workers.dev'
const groups=['launch','idle','progress','draft','cases','events','recovery']
export const cohortSizes=[20,50,100,300]
const groupTotals=()=>Object.fromEntries(groups.map(g=>[g,{requests:0,rowsRead:0,rowsWritten:0,maxQueries:0,maxStatements:0,latencies:[]}]))
// The instrumentation exists only in this test bundle. first() is represented
// by all()[0] for these unique/one-row queries so local D1 metadata is available.
// The actual application modules and transaction boundaries are unchanged.
const fixtureWrapper=`
import app from './apps/api/src/index.ts'
export default {async fetch(request,env){
 const stat={rowsRead:0,rowsWritten:0,queries:0,statements:0}
 const record=result=>{
  const meta=result?.meta
  if(!Number.isSafeInteger(meta?.rows_read)||!Number.isSafeInteger(meta?.rows_written))throw Error('Missing local D1 row metadata')
  stat.rowsRead+=meta.rows_read;stat.rowsWritten+=meta.rows_written;stat.statements++
  return result
 }
 const db=env.DB,unpack=new WeakMap()
 function wrap(raw){
  const statement={
   bind(...args){return wrap(raw.bind(...args))},
   async first(){stat.queries++;return record(await raw.all()).results[0]??null},
   async all(){stat.queries++;return record(await raw.all())},
   async run(){stat.queries++;return record(await raw.run())}
  }
  unpack.set(statement,raw);return statement
 }
 const instrumented={
  prepare(sql){if(request.headers.get('X-Synthetic-D1-Failure')==='1')throw Error('Synthetic D1 quota outage');return wrap(db.prepare(sql))},
  async batch(statements){stat.queries++;return (await db.batch(statements.map(s=>unpack.get(s)))).map(record)}
 }
 const r=await app.fetch(request,{...env,DB:instrumented})
 const headers=new Headers(r.headers);headers.set('X-Pilot-Local-Metrics',JSON.stringify(stat))
 return new Response(r.body,{status:r.status,headers})
}}
`
function percentile(a,p){return a.length?Math.round(a.slice().sort((x,y)=>x-y)[Math.ceil(a.length*p)-1]*10)/10:0}
async function pooled(items,n,fn){
 let i=0,failed
 await Promise.all(Array.from({length:Math.min(n,items.length)},async()=>{while(!failed&&i<items.length){const item=items[i++];try{await fn(item)}catch(e){failed=e}}}))
 if(failed)throw failed
}
export async function localBurst(students=20,{concurrency=30}={}){
 if(!cohortSizes.includes(students)||!Number.isSafeInteger(concurrency)||concurrency<1||concurrency>60)throw Error('Invalid synthetic cohort or concurrency')
 const {Miniflare,convertV4MiniflareOptions,Log,LogLevel}=reqWrangler('miniflare')
 const {build}=reqWrangler('esbuild')
 const script=(await build({stdin:{contents:fixtureWrapper,resolveDir:root,sourcefile:'pilot-local-fixture.ts',loader:'ts'},bundle:true,format:'esm',platform:'browser',write:false})).outputFiles[0].text
 const cfg=publicConfig({version:1,releaseCommit:'ab'.repeat(20),origin,workerName:'dsaverse-free',databaseName:'dsaverse-free',databaseId:randomUUID(),githubClientId:'SyntheticClient',googleClientId:null,signupOpen:false,accountLimit:students,dailyEnrollment:10})
 const opts={modules:true,script,compatibilityDate:cfg.compatibility_date,d1Databases:{DB:'student-pilot-local-only'},d1Persist:false,bindings:{...cfg.vars,GITHUB_CLIENT_SECRET:'synthetic-not-real'},outboundService:async()=>new Response('External requests disabled',{status:403}),...(Log&&LogLevel?{log:new Log(LogLevel.NONE)}:{})}
 const mf=new Miniflare(convertV4MiniflareOptions?convertV4MiniflareOptions(opts):opts)
 const stats=groupTotals(),keys=[...allowedRows].slice(0,20),now=Date.now(),day=new Date(now).toISOString().slice(0,10)
 assert.equal(keys.length,20)
 const learners=Array.from({length:students},(_,i)=>({id:'gh:'+(i+1),token:randomBytes(32).toString('base64url'),i:i+1,tag:'',cursor:0}))
 const started=performance.now()
 try{
  const db=await mf.getD1Database('DB')
  const dir=new URL('../../apps/api/migrations/',import.meta.url)
  const migrations=readdirSync(dir).filter(n=>/^000[1-9]_.+\.sql$/.test(n)).sort()
  assert.equal(migrations.length,9)
  for(const name of migrations){
   const raw=readFileSync(new URL(name,dir),'utf8').replace(/^--.*$/gm,'')
   const triggers=[],rest=raw.replace(/CREATE TRIGGER[\s\S]*?^END;/gm,t=>{triggers.push(t);return ''})
   await db.batch([...rest.split(';').map(s=>s.trim()).filter(Boolean),...triggers].map(s=>db.prepare(s)))
  }
  const bind=(sql,...values)=>db.prepare(sql).bind(...values)
  let seed=[]
  async function flush(){if(seed.length){await db.batch(seed);seed=[]}}
  for(const u of learners){
   seed.push(bind('INSERT INTO users VALUES(?,?,?,?,?)',u.id,String(u.i),'synthetic'+u.i,now,now))
   seed.push(bind('INSERT INTO sessions VALUES(?,?,?)',createHash('sha256').update(u.token).digest('base64url'),u.id,now+3600000))
   for(const key of keys)seed.push(bind('INSERT INTO roadmap_progress VALUES(?,?,?,?,?,?)',u.id,key,0,0,'synthetic-note-'+u.i,now))
   seed.push(bind('INSERT INTO workspace_clock VALUES(?,?)',u.id,12))
   for(let i=1;i<=8;i++)seed.push(bind('INSERT INTO workspace_items VALUES(?,?,?,?,?,?)',u.id,'draft:pilot-'+i,i,JSON.stringify('// seed '+u.i+'\n'+'// abcdefghijk\n'.repeat(120)),null,null))
   for(let i=9;i<=12;i++){const id='seed-'+i,value={kind:'run',id,day,at:now,problem:'array-sum',outcome:'samples-passed'};seed.push(bind('INSERT INTO workspace_items VALUES(?,?,?,?,?,?)',u.id,'event:run:'+id,i,JSON.stringify(value),day,null))}
   if(seed.length>=80)await flush()
  }
  await flush()
  async function size(){try{const pages=await db.prepare('PRAGMA page_count').first(),bytes=await db.prepare('PRAGMA page_size').first();return Number(pages?.page_count)*Number(bytes?.page_size)||null}catch{return null}}
  const seedBytes=await size()
  async function request(u,g,path,{method='GET',body,expected=200,tag,as,fault=false}={}){
   const start=performance.now(),r=await mf.dispatchFetch(origin+path,{method,headers:{Cookie:'__Host-dsaverse_session='+u.token,'X-DSAverse-User':as??u.id,Origin:origin,'Content-Type':'application/json',...(tag?{'If-None-Match':tag}:{}),...(fault?{'X-Synthetic-D1-Failure':'1'}:{})},body:body===undefined?undefined:JSON.stringify(body),redirect:'manual'})
   assert.equal(r.status,expected,g+' '+path+' '+(r.status===expected?'':(await r.text()).slice(0,200)))
   const m=JSON.parse(r.headers.get('X-Pilot-Local-Metrics')??'null')
   assert.ok(m&&['rowsRead','rowsWritten','queries','statements'].every(k=>Number.isSafeInteger(m[k])&&m[k]>=0),'invalid local D1 metrics')
   const s=stats[g];s.requests++;s.rowsRead+=m.rowsRead;s.rowsWritten+=m.rowsWritten;s.maxQueries=Math.max(s.maxQueries,m.queries);s.maxStatements=Math.max(s.maxStatements,m.statements)
   const data=expected===304?null:await r.json();s.latencies.push(performance.now()-start)
   return {data,etag:r.headers.get('etag')}
  }
  const session=async(u,g)=>assert.equal((await request(u,g,'/api/auth/session')).data.user.id,u.id)
  const progress=async(u,g,conditional=false)=>{
   const p=await request(u,g,'/api/progress',conditional?{expected:304,tag:u.tag}:{})
   if(!conditional){assert.ok(p.etag);u.tag=p.etag}
   return p.data
  }
  const feed=async(u,g)=>{const p=(await request(u,g,'/api/workspace?after='+u.cursor)).data;assert.ok(!p.more);u.cursor=p.next;return p.items}
  await pooled(learners,concurrency,async u=>{
   await session(u,'launch');const p=await progress(u,'launch');assert.equal(p.state[keys[0]].note,'synthetic-note-'+u.i);assert.equal((await feed(u,'launch')).length,12)
  })
  await pooled(learners,concurrency,async u=>{await session(u,'idle');await progress(u,'idle',true);assert.deepEqual(await feed(u,'idle'),[])})
  await pooled(learners,concurrency,async u=>{
   const mutations=keys.slice(0,3).map(key=>({id:randomUUID(),key,patch:{done:true,note:'updated-'+u.i},mode:'edit'}))
   const p=await request(u,'progress','/api/progress',{method:'PATCH',body:{changes:mutations}})
   assert.deepEqual(p.data.accepted,mutations.map(m=>m.id));const current=await progress(u,'progress');assert.equal(current.state[keys[0]].note,'updated-'+u.i)
   u.mutations=mutations
   const doc=(await request(u,'draft','/api/workspace?key=draft:pilot-1')).data.item;assert.equal(doc.revision,1)
   assert.match(doc.value,new RegExp('^// seed '+u.i+'\\n'))
   const changed='// private synthetic '+u.i+'\nint main(){return 0;}'
   const patch=(await request(u,'draft','/api/workspace',{method:'PATCH',body:{changes:[{key:'draft:pilot-1',base:doc.revision,value:changed}]}})).data.items[0]
   assert.equal(patch.value,changed);u.draft=patch;await feed(u,'draft')
   const value={cases:[{id:'case-1',name:'Case',input:String(u.i),expected:'0'}],active:'case-1'}
   assert.deepEqual((await request(u,'cases','/api/workspace',{method:'PATCH',body:{changes:[{key:'cases:pilot-1',base:0,value}]}})).data.items[0].value,value);await feed(u,'cases')
   const evs=Array.from({length:3},(_,i)=>({key:'event:run:new-'+i,base:0,value:{kind:'run',id:'new-'+i,day,at:now,problem:'array-sum',outcome:'samples-passed'}}))
   assert.equal((await request(u,'events','/api/workspace',{method:'PATCH',body:{changes:evs}})).data.items.length,3);await feed(u,'events')
  })
  await pooled(learners,concurrency,async u=>{
   // Duplicate receipt must not overwrite a newer edit, stale draft CAS must
   // return the authoritative current value, and wrong-account header is rejected.
   const latest={...u.mutations[0],id:randomUUID(),patch:{note:'newer-'+u.i}}
   await request(u,'recovery','/api/progress',{method:'PATCH',body:{changes:[latest]}})
   await request(u,'recovery','/api/progress',{method:'PATCH',body:{changes:u.mutations}})
   assert.equal((await progress(u,'recovery')).state[keys[0]].note,'newer-'+u.i)
   const stale=(await request(u,'recovery','/api/workspace',{method:'PATCH',body:{changes:[{key:'draft:pilot-1',base:1,value:'stale'}]}})).data.items[0]
   assert.deepEqual(stale,u.draft)
   await request(u,'recovery','/api/workspace',{as:learners[u.i%students].id,expected:409})
   await request(u,'recovery','/api/progress',{expected:503,fault:true})
   assert.deepEqual((await request(u,'recovery','/api/workspace?key=draft:pilot-1')).data.item,u.draft)
   const cases=(await request(u,'recovery','/api/workspace?key=cases:pilot-1')).data.item
   assert.equal(cases.value.cases[0].input,String(u.i))
  })
  const finalBytes=await size()
  const measurements=Object.fromEntries(groups.map(g=>{const {latencies,...s}=stats[g];return [g,{...s,p95Ms:percentile(latencies,.95)}]}))
  for(const g of groups)assert.ok(measurements[g].requests>0&&measurements[g].rowsRead>0,'missing row counts '+g)
  return {kind:'local-synthetic-pilot-v1',students,concurrency,seedProgressRows:20,seedWorkspaceItems:12,measurements,seedBytes,finalBytes,elapsedMs:Math.round(performance.now()-started),checks:{isolated:true,conditionalProgress:true,receiptReplay:true,staleDraft:true,quotaFailureRecovery:true,testCasesPreserved:true},limitations:['No production traffic, student data, OAuth, real account quotas or actual C++ execution','Local D1 metadata (first uses all for measurement); estimates are not billed usage.','Bounded local request waves, not simultaneous 300 browser sessions; runtime latency is not production latency.']}
 }finally{await mf.dispose()}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{if(process.argv.length!==4||process.argv[3]!=='--confirm-local-only')throw Error('Usage: node scripts/student-pilot/local-burst.mjs 20|50|100|300 --confirm-local-only')
 console.log(JSON.stringify(await localBurst(Number(process.argv[2])),null,2))
 }catch(e){console.error('Local pilot audit failed:',e.message);process.exitCode=1}
}
