import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { DatabaseSync } from 'node:sqlite'
registerHooks({resolve(s,c,next){if(c.parentURL?.endsWith('/account.ts')&&s==='./allowed-rows')return next(s+'.ts',c);return next(s,c)}})
const {accountApi}=await import('../../apps/api/src/account.ts')
const {createCloudStore}=await import('../../apps/web/src/cloud/store.ts')
const {deviceKey,deviceEntries,arenaScopeId,cloudMetaPrefix}=await import('../../apps/web/src/cloud/keys.ts')
const {createBackup,parseBackup,importMissing,importGuestWorkspace}=await import('../../apps/web/src/cloud/backup.ts')
const {parseChanges}=await import('../../apps/web/src/cloud/protocol.ts')
const {localDay,makeReview}=await import('../../apps/web/src/learning/model.ts')
const origin='http://localhost:5173'
const sql=filename=>readFileSync(new URL('../../apps/api/migrations/'+filename,import.meta.url),'utf8')
class D1{
 constructor(){this.db=new DatabaseSync(':memory:');this.db.exec('PRAGMA foreign_keys=ON;'+sql('0001_accounts_progress.sql')+sql('0002_workspace_sync.sql'))}
 prepare(query){const db=this.db;return new class{params=[];bind(...v){this.params=v;return this}async first(){return db.prepare(query).get(...this.params)??null}async all(){return {results:db.prepare(query).all(...this.params)}}async run(){return db.prepare(query).run(...this.params)}}}
 async batch(stmts){this.db.exec('BEGIN');try{const out=[];for(const stmt of stmts)out.push(await stmt.run());this.db.exec('COMMIT');return out}catch(e){this.db.exec('ROLLBACK');throw e}}
}
class StorageMock{
 map=new Map()
 fail=false
 get length(){if(this.fail)throw Error('blocked');return this.map.size}
 key(i){if(this.fail)throw Error('blocked');return [...this.map.keys()][i]??null}
 getItem(k){if(this.fail)throw Error('blocked');return this.map.get(k)??null}
 setItem(k,v){if(this.fail)throw Error('blocked');this.map.set(k,String(v))}
 removeItem(k){if(this.fail)throw Error('blocked');this.map.delete(k)}
}
async function fixture(){
 const DB=new D1(),tokens={}
 for(const id of ['1','2']){
  const uid='gh:'+id,token=Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url')
  const hash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))).toString('base64url')
  tokens[uid]=token
  DB.db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').run(uid,id,'learner'+id,1,1)
  DB.db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(hash,uid,Date.now()+600000)
 }
 const env={DB,APP_ORIGIN:origin,GITHUB_CLIENT_ID:'fake-id',GITHUB_CLIENT_SECRET:'fake-secret'}
 const request=(path,method='GET',uid='gh:1',body,extra={})=>accountApi(new Request(origin+path,{method,headers:{...uid?{Cookie:'dsaverse_session='+tokens[uid],'X-DSAverse-User':uid}:{},Origin:origin,...body?{'Content-Type':'application/json'}:{},...extra},body:body===undefined?undefined:JSON.stringify(body)}),env)
 const device=(storage=new StorageMock(),uid='gh:1')=>{
  let online=true,lose=false,changed=0
  const applied=[]
  const send=async(path,init)=>{if(!online)throw Error('offline');const response=await request(path,init.method,uid,init.body?JSON.parse(init.body):undefined,init.headers);if(lose&&init.method==='PATCH'){lose=false;throw Error('lost acknowledgement')}return response}
  const cloud=createCloudStore(uid,()=>storage,send,()=>changed++,key=>applied.push(key))
  cloud.start()
  return {cloud,storage,applied,online:x=>online=x,lose:()=>lose=true,changed:()=>changed,put:(key,value)=>storage.setItem(deviceKey(uid,key),key.startsWith('draft:')?value:JSON.stringify(value)),get:key=>storage.getItem(deviceKey(uid,key)),stop:()=>cloud.stop()}
 }
 return {DB,request,device}
}
const draft='draft:array-sum',cases='cases:array-sum'
const exampleCases={cases:[{id:'c',name:'sample',input:'1\n2',expected:'2'}],active:'c'}
const change=(key,value,base=0)=>({key,value,base})
const day=localDay(),event=(id,problem='array-sum')=>({kind:'run',id,problem,outcome:'samples-passed',day,at:Date.now()})
test('authenticated endpoint rejects cross-account, foreign origin, invalid fields and body',async()=>{
 const {request}=await fixture(),body={changes:[change(draft,'code')]}
 assert.equal((await request('/api/workspace','GET',null)).status,401)
 assert.equal((await request('/api/workspace','GET','gh:1',undefined,{'X-DSAverse-User':'gh:2'})).status,409)
 assert.equal((await request('/api/workspace','PATCH','gh:1',body,{Origin:'https://evil.example'})).status,403)
 assert.equal((await request('/api/workspace','PATCH','gh:1',{changes:[change('session:token','bad')]})).status,400)
 assert.equal((await request('/api/workspace','PATCH','gh:1',{changes:[change('goal',21)]})).status,400)
 assert.equal((await request('/api/workspace','PATCH','gh:1',{changes:[change('event:run:x',{...event('x'),source:'unwanted'})]})).status,400)
 assert.equal((await request('/api/workspace?after=-1')).status,400)
 assert.equal(parseChanges({changes:[change(draft,'x'),change(draft,'y')]}),null)
 assert.equal(parseChanges({changes:[change(cases,{...exampleCases,active:'missing'})]}),null)
 assert.equal(parseChanges({changes:[change(draft,'a'.repeat(131073))]}),null)
 assert.deepEqual((await (await request('/api/workspace')).json()).items,[])
})
test('server CAS, immutable duplicate events, revision cursor, and user isolation',async()=>{
 const {request,DB}=await fixture()
 const patch=async(changes,uid='gh:1')=>(await (await request('/api/workspace','PATCH',uid,{changes})).json()).items
 const first=(await patch([change(draft,'first')]))[0]
 const next=(await patch([change(draft,'second',first.revision)]))[0]
 assert.ok(next.revision>first.revision)
 assert.equal((await patch([change(draft,'stale',first.revision)]))[0].value,'second')
 const e=event('run-1')
 await patch([change('event:run:run-1',e)])
 const duplicate=(await patch([change('event:run:run-1',{...e,outcome:'wrong'})]))[0]
 assert.equal(duplicate.value.outcome,'samples-passed')
 const feed=await (await request('/api/workspace?after='+first.revision)).json()
 assert.deepEqual(feed.items.find(x=>x.key===draft),{key:draft,revision:next.revision})
 assert.ok(feed.items.find(x=>x.key==='event:run:run-1').value)
 assert.deepEqual((await (await request('/api/workspace','GET','gh:2')).json()).items,[])
 assert.equal(DB.db.prepare('SELECT count(*) n FROM workspace_items').get().n,2)
})
test('first device uploads legacy account journal, second device lazily downloads exact draft and test cases',async()=>{
 const {device}=await fixture(),a=device(),b=device()
 try{
  a.put(draft,'#include <iostream>\nint main(){}');a.put(cases,exampleCases);a.put('goal',7);a.put('event:run:run-01',event('run-01'))
  await a.cloud.sync();assert.equal(a.cloud.getSnapshot().status,'synced')
  await b.cloud.sync();assert.equal(b.get(draft),null);assert.equal(b.get('goal'),'7')
  assert.equal(JSON.parse(b.get('event:run:run-01')).outcome,'samples-passed')
  const stop1=b.cloud.watch(draft),stop2=b.cloud.watch(cases);await b.cloud.sync()
  assert.equal(b.get(draft),a.get(draft));assert.deepEqual(JSON.parse(b.get(cases)),exampleCases)
  assert.ok(b.applied.includes(deviceKey('gh:1',draft)));stop1();stop2()
 }finally{a.stop();b.stop()}
})
test('offline edits persist after reload, loss of acknowledgement is idempotent, new edit survives in-flight acknowledgement',async()=>{
 const {device,request}=await fixture(),storage=new StorageMock(),a=device(storage)
 try{
  a.online(false);a.put(draft,'offline code');a.put('goal',4);await a.cloud.sync()
  assert.equal(a.cloud.getSnapshot().status,'offline');assert.equal(a.get(draft),'offline code')
 }finally{a.stop()}
 const b=device(storage)
 try{
  b.lose();await b.cloud.sync();assert.equal(b.cloud.getSnapshot().status,'offline')
  await b.cloud.sync();assert.equal(b.cloud.getSnapshot().status,'synced')
  assert.equal((await (await request('/api/workspace?key='+encodeURIComponent(draft))).json()).item.value,'offline code')
 }finally{b.stop()}
})
test('simultaneous draft edits preserve both and require explicit resolution; remote update pulls to clean device',async()=>{
 const {device,request}=await fixture(),a=device(),b=device()
 try{
  a.put(draft,'shared base');await a.cloud.sync();b.cloud.watch(draft);await b.cloud.sync()
  a.put(draft,'Device A');b.put(draft,'Device B')
  await a.cloud.sync();await b.cloud.sync()
  assert.deepEqual(b.cloud.getSnapshot().conflicts,[draft]);assert.equal(b.get(draft),'Device B')
  assert.equal((await (await request('/api/workspace?key='+encodeURIComponent(draft))).json()).item.value,'Device A')
  let backup
  await b.cloud.resolve(draft,'device',x=>backup=x,await b.cloud.compare(draft))
  assert.deepEqual(backup,{key:draft,device:'Device B',cloud:'Device A'})
  assert.equal(b.cloud.getSnapshot().conflicts.length,0)
  await a.cloud.sync();assert.equal(a.get(draft),'Device B')
  a.put(draft,'A again');b.put(draft,'B again');await a.cloud.sync();await b.cloud.sync()
  await b.cloud.resolve(draft,'cloud',x=>backup=x,await b.cloud.compare(draft))
  assert.equal(b.get(draft),'A again');assert.equal(backup.device,'B again')
 }finally{a.stop();b.stop()}
})
test('same-day offline reviews merge once, first accepted schedule and distinct run history preserved',async()=>{
 const {device}=await fixture(),a=device(),b=device()
 try{
  const good=makeReview([],'array-sum','good',new Date()),again=makeReview([],'array-sum','again',new Date()),key='event:review:'+day+':array-sum'
  a.put(key,good);b.put(key,again);a.put('event:run:aa',event('aa'));b.put('event:run:bb',event('bb'))
  await a.cloud.sync();await b.cloud.sync();await a.cloud.sync()
  assert.equal(JSON.parse(b.get(key)).rating,'good')
  assert.ok(a.get('event:run:bb'));assert.ok(b.get('event:run:aa'))
  assert.equal([...deviceEntries(b.storage,'gh:1').entries.keys()].filter(k=>k.includes('review:')).length,1)
 }finally{a.stop();b.stop()}
})
test('legacy guest and signed-in account data are isolated; import missing and backup restoration never overwrite',async()=>{
 const s=new StorageMock()
 assert.equal(arenaScopeId('guest','array-sum'),'array-sum')
 assert.equal(arenaScopeId('gh:1','array-sum'),'gh:1|array-sum')
 s.setItem(deviceKey('guest',draft),'legacy');s.setItem(deviceKey('gh:1',draft),'account one')
 s.setItem(deviceKey('guest','goal'),'6');s.setItem(deviceKey('gh:2',draft),'account two')
 assert.equal(deviceEntries(s,'guest').entries.size,2)
 const r=importGuestWorkspace(s,'gh:1')
 assert.deepEqual(r,{added:1,skipped:1,failed:0});assert.equal(s.getItem(deviceKey('gh:1',draft)),'account one')
 assert.equal(s.getItem(deviceKey('guest',draft)),'legacy')
 const backup=createBackup(s,'gh:1',{'problem:test':{done:true,note:'note'}})
 const raw=JSON.stringify(backup)
 assert.throws(()=>parseBackup(raw,'gh:2',new Set(['problem:test'])),/current account/)
 const parsed=parseBackup(raw,'gh:1',new Set(['problem:test']))
 const target=new StorageMock();target.setItem(deviceKey('gh:1',draft),'new')
 assert.deepEqual(importMissing(target,'gh:1',parsed.records,()=>{}),{added:1,skipped:1,failed:0})
 assert.equal(target.getItem(deviceKey('gh:1',draft)),'new')
 assert.throws(()=>parseBackup(JSON.stringify({...backup,records:[...backup.records,backup.records[0]]}),'gh:1',new Set(['problem:test'])),/duplicate/)
})
test('paged pull and storage failures recover without skipping a cloud change or writing across accounts',async()=>{
 const {device,request}=await fixture(),a=device(),b=device(),other=device(new StorageMock(),'gh:2')
 try{
  for(let i=0;i<220;i++)a.put('event:run:page-'+i,event('page-'+i))
  await a.cloud.sync();assert.equal(a.cloud.getSnapshot().status,'synced')
  b.storage.fail=true;await b.cloud.sync();assert.equal(b.cloud.getSnapshot().status,'offline');b.storage.fail=false
  await b.cloud.sync();assert.equal(deviceEntries(b.storage,'gh:1').entries.size,220)
  await other.cloud.sync();assert.equal(deviceEntries(other.storage,'gh:2').entries.size,0)
  assert.equal((await (await request('/api/workspace','GET','gh:2')).json()).items.length,0)
 }finally{a.stop();b.stop();other.stop()}
})
test('a new local edit during upload is not replaced by the acknowledgement',async()=>{
 const {request}=await fixture(),s=new StorageMock()
 s.setItem(deviceKey('gh:1',draft),'first')
 let edit=true
 const cloud=createCloudStore('gh:1',()=>s,async(path,init)=>{
  const r=await request(path,init.method,'gh:1',init.body?JSON.parse(init.body):undefined,init.headers)
  if(init.method==='PATCH'&&edit){edit=false;s.setItem(deviceKey('gh:1',draft),'later edit')}
  return r
 })
 cloud.start()
 try{await cloud.sync();assert.equal(s.getItem(deviceKey('gh:1',draft)),'later edit');assert.equal(cloud.getSnapshot().pending,1)
  await cloud.sync();assert.equal((await (await request('/api/workspace?key='+encodeURIComponent(draft))).json()).item.value,'later edit')
 }finally{cloud.stop()}
})
test('account switch while response in flight cannot populate another scope',async()=>{
 const {request}=await fixture(),s=new StorageMock()
 let release
 const gate=new Promise(r=>release=r)
 const cloud=createCloudStore('gh:1',()=>s,async(path,init)=>{const result=await request(path,init.method,'gh:1',init.body?JSON.parse(init.body):undefined,init.headers);await gate;return result})
 cloud.start();const syncing=cloud.sync();cloud.stop();release();await syncing
 assert.equal(s.getItem(cloudMetaPrefix('gh:1')+'cursor'),null)
 assert.equal(s.getItem(cloudMetaPrefix('gh:2')+'cursor'),null)
})
test('displaced and cleared checklist notes are recoverable and account isolated',async()=>{
 const {DB,request}=await fixture()
 const {allowedRows}=await import('../../apps/api/src/allowed-rows.ts')
 const key=[...allowedRows][0]
 const update=async(note,uid='gh:1')=>request('/api/progress','PATCH',uid,{changes:[{id:crypto.randomUUID(),key,patch:{note},mode:'edit'}]})
 assert.equal((await update('version one')).status,200)
 assert.equal((await update('version two')).status,200)
 assert.equal((await update('')).status,200)
 const history=await (await request('/api/progress/notes/history')).json()
 assert.deepEqual(history.rows.map(x=>x.note),['version two','version one'])
 assert.equal((await (await request('/api/progress/notes/history','GET','gh:2')).json()).rows.length,0)
 for(let i=0;i<12;i++)await update('v'+i)
 assert.equal(DB.db.prepare('SELECT count(*) n FROM roadmap_note_versions WHERE user_id=? AND row_key=?').get('gh:1',key).n,10)
})
test('read-only cloud export includes remote drafts not loaded on this device; export is account-scoped',async()=>{
 const {device}=await fixture(),a=device(),b=device(),other=device(new StorageMock(),'gh:2')
 try{
  a.put(draft,'cloud-only draft');a.put(cases,exampleCases);a.put('goal',8);await a.cloud.sync();await b.cloud.sync()
  assert.equal(b.get(draft),null)
  const exported=await b.cloud.exportCloud()
  assert.equal(exported.records.find(x=>x.key===draft).value,'cloud-only draft')
  assert.deepEqual(exported.records.find(x=>x.key===cases).value,exampleCases)
  assert.equal(b.get(draft),null)
  assert.deepEqual((await other.cloud.exportCloud()).records,[])
 }finally{a.stop();b.stop();other.stop()}
})
test('server revision reset rebuilds index without silently replacing conflicting local edits',async()=>{
 const {device,DB}=await fixture(),a=device()
 try{
  a.put(draft,'previous device code');await a.cloud.sync();await a.cloud.sync()
  DB.db.exec('DELETE FROM workspace_items;DELETE FROM workspace_clock')
  await a.cloud.sync();assert.equal(a.get(draft),'previous device code');assert.equal(a.cloud.getSnapshot().status,'synced')
  assert.equal(DB.db.prepare('SELECT value FROM workspace_items WHERE item_key=?').get(draft).value,JSON.stringify('previous device code'))
 }finally{a.stop()}
})

test('conflict resolution refuses a stale comparison after a third device edits',async()=>{
 const {device}=await fixture(),a=device(),b=device()
 try{
  a.put(draft,'base');await a.cloud.sync();b.cloud.watch(draft);await b.cloud.sync()
  a.put(draft,'remote one');b.put(draft,'local');await a.cloud.sync();await b.cloud.sync()
  const comparison=await b.cloud.compare(draft)
  a.put(draft,'remote two');await a.cloud.sync()
  let backed=false
  await b.cloud.resolve(draft,'device',()=>backed=true,comparison)
  assert.equal(backed,false);assert.equal(b.get(draft),'local');assert.ok(b.cloud.getSnapshot().conflicts.includes(draft))
  const fresh=await b.cloud.compare(draft);assert.equal(fresh.cloud,'remote two')
  await b.cloud.resolve(draft,'cloud',()=>backed=true,fresh)
  assert.equal(b.get(draft),'remote two');assert.equal(backed,true)
 }finally{a.stop();b.stop()}
})
test('legacy compiler history is copied locally and included in device backup, never sent as a cloud record',async()=>{
 const {newRun,boundedHistory,storageKey}=await import('../../apps/web/src/arena/arena-model.ts')
 const s=new StorageMock(),r=newRun('run-local',Date.now(),'custom','int main(){}',[{id:'case1',name:'Case',input:'',expected:null}])
 r.status='cancelled';r.message='Cancelled'
 const rows=boundedHistory([r]);assert.equal(rows.length,1)
 s.setItem(storageKey('array-sum','history'),JSON.stringify(rows))
 const imported=importGuestWorkspace(s,'gh:1');assert.equal(imported.added,1)
 assert.equal(s.getItem(storageKey('gh:1|array-sum','history')),JSON.stringify(rows))
 const b=createBackup(s,'gh:1',{});assert.equal(b.history.length,1);assert.equal(b.records.length,0)
 const parsed=parseBackup(JSON.stringify(b),'gh:1',new Set());assert.equal(parsed.history[0].runs[0].id,'run-local')
 assert.equal(parseChanges({changes:[change('history:array-sum',rows)]}),null)
})
