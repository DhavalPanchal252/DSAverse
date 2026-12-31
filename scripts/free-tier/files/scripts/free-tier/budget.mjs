// Offline planning arithmetic, not live metering, pricing verification or a promise of capacity.
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
export function estimate({students,hours=8,devices=1,extraPerStudent=40,idleMinutes=10}){
 for(const [n,lo,hi] of [[students,1,500],[hours,1,24],[devices,1,5],[extraPerStudent,0,1000],[idleMinutes,5,60]])if(!Number.isSafeInteger(n)||n<lo||n>hi)throw Error('Invalid planning input')
 const baseline=students*devices*Math.ceil(hours*60/idleMinutes)*3,extra=students*extraPerStudent,total=baseline+extra
 return {students,hours,devices,idleMinutes,baseline,extra,total,freeWorkerDailyLimit:100000,headroom:100000-total,withinPlanningLimit:total<=80000,estimateOnly:true}
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1])){try{console.log(JSON.stringify(estimate({students:Number(process.argv[2]??300),hours:Number(process.argv[3]??8),devices:Number(process.argv[4]??1),extraPerStudent:Number(process.argv[5]??40)}),null,2))}catch{console.error('Usage: node scripts/free-tier/budget.mjs [students] [hours] [devices] [extra requests per student]');process.exitCode=1}}
