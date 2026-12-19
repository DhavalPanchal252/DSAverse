import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createJudgeStore} from '../../apps/web/src/arena/judge/store.ts'
import {pendingStorage,pendingKey,parsePending} from '../../apps/web/src/arena/judge/pending.ts'
import {createJudgeClient,JudgeHttpError} from '../../apps/web/src/arena/judge/client.ts'
import {active,parseAvailability,parseSubmission,parseHistory,sourceError,mergeRows} from '../../apps/web/src/arena/judge/model.ts'
const user='gh:1',problem='array-sum',version='private-v1-'+'1'.repeat(24),source='int main(){return 0;}'
const id=()=>crypto.randomUUID()
const ready={enabled:true,ready:true,verification:'private-preview',problems:[{problemId:problem,version,totalCases:12}],limits:{sourceBytes:32768,activePerUser:3,history:500,perMinute:10,perDay:100}}
const row=(p,extra={})=>({id:id(),requestId:p.requestId,problemId:problem,suiteVersion:version,language:'cpp20',status:'queued',verification:'private-preview',createdAt:100,updatedAt:100,passedCases:null,totalCases:12,timeMs:null,source:p.source,...extra})
class Storage{
 map=new Map;bad=false
 get length(){if(this.bad)throw Error('denied');return this.map.size}
 key(i){return [...this.map.keys()][i]??null}
 getItem(k){if(this.bad)throw Error('denied');return this.map.get(k)??null}
 setItem(k,v){if(this.bad)throw Error('denied');this.map.set(k,v)}
 removeItem(k){if(this.bad)throw Error('denied');this.map.delete(k)}
}
const tick=()=>new Promise(r=>setTimeout(r,0))
async function until(fn){for(let i=0;i<100;i++){if(fn())return;await tick()}throw Error('Timed out waiting for client state')}
function rig({storage=new Storage(),account=user,problemId=problem,selected='',overrides={}}={}){
 const pending=pendingStorage(()=>storage,account,problemId),jobs=new Map(),posts=[],requests=[],calls=[]
 let availability=ready,lose=false,offline=false,auth=0
 const record=p=>{
  if(jobs.has(p.requestId))return jobs.get(p.requestId)
  const r=row(p,{problemId:p.problemId});jobs.set(p.requestId,r);return r
 }
 const find=jobId=>[...jobs.values()].find(r=>r.id===jobId)
 const client={
  availability:async()=>{calls.push('availability');if(offline)throw Error('offline');return availability},
  history:async(_sig,before)=>{calls.push('history');if(offline)throw Error('offline');return {submissions:[...jobs.values()].filter(r=>r.problemId===problemId).map(({source,...r})=>r),next:null}},
  detail:async(_sig,jobId)=>{calls.push('detail');if(offline)throw Error('offline');const r=find(jobId);if(!r)throw new JudgeHttpError(404);return r},
  receipt:async(_sig,requestId)=>{requests.push(requestId);if(offline)throw Error('offline');const r=jobs.get(requestId);if(!r)throw new JudgeHttpError(404);return r},
  submit:async(_sig,p)=>{posts.push(p);assert.ok(pending.read().items.some(x=>x.payload.requestId===p.requestId));if(offline)throw Error('offline');const r=record(p);if(lose){lose=false;throw Error('lost acknowledgement')}return r},
  cancel:async(_sig,jobId)=>{const r=find(jobId);if(!r||!active(r.status))throw new JudgeHttpError(409);r.status='cancelled';r.updatedAt++;return r},
  ...overrides
 }
 const create=(opts={})=>createJudgeStore({user:account,problem:problemId,client,storage:pending,selected,onAuth:()=>auth++,now:()=>1000,...opts})
 const store=create()
 return {store,create,storage,pending,jobs,posts,requests,calls,record,find,auth:()=>auth,setAvailability:x=>availability=x,lose:()=>lose=true,offline:x=>offline=x}
}
async function start(r){r.store.start();await until(()=>r.store.getSnapshot().availabilityState!=='loading'&&r.store.getSnapshot().historyState!=='loading')}
test('availability, source byte boundaries and strict private response validation',()=>{
 assert.deepEqual(parseAvailability(ready),ready)
 assert.throws(()=>parseAvailability({...ready,ready:true,enabled:false}))
 assert.throws(()=>parseAvailability({...ready,problems:[ready.problems[0],ready.problems[0]]}))
 assert.equal(sourceError('a'.repeat(32768)),null);assert.ok(sourceError('漢'.repeat(11000)));assert.ok(sourceError(' '));assert.ok(sourceError('a\0'))
 const p={requestId:id(),problemId:problem,source,language:'cpp20'},r=row(p)
 assert.equal(parseSubmission(r,problem,true).source,source)
 const clean=parseSubmission({...r,expected:'secret',digest:'private'},problem)
 assert.equal('source' in clean,false);assert.equal('expected' in clean,false);assert.equal('digest' in clean,false)
 for(const bad of [{...r,problemId:'binary-search'},{...r,status:'accepted',passedCases:11},{...r,verification:'pilot'},{...r,timeMs:4},{...r,passedCases:1},{...r,id:'bad'}])assert.throws(()=>parseSubmission(bad,problem))
 assert.throws(()=>parseHistory({submissions:[r,r],next:null},problem))
 assert.equal(mergeRows([r],[{...r,status:'accepted',passedCases:12,updatedAt:101}])[0].status,'accepted')
 assert.equal(mergeRows([{...r,status:'accepted',passedCases:12,updatedAt:101}],[r])[0].status,'accepted')
})
test('pending storage is immutable, bounded, account/problem scoped and refuses invalid records',()=>{
 const s=new Storage(),a=pendingStorage(()=>s,user,problem),b=pendingStorage(()=>s,'gh:2',problem),c=pendingStorage(()=>s,user,'binary-search')
 const p={userId:user,createdAt:1,payload:{requestId:id(),problemId:problem,language:'cpp20',source}}
 a.save(p);assert.deepEqual(a.read().items,[p]);assert.equal(b.read().items.length,0);assert.equal(c.read().items.length,0)
 assert.throws(()=>a.save({...p,payload:{...p.payload,requestId:id()}}))
 assert.equal(parsePending(JSON.stringify(p),'gh:2',problem,pendingKey(p)),null)
 assert.throws(()=>a.remove({...p,payload:{...p.payload,source:'changed'}}))
 a.remove(p);assert.equal(a.read().items.length,0)
 s.setItem(pendingKey(p),'broken');assert.throws(()=>a.read())
})
test('client uses same-origin cookie and user header, strict routes and source-only submission',async()=>{
 const p={requestId:id(),problemId:problem,language:'cpp20',source},r=row(p),seen=[]
 const client=createJudgeClient(user,problem,async(url,init)=>{
  seen.push({url,init});const data=url.endsWith('problems')?ready:url.includes('submissions?')?{submissions:[],next:null}:{submission:r}
  return Response.json(data)
 })
 const sig=new AbortController().signal
 await client.availability(sig);await client.history(sig);await client.receipt(sig,p.requestId);await client.submit(sig,p);await client.cancel(sig,r.id)
 assert.ok(seen.every(x=>x.url.startsWith('/api/judge/')&&x.init.credentials==='same-origin'&&x.init.headers['X-DSAverse-User']===user))
 assert.match(seen[1].url,/problemId=array-sum/);assert.equal(seen[2].init.method,'GET');assert.deepEqual(JSON.parse(seen[3].init.body),p)
 assert.equal(seen[4].init.body,undefined)
 await assert.rejects(client.detail(sig,'../evil'))
})
test('disabled, unenrolled, offline and storage-denied attempts never send a POST',async()=>{
 const r=rig();r.setAvailability({...ready,enabled:false,ready:false});await start(r)
 await r.store.submit(source);assert.equal(r.posts.length,0)
 r.setAvailability({...ready,problems:[]});await r.store.refresh();await until(()=>r.store.getSnapshot().availability?.problems.length===0);await r.store.submit(source);assert.equal(r.posts.length,0)
 r.setAvailability(ready);await r.store.refresh();await until(()=>r.store.getSnapshot().availability?.problems.length===1)
 r.storage.bad=true;await r.store.submit(source);assert.equal(r.posts.length,0);r.store.stop()
})
test('double-click submits exactly one immutable snapshot; acknowledgement clears only its recovery item',async()=>{
 const r=rig();await start(r)
 await Promise.all([r.store.submit(source),r.store.submit('different code')])
 assert.equal(r.posts.length,1);assert.equal(r.posts[0].source,source)
 assert.equal(r.pending.read().items.length,0)
 await until(()=>r.store.getSnapshot().rows.length===1)
 assert.equal(r.store.getSnapshot().detail.source,source);assert.equal(r.store.getSnapshot().rows[0].status,'queued')
 r.store.stop()
})
test('lost POST acknowledgement reconciles by read-only request ID, never sends automatically',async()=>{
 const r=rig();await start(r);r.lose();await r.store.submit(source)
 await until(()=>r.pending.read().items.length===0)
 assert.equal(r.posts.length,1);assert.equal(r.jobs.size,1);assert.ok(r.requests.includes(r.posts[0].requestId));assert.equal(r.store.getSnapshot().rows.length,1)
 r.store.stop()
})
test('recovering a new intent selects its receipt, unless the learner explicitly chose an earlier one',async()=>{
 const r=rig();await start(r);await r.store.submit(source);await until(()=>r.store.getSnapshot().detail?.source===source)
 const first=r.store.getSnapshot().selectedId
 r.lose();await r.store.submit('new attempt');await until(()=>r.pending.read().items.length===0)
 assert.notEqual(r.store.getSnapshot().selectedId,first);assert.equal(r.store.getSnapshot().detail.source,'new attempt')
 r.store.stop()
 let finish,submitted
 const delayed=rig({overrides:{submit:(_sig,p)=>{submitted=p;return new Promise(resolve=>finish=resolve)}}})
 const older=delayed.record({requestId:id(),problemId:problem,language:'cpp20',source:'older'})
 await start(delayed);await until(()=>delayed.store.getSnapshot().detail?.id===older.id)
 const task=delayed.store.submit('brand new');await until(()=>!!submitted)
 delayed.store.select(older.id)
 finish(delayed.record(submitted));await task
 assert.equal(delayed.store.getSnapshot().selectedId,older.id);assert.equal(delayed.store.getSnapshot().detail.source,'older')
 delayed.store.stop()
})
test('network failure retains exact source and request ID through navigation; explicit retry reuses ID',async()=>{
 const r=rig();await start(r);r.offline(true);await r.store.submit(source)
 const [p]=r.pending.read().items;assert.ok(p);assert.equal(p.payload.source,source)
 r.store.stop();r.offline(false)
 const next=r.create();next.start();await until(()=>next.getSnapshot().historyState==='ready')
 assert.equal(r.posts.length,1);assert.equal(next.getSnapshot().pending.length,1)
 await next.retry(p)
 await until(()=>r.pending.read().items.length===0)
 assert.equal(r.posts.length,2);assert.deepEqual(r.posts[0],r.posts[1]);assert.equal(r.jobs.size,1)
 next.stop()
})
test('navigate away during a delayed POST: old response cannot change new workspace; saved receipt recovered',async()=>{
 let finish,submitted
 const r=rig({overrides:{submit:(_sig,p)=>{submitted=p;return new Promise(resolve=>finish=resolve)}}})
 await start(r);const task=r.store.submit(source);await until(()=>!!submitted)
 r.store.stop()
 assert.equal(r.pending.read().items.length,1)
 const confirmed=r.record(submitted);finish(confirmed);await task
 assert.equal(r.store.getSnapshot().rows.length,0)
 const next=r.create();next.start();await until(()=>r.pending.read().items.length===0)
 assert.equal(next.getSnapshot().rows[0].id,confirmed.id)
 next.stop()
})
test('mismatched receipt cannot erase immutable pending snapshot',async()=>{
 let p
 const r=rig({overrides:{submit:async(_sig,payload)=>{p=payload;return row(payload,{source:'other'})},receipt:async()=>{throw new JudgeHttpError(404)}}})
 await start(r);await r.store.submit(source);assert.equal(r.pending.read().items[0].payload.requestId,p.requestId);assert.equal(r.store.getSnapshot().rows.length,0);r.store.stop()
})
test('cancellation waits for server confirmation and never edits draft or optimistic verdict',async()=>{
 const r=rig();await start(r);await r.store.submit(source);const job=r.store.getSnapshot().rows[0]
 await r.store.cancel(job.id);await until(()=>r.store.getSnapshot().rows[0].status==='cancelled')
 assert.equal(r.store.getSnapshot().detail.source,source);assert.equal(r.posts.length,1)
 r.store.stop()
})
test('selection persists by ID when re-entering, including earlier submitted code; late read cannot regress verdict',async()=>{
 const r=rig();const a=r.record({requestId:id(),problemId:problem,language:'cpp20',source:'first'}),b=r.record({requestId:id(),problemId:problem,language:'cpp20',source:'second'})
 b.status='accepted';b.passedCases=12;b.updatedAt=101
 const next=r.create({selected:a.id});next.start()
 await until(()=>next.getSnapshot().detail?.id===a.id);assert.equal(next.getSnapshot().detail.source,'first')
 next.select(b.id);await until(()=>next.getSnapshot().detail?.id===b.id);assert.equal(next.getSnapshot().detail.status,'accepted')
 assert.equal(next.getSnapshot().detail.source,'second')
 next.stop()
})
test('load older pages merges distinct rows, does not reset pagination on refresh',async()=>{
 const a=row({requestId:id(),source},{createdAt:200,updatedAt:200}),b=row({requestId:id(),source},{createdAt:100,updatedAt:100})
 const r=rig({overrides:{history:async(_sig,before)=>before?{submissions:[b],next:null}:{submissions:[a],next:'100:'+a.id},detail:async(_sig,i)=>i===a.id?a:b}})
 await start(r);await r.store.loadMore();assert.equal(r.store.getSnapshot().rows.length,2);assert.equal(r.store.getSnapshot().next,null)
 await r.store.refresh();assert.equal(r.store.getSnapshot().rows.length,2);assert.equal(r.store.getSnapshot().next,null)
 r.store.stop()
})
test('source restoration and UI remain separate from local compiler history and learning progress',()=>{
 const arena=readFileSync(new URL('../../apps/web/src/arena/CodingArena.tsx',import.meta.url),'utf8')
 const ui=readFileSync(new URL('../../apps/web/src/arena/judge/SubmissionPanel.tsx',import.meta.url),'utf8')
 assert.match(arena,/startTrackedRun\(storageId, attempt/)
 assert.match(arena,/setTab\('submissions'\)/);assert.match(arena,/window\.confirm\('Replace the current draft with this submitted code snapshot/)
 assert.match(arena,/updateDraft\(source\)/)
 assert.match(ui,/Preview verdicts are server results, not official lesson completion/)
 assert.doesNotMatch(ui,/markComplete|setDone|startTrackedRun|eraseHistory/)
})
