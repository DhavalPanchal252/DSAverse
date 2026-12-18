/** Read-only HTTP smoke check against a running local DSAverse development server. */
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { compilerFiles } from '../compiler/prepare.mjs'
export function localOrigin(value){
 const u=new URL(value)
 if(u.protocol!=='http:'||!['localhost','127.0.0.1','[::1]'].includes(u.hostname)||u.username||u.password||u.pathname!=='/'||u.search||u.hash)
  throw Error('Use a local HTTP origin, e.g. http://localhost:5173')
 return u.origin
}
const type=r=>r.headers.get('content-type')??''
async function prefix(r,length=512){
 if(!r.body)return new Uint8Array()
 const reader=r.body.getReader(),out=new Uint8Array(length);let offset=0
 try{while(offset<length){const {done,value}=await reader.read();if(done)break;const part=value.subarray(0,length-offset);out.set(part,offset);offset+=part.length}}finally{try{await reader.cancel()}catch{/* stream already finished */}reader.releaseLock()}
 return out.subarray(0,offset)
}
export async function smokePlatform(value,fetcher=fetch){
 const origin=localOrigin(value),checks=[]
 async function request(path,options={}){
  return fetcher(origin+path,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000),...options})
 }
 async function check(name,fn){try{const detail=await fn();checks.push({name,ok:true,detail:detail??'OK'})}catch(e){checks.push({name,ok:false,detail:e instanceof Error?e.message:String(e)})}}
 async function getJson(path){const r=await request(path);assert.ok(r.ok,path+' HTTP '+r.status);assert.match(type(r),/json/i,path+' must serve JSON, not SPA fallback');return r.json()}
 for(const path of ['/','/roadmap','/learn/arrays','/problem/array-sum?tab=solution','/problem/bs-gas-stations?tab=solution','/practice','/playground?problem=array-sum','/visualize','/dashboard','/account']){
  await check('SPA route '+path,async()=>{const r=await request(path);assert.ok(r.ok,'HTTP '+r.status);assert.match(type(r),/html/i);assert.match(await r.text(),/id=["']root["']/,'Missing application mount');return 'HTML application shell'})
 }
 let catalog
 await check('Source catalog',async()=>{catalog=await getJson('/catalog/index.json');assert.equal(catalog.version,1);assert.equal(catalog.items.length,508);assert.equal(new Set(catalog.items.map(e=>e.id)).size,508);assert.equal(Object.keys(catalog.counts).length,20);return '508 unique source IDs'})
 if(catalog){
  let files=0
  for(const [module,count] of Object.entries(catalog.counts)){
   await check('Pinned bundle '+module,async()=>{const b=await getJson('/approach-sources/'+encodeURIComponent(module)+'.json');assert.equal(b.version,1);assert.equal(b.commit,catalog.commit);assert.equal(Object.keys(b.files).length,count);files+=count;return count+' files'})
  }
  await check('Pinned source total',()=>{assert.equal(files,508);return '508 files'})
  for(const path of ['01_BASICS/1_hello.cpp','07_Arrays/6_bubble_recursion.cpp','08_Binary_Search/4_searchInsertPosition.cpp']){
   await check('Catalog source '+path,async()=>{
    const entry=catalog.items.find(e=>e.path===path);assert.ok(entry,'Missing catalog record');assert.match(entry.id,/^[a-f0-9]{24}$/)
    const r=await request('/catalog/sources/'+entry.id+'.txt');assert.ok(r.ok,'HTTP '+r.status);assert.doesNotMatch(type(r),/html/i,'Unexpected SPA fallback')
    const text=await r.text();assert.equal(entry.bytes===0,text.length===0,'Unexpected empty source');return entry.bytes===0?'Intentionally empty source':'Source text available'
   })
  }
 }
 for(const f of compilerFiles){
  await check('Browser compiler '+f,async()=>{
   const r=await request('/compiler/browsercc/'+f,{headers:{Range:'bytes=0-511'}})
   assert.ok(r.ok,'HTTP '+r.status);assert.doesNotMatch(type(r),/html/i,'Received HTML instead of compiler asset; prepare compiler assets and rebuild')
   const bytes=await prefix(r);assert.ok(bytes.length>0,'Empty compiler asset')
   if(f.endsWith('.wasm'))assert.deepEqual([...bytes.subarray(0,4)],[0,97,115,109],'Not a WASM module')
   else assert.doesNotMatch(new TextDecoder().decode(bytes),/^\s*(?:<!doctype\s+html|<html)/i,'HTML fallback instead of asset')
   return 'Asset available'+(f.endsWith('.wasm')?' with WASM header':'')
  })
 }
 await check('API health',async()=>{const d=await getJson('/api/health');assert.equal(d.status,'healthy');assert.equal(d.success,true);return 'API reachable via development proxy'})
 let session
 await check('Anonymous session',async()=>{session=await getJson('/api/auth/session');assert.equal(session.user,null);assert.equal(typeof session.configured,'boolean');return session.configured?'Guest session; sign-in configured':'Guest session; OAuth not configured'})
 await check('Anonymous progress access',async()=>{const r=await request('/api/progress');assert.ok(r.status===401||r.status===503&&!session?.configured,'Expected 401 or unconfigured-storage 503, got '+r.status);await r.body?.cancel();return r.status===401?'Protected route rejects guest':'Account storage unconfigured; guest-only mode'})
 return checks
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const args=process.argv.slice(2);if(args.length!==0&&!(args.length===2&&args[0]==='--origin'))throw Error('Usage: node scripts/platform-integration/smoke.mjs [--origin http://localhost:5173]')
  const results=await smokePlatform(args[1]??'http://localhost:5173')
  for(const r of results)console.log((r.ok?'PASS':'FAIL')+' '+r.name+' — '+r.detail)
  const failed=results.filter(r=>!r.ok).length;console.log((results.length-failed)+'/'+results.length+' HTTP checks passed.')
  console.log('This verifies HTTP delivery and anonymous API behavior, not browser rendering, actual C++ WASM execution or real OAuth sign-in.')
  if(failed)process.exitCode=1
 }catch(e){console.error(e instanceof Error?e.message:String(e));process.exitCode=1}
}
