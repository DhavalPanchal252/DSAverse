import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { DatabaseSync } from 'node:sqlite'
registerHooks({resolve(s,c,next){if(c.parentURL?.endsWith('/account.ts')&&s==='./allowed-rows'||c.parentURL?.endsWith('/account/progress.ts')&&s==='../roadmap/model'||c.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(s))return next(s+'.ts',c);return next(s,c)}})
const {accountApi,parseMutations,applyMutations}=await import('../../apps/api/src/account.ts')
const {allowedRows}=await import('../../apps/api/src/allowed-rows.ts')
const {ProgressStore,applyPending,guestRows,outboxPrefix}=await import('../../apps/web/src/account/progress.ts')
const {buildSheet,storageKey}=await import('../../apps/web/src/roadmap/model.ts')
const migration=readFileSync(new URL('../../apps/api/migrations/0001_accounts_progress.sql',import.meta.url),'utf8')
const origin='http://localhost:5173',keys=[...allowedRows],key=keys[0],key2=keys[1]
const mut=(key,patch,mode='edit',id=crypto.randomUUID())=>({id,key,patch,mode})
const hash=async s=>Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))).toString('base64url')
class D1 {
 constructor(){this.sql=new DatabaseSync(':memory:');this.sql.exec('PRAGMA foreign_keys=ON;'+migration)}
 prepare(query){const db=this.sql;return new class{
  params=[]
  bind(...v){this.params=v;return this}
  async first(){return db.prepare(query).get(...this.params)??null}
  async all(){return {results:db.prepare(query).all(...this.params)}}
  async run(){return db.prepare(query).run(...this.params)}
 }()}
 async batch(stmts){this.sql.exec('BEGIN');try{const out=[];for(const s of stmts)out.push(await s.run());this.sql.exec('COMMIT');return out}catch(e){this.sql.exec('ROLLBACK');throw e}}
}
async function fixture(){
 const DB=new D1(),tokens={}
 for(const id of ['1','2']){
   const uid='gh:'+id,token=Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');tokens[uid]=token
   await DB.prepare('INSERT INTO users VALUES(?,?,?,?,?)').bind(uid,id,'student'+id,1,1).run()
   await DB.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(await hash(token),uid,Date.now()+60000).run()
 }
 const env={DB,APP_ORIGIN:origin,GITHUB_CLIENT_ID:'test-id',GITHUB_CLIENT_SECRET:'test-secret'}
 const req=(path,method='GET',uid='gh:1',body,extra={})=>{
   const headers={...uid?{'Cookie':'dsaverse_session='+tokens[uid],'X-DSAverse-User':uid}:{},Origin:origin,...body?{'Content-Type':'application/json'}:{},...extra}
   return accountApi(new Request(origin+path,{method,headers,body:body?JSON.stringify(body):undefined}),env)
 }
 return {DB,env,req,tokens}
}
test('all 509 actual roadmap keys are accepted; unknown keys rejected',()=>{
 const data=JSON.parse(readFileSync(new URL('../../apps/web/public/catalog/index.json',import.meta.url),'utf8'))
 const rows=buildSheet(data.items).flatMap(m=>m.rows)
 assert.equal(rows.length,509);assert.deepEqual([...allowedRows].sort(),rows.map(r=>r.key).sort())
 assert.equal(parseMutations({changes:[mut('source:unknown',{done:true})]}),null)
})
test('bounded mutation validation rejects wrong types, unknown fields, duplicate IDs and oversized notes',()=>{
 const m=mut(key,{done:true});assert.equal(parseMutations({changes:[m]}).length,1)
 for(const changes of [[mut(key,{done:'yes'})],[mut(key,{uid:'other'})],[mut(key,{note:'x'.repeat(4001)})],[m,m],Array.from({length:21},()=>mut(key,{done:true})),[mut(key,{})]])assert.equal(parseMutations({changes}),null)
})
test('guest session and protected cloud routes',async()=>{
 const {req}=await fixture()
 assert.deepEqual(await (await req('/api/auth/session','GET',null)).json(),{user:null,configured:true})
 assert.equal((await req('/api/progress','GET',null)).status,401)
 assert.deepEqual((await (await req('/api/auth/session')).json()).user,{id:'gh:1',login:'student1'})
})
test('origin, user mismatch, content-type, unknown keys are rejected before writes',async()=>{
 const {req}=await fixture();const body={changes:[mut(key,{done:true})]}
 assert.equal((await req('/api/progress','PATCH','gh:1',body,{Origin:'https://evil.example'})).status,403)
 assert.equal((await req('/api/progress','PATCH','gh:1',body,{'X-DSAverse-User':'gh:2'})).status,409)
 assert.equal((await req('/api/progress','PATCH','gh:1',body,{'Content-Type':'text/plain'})).status,400)
 assert.equal((await req('/api/progress','PATCH','gh:1',{changes:[mut('unknown',{done:true})]})).status,400)
 assert.deepEqual((await (await req('/api/progress')).json()).state,{})
})
test('two users are isolated; field patches preserve other fields and explicit false/empty',async()=>{
 const {req}=await fixture()
 for(const patch of [{done:true,note:'revision'},{bookmark:true},{done:false}])assert.equal((await req('/api/progress','PATCH','gh:1',{changes:[mut(key,patch)]})).status,200)
 assert.deepEqual((await (await req('/api/progress')).json()).state[key],{done:false,bookmark:true,note:'revision'})
 assert.deepEqual((await (await req('/api/progress','GET','gh:2')).json()).state,{})
 await req('/api/progress','PATCH','gh:1',{changes:[mut(key,{note:''})]})
 assert.equal((await (await req('/api/progress')).json()).state[key].note,'')
})
test('atomic receipt prevents delayed retry from overwriting newer device edit',async()=>{
 const {DB,req}=await fixture();const older=mut(key,{done:true})
 await applyMutations(DB,'gh:1',[older]);await applyMutations(DB,'gh:1',[mut(key,{done:false})]);await applyMutations(DB,'gh:1',[older])
 assert.equal((await (await req('/api/progress')).json()).state[key].done,false)
})
test('guest import is non-destructive and idempotent',async()=>{
 const {DB,req}=await fixture()
 await applyMutations(DB,'gh:1',[mut(key,{note:'existing cloud'})])
 await applyMutations(DB,'gh:1',[mut(key,{done:true,note:'guest'},'import'),mut(key2,{bookmark:true,note:'guest 2'},'import')])
 const {state}=await (await req('/api/progress')).json()
 assert.deepEqual(state[key],{done:false,bookmark:false,note:'existing cloud'})
 assert.deepEqual(state[key2],{done:false,bookmark:true,note:'guest 2'})
})
test('OAuth uses state and S256; wrong callback state fails without exchange',async()=>{
 const {env}=await fixture()
 const r=await accountApi(new Request(origin+'/api/auth/github/start'),env)
 assert.equal(r.status,302)
 const url=new URL(r.headers.get('location'));assert.equal(url.origin,'https://github.com');assert.equal(url.searchParams.get('code_challenge_method'),'S256');assert.equal(url.searchParams.get('redirect_uri'),origin+'/api/auth/github/callback')
 const flow=r.headers.getSetCookie()[0];assert.match(flow,/HttpOnly; SameSite=Lax; Max-Age=600/)
 const oldFetch=globalThis.fetch;let calls=0;globalThis.fetch=async()=>{calls++;throw Error('must not fetch')}
 try{const bad=await accountApi(new Request(origin+'/api/auth/github/callback?code=x&state=bad',{headers:{Cookie:flow.split(';')[0]}}),env);assert.equal(bad.headers.get('location'),origin+'/account?auth=failed');assert.equal(calls,0)}finally{globalThis.fetch=oldFetch}
})
test('mock GitHub OAuth exchanges code, stores hashed session, and logout revokes it',async()=>{
 const {env,DB}=await fixture();const start=await accountApi(new Request(origin+'/api/auth/github/start'),env)
 const auth=new URL(start.headers.get('location')),flow=start.headers.getSetCookie()[0].split(';')[0],state=auth.searchParams.get('state')
 const oldFetch=globalThis.fetch
 globalThis.fetch=async (url,init)=>{
   if(String(url).includes('access_token')){
     const verifier=init.body.get('code_verifier');assert.equal(await hash(verifier),auth.searchParams.get('code_challenge'))
     assert.equal(init.body.get('client_secret'),'test-secret')
     return Response.json({access_token:'fake-github-token'})
   }
   assert.equal(init.headers.Authorization,'Bearer fake-github-token');return Response.json({id:123456,login:'test-user'})
 }
 try{
   const callback=await accountApi(new Request(origin+'/api/auth/github/callback?code=test-code&state='+state,{headers:{Cookie:flow}}),env)
   assert.equal(callback.headers.get('location'),origin+'/account')
   const session=callback.headers.getSetCookie().find(x=>x.startsWith('dsaverse_session='))
   assert.match(session,/HttpOnly; SameSite=Lax/)
   const authCookie=session.split(';')[0],raw=authCookie.split('=')[1],hashed=await hash(raw)
   assert.ok(DB.sql.prepare('SELECT * FROM sessions WHERE token_hash=?').get(hashed))
   assert.equal(DB.sql.prepare('SELECT * FROM sessions WHERE token_hash=?').get(raw),undefined)
   const headers={Cookie:authCookie,'X-DSAverse-User':'gh:123456',Origin:origin}
   assert.deepEqual((await (await accountApi(new Request(origin+'/api/auth/session',{headers}),env)).json()).user,{id:'gh:123456',login:'test-user'})
   assert.equal((await accountApi(new Request(origin+'/api/auth/logout',{method:'POST',headers}),env)).status,200)
   assert.equal((await accountApi(new Request(origin+'/api/progress',{headers}),env)).status,401)
 }finally{globalThis.fetch=oldFetch}
})
test('unsafe origin disabled; production cookies Secure; expired session cannot access state',async()=>{
 const {env,req,DB}=await fixture()
 const disabled=await accountApi(new Request(origin+'/api/auth/session'),{...env,APP_ORIGIN:'http://example.com'})
 assert.deepEqual(await disabled.json(),{user:null,configured:false})
 const secure=await accountApi(new Request('https://dsa.example/api/auth/github/start'),{...env,APP_ORIGIN:'https://dsa.example'})
 assert.match(secure.headers.getSetCookie()[0],/; Secure$/)
 DB.sql.exec('UPDATE sessions SET expires_at=0')
 assert.equal((await req('/api/progress')).status,401)
})
class StorageMock{
 map=new Map()
 get length(){return this.map.size}
 key(i){return [...this.map.keys()][i]??null}
 getItem(k){return this.map.get(k)??null}
 setItem(k,v){this.map.set(k,String(v))}
 removeItem(k){this.map.delete(k)}
 clear(){this.map.clear()}
}
test('guest remains local and migration only selects known nonempty rows',()=>{
 const s=new StorageMock(),guest=new ProgressStore(null,s,()=>{throw Error('guest network')},()=>{})
 guest.change(key,{done:true});guest.change(key,{note:'note'});guest.change(key2,{done:false})
 assert.deepEqual(guest.getSnapshot().state[key],{done:true,bookmark:false,note:'note'})
 assert.deepEqual(guestRows(JSON.parse(s.getItem(storageKey(null))),allowedRows).map(([k])=>k),[key])
 assert.equal(applyPending({[key]:{note:'cloud'}},[{...mut(key,{note:'guest'},'import'),created:0}])[key].note,'cloud')
})
test('offline queue survives reload and syncs; separate accounts never see it',async()=>{
 const s=new StorageMock(),{req}=await fixture()
 const fail=async()=>{throw Error('offline')}
 const first=new ProgressStore('gh:1',s,fail,()=>{})
 first.change(key,{done:true,note:'offline edit'});await first.sync();first.stop()
 assert.equal(first.getSnapshot().pending,1);assert.equal(first.getSnapshot().status,'offline')
 const other=new ProgressStore('gh:2',s,fail,()=>{});assert.deepEqual(other.getSnapshot().state,{})
 const send=(path,init)=>req(path,init.method,'gh:1',init.body?JSON.parse(init.body):undefined,init.headers)
 const reload=new ProgressStore('gh:1',s,send,()=>{})
 assert.equal(reload.getSnapshot().state[key].note,'offline edit')
 await reload.sync();reload.stop()
 assert.equal(reload.getSnapshot().pending,0);assert.equal(reload.getSnapshot().status,'synced')
 assert.equal((await (await req('/api/progress')).json()).state[key].done,true)
 assert.equal([...s.map.keys()].filter(k=>k.startsWith(outboxPrefix('gh:1'))).length,0)
})
test('queued changes from different tabs are separate, and failed acknowledgement is retried safely',async()=>{
 const s=new StorageMock(),{req}=await fixture();let drop=true
 const send=async(path,init)=>{const r=await req(path,init.method,'gh:1',init.body?JSON.parse(init.body):undefined,init.headers);if(init.method==='PATCH'&&drop){drop=false;throw Error('lost response')}return r}
 const a=new ProgressStore('gh:1',s,send,()=>{}),b=new ProgressStore('gh:1',s,send,()=>{})
 a.change(key,{done:true});b.change(key,{bookmark:true});assert.equal([...s.map.keys()].filter(k=>k.startsWith(outboxPrefix('gh:1'))).length,2)
 await a.sync();assert.equal(a.getSnapshot().pending,2)
 await b.sync();a.stop();b.stop();assert.equal(b.getSnapshot().pending,0)
 assert.deepEqual((await (await req('/api/progress')).json()).state[key],{done:true,bookmark:true,note:''})
})
test('static integration shares workspace across roadmap, account and dashboard; resource columns retained',()=>{
 const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
 const app=read('apps/web/src/App.tsx'),roadmap=read('apps/web/src/roadmap/RoadmapSheet.tsx'),learning=read('apps/web/src/learning-state.ts')
 assert.match(app,/<WorkspaceProvider><Shell\/><\/WorkspaceProvider>/);assert.match(app,/path="\/account"/)
 assert.match(roadmap,/store.change\(rowKey,patch\)/);assert.match(roadmap,/ResourceCells problemId/);assert.match(learning,/snapshot.*useWorkspace/)
 assert.doesNotMatch(roadmap,/localStorage.setItem/);assert.match(read('apps/web/src/account/AccountPage.tsx'),/Import guest progress/)
})
