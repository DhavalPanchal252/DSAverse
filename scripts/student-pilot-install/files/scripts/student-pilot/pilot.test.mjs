import assert from 'node:assert/strict'
import test from 'node:test'
import {assess,forecast,observationTemplate,limits} from './budget.mjs'
import {localBurst} from './local-burst.mjs'
const now=Date.parse('2027-01-02T12:00:00Z')
const sample=()=>({
 ...observationTemplate(20),registeredAccounts:20,checks:Object.fromEntries(Object.keys(observationTemplate().checks).map(k=>[k,true])),
 days:['2026-12-30','2026-12-31','2027-01-01'].map(utcDate=>({utcDate,activeStudents:16,workerRequests:5000,d1RowsRead:100000,d1RowsWritten:4000,databaseBytes:5000000,accountStorageBytes:7000000,apiFailures:0,dataLossIncidents:0}))
})
test('default observation template contains no invented measurements or approval',()=>{
 const out=observationTemplate(20);assert.equal(out.currentLimit,20);assert.equal(out.nextLimit,50);assert.equal(out.registeredAccounts,null);assert.equal(out.days.length,3)
 assert.ok(Object.values(out.checks).every(x=>x===null));assert.throws(()=>assess(out,{now}))
 assert.throws(()=>observationTemplate(300))
})
test('full consecutive UTC evidence can only yield REVIEW_READY; project with a 25% margin and 70% ceilings',()=>{
 const out=assess(sample(),{now});assert.equal(out.status,'REVIEW_READY');assert.equal(out.nextLimit,50);assert.equal(out.minimumActivePerDay,12)
 assert.equal(out.days[0].projected.workerRequests.value,19532)
 assert.equal(out.days[0].projected.databaseBytes.value,15625000)
 assert.equal(out.days[0].projected.accountStorageBytes.value,17625000)
 assert.equal(out.days[0].projected.databaseBytes.limit,500000000)
})
test('sparse activity, missed real-app checks, actual errors or data loss block expansion',()=>{
 const v=sample();v.days[0].activeStudents=2;v.checks.syncRecovery=false;v.days[1].apiFailures=1;v.days[2].dataLossIncidents=1
 const out=assess(v,{now});assert.equal(out.status,'HOLD');assert.match(out.blockers.join(' '),/too sparse/);assert.match(out.blockers.join(' '),/syncRecovery/);assert.match(out.blockers.join(' '),/API failures/);assert.match(out.blockers.join(' '),/data loss/)
})
test('database size independently blocks expansion despite headroom in account-wide storage',()=>{
 const v=sample();v.days[0].databaseBytes=150000000;v.days[0].accountStorageBytes=150000001
 const out=assess(v,{now});assert.equal(out.status,'HOLD');assert.match(out.blockers.join(' '),/projected databaseBytes/)
 assert.ok(out.days[0].projected.accountStorageBytes.withinPlanningCeiling)
})
test('projected writes and worker requests stop rollout before provider limits; exact ceiling accepted',()=>{
 const v=sample();v.days[0].d1RowsWritten=18000;v.days[1].workerRequests=18000
 const out=assess(v,{now});assert.equal(out.status,'HOLD');assert.match(out.blockers.join(' '),/projected d1RowsWritten/);assert.match(out.blockers.join(' '),/projected workerRequests/)
 const exact=sample();exact.days[0].activeStudents=20;exact.days[0].workerRequests=22400;assert.equal(assess(exact,{now}).days[0].projected.workerRequests.value,70000)
 assert.equal(assess(exact,{now}).status,'REVIEW_READY')
})
test('missing, malformed, future, duplicate, nonconsecutive or stale day and skipped stage rejected',()=>{
 for(const edit of [
  v=>v.days[0].d1RowsRead=null,v=>v.days[0].workerRequests=-1,v=>v.days[0].activeStudents=21,
  v=>v.days[0].utcDate='2026-02-30',v=>v.days[0].utcDate='2027-01-02',v=>v.days[0].utcDate=v.days[1].utcDate,
  v=>v.days[0].utcDate='2026-12-20',v=>v.days.forEach((d,i)=>d.utcDate='2026-12-'+(20+i)),
  v=>v.nextLimit=300,v=>v.days[0].databaseBytes=v.days[0].accountStorageBytes+1
 ]){const v=sample();edit(v);assert.throws(()=>assess(v,{now}))}
})
test('forecast rejects missing local measurements, distinguishes scenarios, never grants enrollment',()=>{
 const groups=['launch','idle','progress','draft','cases','events','recovery']
 const report={kind:'local-synthetic-pilot-v1',students:20,measurements:Object.fromEntries(groups.map(g=>[g,{requests:60,rowsRead:200,rowsWritten:g==='idle'?0:60}]))}
 const a=forecast(report,300),b=forecast(report,300,{tabs:2});assert.ok(b.daily.workerRequests.projected>a.daily.workerRequests.projected)
 assert.equal(a.eligibleForExpansion,false);assert.equal(b.daily.workerRequests.withinPlanningCeiling,false);assert.equal(limits.d1RowsWritten,100000)
 assert.throws(()=>forecast(report,301));assert.throws(()=>forecast({...report,measurements:{}},20));assert.throws(()=>forecast(report,20,{refreshMinutes:0}))
})
test('real local compatibility-date Worker / D1 synthetic cohort passes functional checks and row measurements',{timeout:120000},async()=>{
 const report=await localBurst(20)
 assert.equal(report.students,20);assert.ok(Object.values(report.checks).every(Boolean))
 assert.equal(report.measurements.launch.requests,60);assert.equal(report.measurements.idle.requests,60)
 assert.equal(report.measurements.idle.rowsWritten,0);assert.ok(report.measurements.progress.rowsWritten>0);assert.ok(report.measurements.events.rowsWritten>0)
 assert.ok(forecast(report,20).daily.d1RowsWritten.projected>0)
})
