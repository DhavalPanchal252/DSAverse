// Explicit simulation of executor results; tests bundled Worker, SQLite fixture and runner HTTP protocol only.
// This command cannot certify Docker, execute C++ or enable application judging.
import {openLocalApi} from './local-api.mjs'
import {verifyLiveSuite} from './live-suite.mjs'
import {probes} from './probes.mjs'
import {expectedFor} from '../../apps/judge/contracts.mjs'
import {resolve} from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'
async function main(){
 if(process.argv.length!==3)throw Error('Usage: node scripts/judge-live/simulation-smoke.mjs <dry-run index.js>')
 const api=await openLocalApi(resolve(process.argv[2]))
 const executor={
  preflight:async()=>{},healthy:()=>true,assertClean:async()=>{},
  compile:async source=>{const p=probes.find(p=>p.source===source);return p?.verdict==='compile-error'?{status:'compile-error',timeMs:1}:{status:'ok',output:Buffer.from(source),timeMs:1}},
  run:async(binary,input)=>{
   const p=probes.find(p=>p.source===binary.toString())
   if(!p)throw Error('Unexpected fixture source')
   // Delay the slow fixture so that cancellation observes the running state.
   if(p.verdict==='time-limit')await sleep(1000)
   if(p.verdict==='accepted'||p.verdict==='wrong-answer')return {status:'ok',output:Buffer.from(p.verdict==='accepted'?expectedFor(p.problemId,input):'WRONG'),timeMs:1}
   return {status:p.verdict,timeMs:1}
  }
 }
 try{await verifyLiveSuite(api,executor,{log:message=>console.log('SIMULATED EXECUTOR — '+message),pollMs:80,deadlineMs:30000})}
 finally{await api.close()}
 console.log('SIMULATION PASSED: bundled Worker/SQLite/HTTP, simulated Docker outcomes; not live sandbox verification.')
}
main().catch(e=>{console.error('Simulation failed:',e.message);process.exitCode=1})
