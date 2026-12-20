import {access,constants} from 'node:fs/promises'
import {resolve} from 'node:path'
import {makeExecutor} from '../../apps/judge/executor.mjs'
import {openLocalApi} from './local-api.mjs'
import {verifyIsolation} from './probes.mjs'
import {verifyLiveSuite} from './live-suite.mjs'

let interrupted=false,api
process.on('SIGINT',()=>{interrupted=true})
process.on('SIGTERM',()=>{interrupted=true})
async function main(){
 const [ack,bundle,...extras]=process.argv.slice(2)
 if(ack!=='--ack-isolated-linux-host'||!bundle||extras.length)throw Error('Usage: node scripts/judge-live/live-verify.mjs --ack-isolated-linux-host <local Worker dry-run index.js>')
 if(process.platform!=='linux')throw Error('A dedicated Linux host with Docker and gVisor is required')
 if(!/^sha256:[a-f0-9]{64}$/.test(process.env.JUDGE_IMAGE_ID??''))throw Error('Set JUDGE_IMAGE_ID to the immutable, reviewed local image ID')
 try{await access('/usr/bin/docker',constants.X_OK)}catch{throw Error('Docker CLI unavailable at /usr/bin/docker; no sandbox or API was started')}
 await access(resolve(bundle),constants.R_OK)
 // Never consume real runner tokens, origins, private suite directories or real D1 bindings.
 const executor=makeExecutor({docker:'/usr/bin/docker',image:process.env.JUDGE_IMAGE_ID})
 console.log('Checking real sandbox configuration and isolation on the dedicated host…')
 await verifyIsolation(executor)
 console.log('PASS real compilation, execution and isolation probe')
 if(interrupted)throw Error('Verification interrupted')
 api=await openLocalApi(resolve(bundle))
 await verifyLiveSuite(api,executor,{log:console.log,shouldStop:()=>interrupted})
 if(interrupted)throw Error('Verification interrupted')
 await api.close();api=undefined
 console.log('LIVE VERIFICATION PASSED on this image/host. Temporary test DB and suites were removed. This does not enable the application judge or certify production security.')
}
main().catch(error=>{
 // Fixed stage messages from our checks are safe. Underlying bundle/daemon errors can contain
 // configuration values; do not print them. Operators should inspect their controlled host.
 const message=error?.message??''
 const safe=/^(Usage:|A dedicated Linux|Set JUDGE_IMAGE_ID|Docker CLI unavailable|Isolation probe|Executor unhealthy|Verification interrupted|Judge status API failed|Fixture unexpectedly ready|Runner stopped|Submission detail failed|Submission creation failed|Missing receipt|Idempotent receipt|Cross-account|Array sum correct:|Binary search correct:|Wrong answer:|Compilation error:|Runtime error:|Wall time limit:|Output limit:|Memory limit:|Private receipt|Private case-count|Private data|Cancellation failed|Post-cancellation|Second account|Late verdict|Own history|Existing learning|Required sandbox|Unclean judge|Pinned image unavailable|Sandbox compile preflight|Sandbox execution preflight|Docker control operation)/.test(message)
 console.error('LIVE VERIFICATION FAILED:',safe?message:'inspect the sandbox, local bundle and API configuration; no private data logged.')
 process.exitCode=1
}).finally(async()=>{if(api)try{await api.close()}catch{console.error('Could not confirm temporary fixture cleanup. Inspect the test host.');process.exitCode=1}})
