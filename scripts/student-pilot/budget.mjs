// Offline projections only. Never contacts Cloudflare, reads credentials,
// changes limits or deploys. Enter full UTC-day totals from the account.
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
export const limits=Object.freeze({workerRequests:100000,d1RowsRead:5000000,d1RowsWritten:100000,databaseBytes:500000000,accountStorageBytes:5000000000})
export const headroomFraction=.7, safetyMultiplier=1.25
const stages=[20,50,100,300]
const metrics=Object.keys(limits)
const daily=metrics.slice(0,3)
const groups=['launch','idle','progress','draft','cases','events','recovery']
const requiredChecks=['githubLogin','googleLogin','crossAccountIsolation','syncRecovery','draftAndCases','mobileAndLowEnd','compileRepeat','freePlanConfirmed','workerCpuAndErrorReview']
const int=(n,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
const assert=(truth,message)=>{if(!truth)throw Error(message)}
const validateDay=(day)=>{assert(typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day),'Invalid UTC date');const date=new Date(day+'T00:00:00Z');assert(Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===day,'Invalid UTC date');return date.getTime()}
export function readJson(path){const raw=readFileSync(path,'utf8');assert(raw.length<=2000000,'Input too large');return JSON.parse(raw.replace(/^\uFEFF/,''))}
const metricReport=values=>Object.fromEntries(metrics.map(k=>[k,{value:values[k],limit:limits[k],planningCeiling:Math.floor(limits[k]*headroomFraction),usedPercent:Math.round(values[k]/limits[k]*1000)/10,withinPlanningCeiling:values[k]<=limits[k]*headroomFraction}]))
export function forecast(report,students,{hours=8,tabs=1,refreshMinutes=10,progressBatches=8,draftSaves=12,caseSaves=4,eventBatches=5,recoveryBundles=1}={}){
 assert(stages.includes(students)&&int(hours,1,24)&&int(tabs,1,5)&&int(refreshMinutes,5,60)&&[progressBatches,draftSaves,caseSaves,eventBatches,recoveryBundles].every(n=>int(n,0,1000)),'Invalid forecast parameters')
 assert(report?.kind==='local-synthetic-pilot-v1'&&stages.includes(report.students)&&object(report.measurements),'Use a valid local-burst report')
 const m=report.measurements
 for(const g of groups)assert(object(m[g])&&int(m[g].requests,1)&&int(m[g].rowsRead,1)&&int(m[g].rowsWritten)&&m[g].requests%report.students===0,'Invalid local D1 measurements for '+g)
 const actions={launch:tabs,idle:tabs*Math.ceil(hours*60/refreshMinutes),progress:progressBatches,draft:draftSaves,cases:caseSaves,events:eventBatches,recovery:recoveryBundles}
 const values=Object.fromEntries(daily.map((k,i)=>[k,Math.ceil(students*safetyMultiplier*groups.reduce((n,g)=>n+actions[g]*m[g][['requests','rowsRead','rowsWritten'][i]]/report.students,0))]))
 return {students,assumptions:{hours,tabs,refreshMinutes,progressBatches,draftSaves,caseSaves,eventBatches,recoveryBundles,safetyMultiplier},daily:Object.fromEntries(daily.map(k=>[k,{projected:values[k],limit:limits[k],planningCeiling:Math.floor(limits[k]*headroomFraction),withinPlanningCeiling:values[k]<=limits[k]*headroomFraction}])),storage:'Use observed production database and account storage in the rollout gate. No extrapolation from experimental SQLite pages.',estimateOnly:true,eligibleForExpansion:false}
}
export function observationTemplate(current=20){
 assert(stages.includes(current)&&current!==300,'Current pilot should be 20, 50 or 100')
 return {schema:1,currentLimit:current,nextLimit:stages[stages.indexOf(current)+1],registeredAccounts:null,source:'cloudflare-dashboard-full-utc-day',checks:Object.fromEntries(requiredChecks.map(k=>[k,null])),days:Array.from({length:3},()=>({utcDate:null,activeStudents:null,workerRequests:null,d1RowsRead:null,d1RowsWritten:null,databaseBytes:null,accountStorageBytes:null,apiFailures:null,dataLossIncidents:null}))}
}
export function assess(v,{now=Date.now()}={}){
 assert(object(v)&&v.schema===1&&stages.includes(v.currentLimit)&&v.currentLimit!==300&&v.nextLimit===stages[stages.indexOf(v.currentLimit)+1]&&v.source==='cloudflare-dashboard-full-utc-day','Invalid pilot observation / next stage')
 assert(int(v.registeredAccounts,1,v.currentLimit),'Enter the observed registered account count')
 assert(object(v.checks)&&Array.isArray(v.days)&&v.days.length===3,'Enter all three complete UTC days and real-app check results')
 const blockers=[],rows=[],today=Date.UTC(new Date(now).getUTCFullYear(),new Date(now).getUTCMonth(),new Date(now).getUTCDate())
 for(const k of requiredChecks)if(v.checks[k]!==true)blockers.push('Real-app check not passed: '+k)
 const minActive=Math.ceil(v.currentLimit*.6)
 const sorted=v.days.map(d=>{assert(object(d),'Invalid daily record');return {...d,time:validateDay(d.utcDate)}}).sort((a,b)=>a.time-b.time)
 assert(sorted.every((d,i)=>d.time<today&&d.time===sorted[0].time+i*86400000)&&sorted[2].time>=today-7*86400000,'Provide 3 consecutive completed UTC days ending within the last 7 days')
 for(const d of sorted){
  const day=d.utcDate
  assert(int(d.activeStudents,1,v.registeredAccounts)&&[...metrics,'apiFailures','dataLossIncidents'].every(k=>int(d[k])),'Missing or invalid observed metrics on '+day)
  assert(d.accountStorageBytes>=d.databaseBytes,'Account storage cannot be smaller than this database')
  if(d.activeStudents<minActive)blockers.push(day+': fewer than '+minActive+' active learners; pilot evidence too sparse')
  if(d.apiFailures)blockers.push(day+': investigate API failures before expanding ('+d.apiFailures+')')
  if(d.dataLossIncidents)blockers.push(day+': data loss reported; stop expansion')
  const factor=safetyMultiplier*v.nextLimit/d.activeStudents
  const scaled=Object.fromEntries(daily.map(k=>[k,Math.ceil(d[k]*factor)]))
  // Account-level daily metrics conservatively scale all other account traffic too.
  scaled.databaseBytes=Math.ceil(d.databaseBytes*v.nextLimit/v.registeredAccounts*safetyMultiplier)
  scaled.accountStorageBytes=Math.ceil(d.accountStorageBytes-d.databaseBytes+scaled.databaseBytes)
  assert(metrics.every(k=>Number.isSafeInteger(scaled[k])),'Scaled evidence exceeds safe numeric range')
  const observed=metricReport(d),projected=metricReport(scaled)
  for(const k of metrics){if(!observed[k].withinPlanningCeiling)blockers.push(day+': actual '+k+' above planning ceiling');if(!projected[k].withinPlanningCeiling)blockers.push(day+': projected '+k+' above planning ceiling')}
  rows.push({day,activeStudents:d.activeStudents,observed,projected})
 }
 return {status:blockers.length?'HOLD':'REVIEW_READY',currentLimit:v.currentLimit,nextLimit:v.nextLimit,minimumActivePerDay:minActive,days:rows,blockers,notes:['Review-ready is not automatic approval or proof of capacity; compare current official limits and check dashboard CPU/latency/errors.','Daily D1 and Worker limits are shared across the account; storage is a per-database and per-account constraint.','No cloud changes; no authorization to increase enrollment. These checks do not test private judging, examinations or proctoring.']}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const [command,file,...rest]=process.argv.slice(2)
  let report
  if(command==='template'&&file&&!rest.length)report=observationTemplate(Number(file))
  else if(command==='assess'&&file&&!rest.length)report=assess(readJson(file))
  else if(command==='forecast'&&file&&!rest.length){const local=readJson(file);report={typical:stages.map(n=>forecast(local,n)),focusHeavy:stages.map(n=>forecast(local,n,{refreshMinutes:5})),twoTabs:stages.map(n=>forecast(local,n,{tabs:2})),note:'Refresh rates model timer/focus traffic; reconnect, reload and manual actions can exceed these examples. No production measurement.'}}
  else throw Error('Usage: node scripts/student-pilot/budget.mjs template 20|50|100 | forecast <local-report.json> | assess <observation.json>')
  console.log(JSON.stringify(report,null,2))
  if(report.status==='HOLD')process.exitCode=2
 }catch(e){console.error('Pilot budget stopped:',e.message);process.exitCode=1}
}
