import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync,readdirSync,mkdtempSync,writeFileSync,mkdirSync,rmSync,existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { registerHooks } from 'node:module'
import { compilerFiles,prepareCompilerAssets } from '../compiler/prepare.mjs'
registerHooks({resolve(s,c,n){
 if(c.parentURL?.endsWith('/account/progress.ts')&&s==='../roadmap/model'||c.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(s)||c.parentURL?.endsWith('/approach-model.ts')&&s==='./reviewed-approaches')return n(s+'.ts',c)
 return n(s,c)
}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {jobValidationError,MAX_SOURCE,MAX_INPUT,MAX_OUTPUT}=await import('../../apps/web/src/arena/protocol.ts')
const {buildSheet,stats,storageKey}=await import('../../apps/web/src/roadmap/model.ts')
const {ProgressStore}=await import('../../apps/web/src/account/progress.ts')
const {overviewModel}=await import('../../apps/web/src/overview/model.ts')
const {allowedRows}=await import('../../apps/api/src/allowed-rows.ts')
const {sourceCommit,exceptionalSourceAudit}=await import('../../apps/web/src/roadmap/approach-model.ts')
const read=(p)=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
const catalog=JSON.parse(read('apps/web/public/catalog/index.json')),normalize=s=>s.replace(/\r\n/g,'\n')
const sheet=buildSheet(catalog.items),rows=sheet.flatMap(m=>m.rows)
const digest=(algo,txt)=>createHash(algo).update(txt).digest('hex')
test('all 508 source library files agree with exact pinned bundles and the catalog manifest',()=>{
 assert.equal(catalog.commit,sourceCommit);assert.equal(catalog.items.length,508)
 const dir=new URL('../../apps/web/public/approach-sources/',import.meta.url)
 const originals=new Map()
 for(const f of readdirSync(dir).filter(f=>f.endsWith('.json'))){
  const b=JSON.parse(readFileSync(new URL(f,dir),'utf8'));assert.equal(b.commit,sourceCommit)
  for(const [id,v] of Object.entries(b.files)){assert.ok(!originals.has(v.path));originals.set(v.path,{...v,id,module:f.slice(0,-5)})}
 }
 assert.equal(originals.size,508)
 const ids=new Set(),counts={};let exact=0
 for(const e of catalog.items){
  const o=originals.get(e.path);assert.ok(o,e.path)
  assert.equal(e.module,o.module);assert.equal(editorials[o.id].sourcePath,e.path)
  assert.equal(e.id,digest('sha256',e.path).slice(0,24));assert.ok(!ids.has(e.id));ids.add(e.id)
  const bytes=Buffer.from(o.code,'utf8')
  assert.equal(e.bytes,bytes.length)
  assert.equal(o.sha,digest('sha1',Buffer.concat([Buffer.from('blob '+bytes.length+'\0'),bytes])))
  assert.equal(e.lines,o.code.length?o.code.split(/\r\n|\n|\r/).length-(/[\r\n]$/.test(o.code)?1:0):0)
  const raw=read('apps/web/public/catalog/sources/'+e.id+'.txt')
  assert.equal(normalize(raw),normalize(o.code),e.path+' raw original')
  exact+=raw===o.code?1:0;counts[e.module]=(counts[e.module]??0)+1
 }
 assert.deepEqual(counts,catalog.counts)
 assert.equal(readdirSync(new URL('../../apps/web/public/catalog/sources/',import.meta.url)).filter(f=>f.endsWith('.txt')).length,508)
 console.log('Catalog: '+exact+'/508 byte-exact local sources; newline-only CRLF checkout differences are permitted.')
})
test('catalog, roadmap, overview and API use the same 509 identities even while the catalog is unavailable',()=>{
 assert.equal(rows.length,509);assert.equal(new Set(rows.map(r=>r.key)).size,509)
 assert.deepEqual([...allowedRows].sort(),rows.map(r=>r.key).sort())
 assert.deepEqual(buildSheet([]).flatMap(m=>m.rows).map(r=>r.key).sort(),rows.map(r=>r.key).sort())
 for(const row of rows)assert.ok(problems.some(p=>p.id===row.problemId),row.key)
 const state={[rows[0].key]:{done:true,bookmark:true},[rows[1].key]:{done:true,note:'revision'},'source:removed':{done:true}}
 const roadmap=stats(rows,state),overview=overviewModel(sheet,state)
 assert.deepEqual(roadmap,{total:509,done:2,ready:509,bookmarks:1})
 assert.equal(overview.total,roadmap.total);assert.equal(overview.done,roadmap.done);assert.equal(overview.bookmarks,roadmap.bookmarks);assert.equal(overview.notes,1)
 assert.equal(overview.next.key,rows[2].key)
 for(const id of ['array-sum','arrays-recursive-bubble-review','bs-insert-position','bs-gas-stations'])assert.ok(exceptionalSourceAudit(id))
})
test('all 1527 published samples, starters and Practice references fit Arena transport limits',()=>{
 let count=0,maxInput=0,maxOutput=0
 for(const p of problems){
  assert.equal(p.samples.length,3,p.id);assert.equal(jobValidationError({source:p.starter,inputs:p.samples.map(s=>s.input)}),null,p.id)
  assert.equal(jobValidationError({source:editorials[p.id].solution,inputs:p.samples.map(s=>s.input)}),null,p.id)
  for(const s of p.samples){count++;const a=Buffer.byteLength(s.input),b=Buffer.byteLength(s.expected);maxInput=Math.max(a,maxInput);maxOutput=Math.max(b,maxOutput);assert.ok(a<=MAX_INPUT&&b<=MAX_OUTPUT,p.id);assert.ok(matchesProblemOutput(s.expected,s.expected,p.id))}
 }
 assert.equal(count,1527);assert.equal(problems.length,509)
 console.log('Largest published input '+maxInput+' bytes; largest expected output '+maxOutput+' bytes.')
})
test('Arena rejects empty, malformed, sparse and oversized jobs before compilation using UTF-8 bytes',()=>{
 assert.equal(jobValidationError({source:'int main(){}',inputs:['']}),null)
 assert.equal(jobValidationError({source:'x'.repeat(MAX_SOURCE),inputs:['x'.repeat(MAX_INPUT)]}),null)
 assert.equal(jobValidationError({source:'é'.repeat(MAX_SOURCE/2),inputs:['é'.repeat(MAX_INPUT/2)]}),null)
 for(const bad of [undefined,null,{}, {source:' ' ,inputs:['']},{source:42,inputs:['']},{source:'x',inputs:[]},{source:'x',inputs:new Array(1)},{source:'x',inputs:['',1]},{source:'x',inputs:Array(11).fill('')},{source:'x',inputs:['x'.repeat(MAX_INPUT+1)]},{source:'é'.repeat(MAX_SOURCE/2+1),inputs:['']},{source:'x',inputs:['é'.repeat(MAX_INPUT/2+1)]}])assert.equal(typeof jobValidationError(bad),'string')
 assert.match(jobValidationError({source:'x',inputs:['x'.repeat(MAX_INPUT+1)]}),/16 KiB/)
})
test('compiler preparation rejects missing or empty assets before writing and refreshes existing outputs',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'dsaverse-compiler-assets-')),source=join(dir,'package'),target=join(dir,'public')
 try{
  mkdirSync(source);await assert.rejects(prepareCompilerAssets(source,target),/Missing compiler asset/);assert.equal(existsSync(target),false)
  for(const f of compilerFiles)writeFileSync(join(source,f),'fixture '+f)
  writeFileSync(join(source,'clang.wasm'),'');await assert.rejects(prepareCompilerAssets(source,target),/Invalid compiler asset/);assert.equal(existsSync(target),false)
  writeFileSync(join(source,'clang.wasm'),'fixture clang.wasm')
  await prepareCompilerAssets(source,target);assert.deepEqual(readdirSync(target).sort(),[...compilerFiles].sort())
  for(const f of compilerFiles)assert.deepEqual(readFileSync(join(source,f)),readFileSync(join(target,f)))
  writeFileSync(join(source,'index.js'),'new installed asset');await prepareCompilerAssets(source,target);assert.equal(readFileSync(join(target,'index.js'),'utf8'),'new installed asset')
 }finally{rmSync(dir,{recursive:true,force:true})}
})
test('web development and build prepare compiler assets before Vite; the Worker and UI validate the same job',()=>{
 const web=JSON.parse(read('apps/web/package.json')),root=JSON.parse(read('package.json'))
 assert.match(web.scripts.dev,/node ..\/..\/scripts\/compiler\/prepare.mjs && vite/)
 assert.match(web.scripts.build,/node ..\/..\/scripts\/compiler\/prepare.mjs && tsc -b && vite build/)
 assert.equal(root.scripts['qa:integration'],'node scripts/platform-integration/run.mjs')
 assert.equal(root.scripts['qa:smoke'],'node scripts/platform-integration/smoke.mjs')
 const arena=read('apps/web/src/arena/CodingArena.tsx'),worker=read('apps/web/src/arena/compiler.worker.ts')
 const runner=read('apps/web/src/arena/arena-runner.ts').replace(/\s+/g,'')
 assert.ok(runner.includes('jobValidationError(job)')&&runner.indexOf('jobValidationError(job)')<runner.indexOf('makeWorker(workspace)'))
 assert.match(read('apps/web/src/arena/arena-runtime.ts'),/new Worker\(/)
 assert.match(worker,/jobValidationError\(job\)/)
 const execution=read('apps/web/src/arena/execution.worker.ts')
 assert.match(execution,/jobValidationError\(event.data\)/)
 assert.match(execution,/WebAssembly.instantiate\(module/)
 assert.doesNotMatch(worker,/browser_wasi_shim/)
 assert.match(worker,/import.meta.env.BASE_URL/)
 assert.match(arena.replace(/\s+/g,''),/problemId!==null&&!problem/)
 assert.match(runner,/try\{.*w.postMessage\(job\)\}catch/)
 assert.match(read('apps/web/src/arena/arena-model.ts'),/matchesProblemOutput\(r.stdout/)
 assert.match(runner,/putResult\(active,m.index,m.result,problemId\)/)
 assert.match(runner,/old\?\.terminate\(\)/)
})
class FlakyStorage{
 map=new Map()
 failRead=false;failWrite=false
 get length(){return this.map.size}
 key(i){return [...this.map.keys()][i]??null}
 getItem(k){if(this.failRead)throw Error('Read blocked');return this.map.get(k)??null}
 setItem(k,v){if(this.failWrite)throw Error('Write blocked');this.map.set(k,String(v))}
 removeItem(k){this.map.delete(k)}
 clear(){this.map.clear()}
}
const k=rows[0].key,k2=rows[1].key,never=()=>{throw Error('Guest must never use network')}
test('guest read failure does not erase progress; pending edits merge on recovery without overwriting another tab',()=>{
 const storage=new FlakyStorage(),g=new ProgressStore(null,storage,never,()=>{})
 g.change(k,{done:true});storage.failRead=true
 g.refreshFromStorage();assert.equal(g.getSnapshot().state[k].done,true)
 g.change(k,{note:'locally queued'});assert.equal(g.getSnapshot().state[k].note,'locally queued');assert.equal(g.getSnapshot().storageError,true)
 assert.equal(JSON.parse(storage.map.get(storageKey(null)))[k].note,undefined)
 storage.failRead=false;const other=new ProgressStore(null,storage,never,()=>{});other.change(k,{bookmark:true});other.change(k2,{done:true})
 g.refreshFromStorage()
 assert.deepEqual(g.getSnapshot().state[k],{done:true,bookmark:true,note:'locally queued'})
 assert.equal(g.getSnapshot().state[k2].done,true);assert.equal(g.getSnapshot().storageError,false)
 const reload=new ProgressStore(null,storage,never,()=>{});assert.deepEqual(reload.getSnapshot().state[k],g.getSnapshot().state[k])
})
test('failed guest writes retain multiple fields and flush when storage becomes writable',()=>{
 const storage=new FlakyStorage(),g=new ProgressStore(null,storage,never,()=>{})
 storage.failWrite=true;g.change(k,{done:true});g.change(k,{bookmark:true});g.change(k2,{note:'two'})
 assert.equal(g.getSnapshot().state[k].done,true);assert.equal(g.getSnapshot().state[k].bookmark,true);assert.equal(g.getSnapshot().state[k2].note,'two');assert.ok(g.getSnapshot().storageError)
 storage.failWrite=false;g.refreshFromStorage()
 const reread=new ProgressStore(null,storage,never,()=>{});assert.equal(reread.getSnapshot().state[k].done,true);assert.equal(reread.getSnapshot().state[k].bookmark,true);assert.equal(reread.getSnapshot().state[k2].note,'two');assert.equal(g.getSnapshot().storageError,false)
})
test('denied account-cache reads preserve the last known state rather than displaying an empty dashboard',()=>{
 const storage=new FlakyStorage();storage.setItem('dsaverse:cloud-cache:v1:gh:1',JSON.stringify({[k]:{done:true,note:'synced'}}))
 const cloud=new ProgressStore('gh:1',storage,never,()=>{});storage.failRead=true
 cloud.refreshFromStorage();assert.equal(cloud.getSnapshot().state[k].done,true);assert.equal(cloud.getSnapshot().state[k].note,'synced');assert.ok(cloud.getSnapshot().storageError)
 cloud.stop()
 const workspace=read('apps/web/src/account/Workspace.tsx')
 assert.match(workspace,/if\(store.uid\)void store.sync\(\);else store.refreshFromStorage\(\)/)
})
