import test from 'node:test'
import assert from 'node:assert/strict'
import { localDay,validDay,shiftDay,dayDifference,eventKey,isActivity,makeReview,revisionQueue,reviewInterval,dayStats,topicStats,retainedEntries,recentAttempts,attemptOutcome,MAX_EVENTS } from '../../apps/web/src/learning/model.ts'
import { createLearningStore,learningPrefix,scopeFor } from '../../apps/web/src/learning/storage.ts'
const today='2026-12-19', date=(day=today)=>new Date(day+'T12:00:00'), stamp=(day=today)=>({day,at:date(day).getTime()})
const complete=(problem='a',day=today)=>({kind:'complete',problem,...stamp(day)})
const run=(id,problem='a',outcome='wrong',day=today)=>({kind:'run',id,problem,outcome,...stamp(day)})
const row=(id)=>({key:id,problemId:id,title:id,module:'arrays'})
const rows=[row('a'),row('b'),row('c'),row('d')]
const data=()=>{const map=new Map();return {map,get length(){return map.size},key:i=>[...map.keys()][i]??null,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}}
test('civil date arithmetic across month, leap year and DST',()=>{
 assert.equal(localDay(date()),today);assert.equal(shiftDay('2024-02-28',1),'2024-02-29');assert.equal(shiftDay('2024-12-31',1),'2025-01-01')
 assert.equal(dayDifference('2026-03-09','2026-03-07'),2);assert.equal(validDay('2026-02-30'),false);assert.equal(validDay(today),true)
})
test('recall intervals stay bounded and early reviews never advance the schedule',()=>{
 for(const [rating,interval] of [['again',1],['hard',2],['good',3],['easy',7]]){
  const r=makeReview([],'a',rating,date());assert.equal(r.interval,interval);assert.equal(r.due,shiftDay(today,interval));assert.ok(isActivity(r));assert.equal(makeReview([r],'a','easy',date()),null)
  assert.equal(makeReview([r],'a','again',date(r.due)).interval,1)
 }
 assert.equal(reviewInterval({interval:90},'easy'),90);assert.equal(reviewInterval({interval:90},'hard'),14);assert.equal(reviewInterval({interval:90},'good'),60)
})
test('revision queue retains historical completion and bookmark without inventing events',()=>{
 const q=revisionQueue(rows,{a:{done:true},b:{bookmark:true}},[run('x','c'),run('y','d','cancelled')],today)
 assert.deepEqual(new Set(q.map(x=>x.id)),new Set(['a','b','c']));assert.equal(q.filter(x=>x.due).length,3)
 const r=makeReview([],'a','easy',date())
 assert.equal(revisionQueue(rows,{},[r],today)[0].due,false)
 assert.equal(revisionQueue(rows,{},[r],r.due)[0].due,true)
})
test('daily goals count distinct known lessons, streak spans yesterday, cancelled runs excluded',()=>{
 const events=[complete('a'),run('1','a'),run('2','b','checked-passed'),run('3','c','cancelled'),run('4',null,'unchecked'),complete('b','2026-12-18'),complete('c','2026-12-17'),complete('d','2026-12-20')]
 const stats=dayStats(events,today,new Set(['a','b','c','d']))
 assert.equal(stats.map.get(today).lessons.size,2);assert.equal(stats.map.get(today).runs,3);assert.equal(stats.current,3);assert.equal(stats.best,3);assert.equal(stats.activeDays,3)
 assert.equal(dayStats(events.filter(e=>e.day<today),today,new Set()).current,2)
})
test('latest results and real sample/custom verdicts never count unchecked or cancelled as success',()=>{
 const status=(status,kind,results)=>attemptOutcome({status,kind,results})
 assert.equal(status('finished','samples',[{verdict:'passed'}]),'samples-passed')
 assert.equal(status('finished','custom-all',[{verdict:'passed'},{verdict:'completed'}]),'unchecked')
 assert.equal(status('finished','custom',[{verdict:'wrong'}]),'wrong')
 assert.equal(status('cancelled','samples',[]),'cancelled');assert.equal(status('timed-out','custom',[]),'timeout')
 assert.equal(status('compile-error','samples',[]),'compile-error');assert.equal(status('finished','samples',[null]),'failed')
 const events=[run('1','a','samples-passed','2026-12-18'),run('2','a','wrong'),run('3','b','unchecked'),run('4','c','checked-passed'),run('5','d','cancelled')]
 const t=topicStats([{module:{slug:'arrays',title:'Arrays'},rows}],{a:{done:true}},events,today)[0]
 assert.deepEqual(t,{slug:'arrays',title:'Arrays',total:4,done:1,attempted:3,checked:2,passed:1})
 assert.equal(recentAttempts(events,today).length,4)
})
test('isolated account storage, same-day deduplication and independent tab writes',()=>{
 const s=data(),a=createLearningStore('gh:12',()=>s,date),b=createLearningStore('gh:12',()=>s,date),guest=createLearningStore('guest',()=>s,date)
 assert.equal(a.add(complete()),true);assert.equal(a.add(complete()),false);assert.equal(b.add(run('1')),true)
 a.refresh();assert.equal(a.getSnapshot().events.length,2);assert.equal(a.rate('a','good'),true);assert.equal(b.rate('a','easy'),false)
 a.setGoal(5);b.refresh();assert.equal(b.getSnapshot().goal,5);guest.refresh();assert.equal(guest.getSnapshot().events.length,0);assert.equal(guest.getSnapshot().goal,3)
 assert.equal(scopeFor('gh:12'),'gh:12');assert.equal(scopeFor(null),'guest');assert.equal(scopeFor('invalid'),'guest')
 const reload=createLearningStore('gh:12',()=>s,date);assert.deepEqual(reload.getSnapshot(),a.getSnapshot())
})
test('blocked storage retains live data, recovers pending changes and preserves readable records',()=>{
 const s=data();let blocked=false
 const access=()=>blocked?undefined:s
 const a=createLearningStore('guest',access,date)
 a.add(complete());blocked=true;a.add(run('xx'));a.setGoal(4)
 assert.equal(a.getSnapshot().events.length,2);assert.equal(a.getSnapshot().storageError,true)
 blocked=false;a.refresh();assert.equal(a.getSnapshot().storageError,false);assert.equal(a.getSnapshot().goal,4)
 s.setItem(learningPrefix('guest')+'goal','bad');s.setItem(learningPrefix('guest')+'event:broken','{')
 a.refresh();assert.equal(a.getSnapshot().events.length,2);assert.equal(a.getSnapshot().storageError,true);assert.equal(a.getSnapshot().goal,3)
})
test('retention bounds recent events and retains overdue schedules without adding historical activity',()=>{
 const old=makeReview([],'a','good',date('2024-12-18')),records=[old,complete('a','2024-12-18'),...Array.from({length:MAX_EVENTS+10},(_,i)=>run('x-'+i,null,'unchecked'))].map(event=>({key:eventKey(event),event}))
 const retained=retainedEntries(records,today).map(e=>e.event)
 assert.equal(retained.length,MAX_EVENTS+1);assert.ok(retained.includes(old));assert.equal(dayStats(retained,today,new Set(['a'])).map.get(today).lessons.size,0);assert.equal(revisionQueue(rows,{},retained,today)[0].due,true)
 assert.equal(isActivity({...old,due:today}),false)
})
