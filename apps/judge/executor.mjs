import {spawn} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {isAbsolute} from 'node:path'
import {checkOutput} from './contracts.mjs'
import {privateVersion,maxPrivateCases} from '../api/src/judge/registry.ts'
const binaryLimit=2*1024*1024
const outputLimit=32768
export function containerArgs(name,image,phase){
 if(!/^dsa-judge-[a-f0-9-]{36}$/.test(name)||!/^sha256:[a-f0-9]{64}$/.test(image)||!['compile','run'].includes(phase))throw Error('Invalid sandbox configuration')
 return ['create','--pull=never','-i','--name',name,'--label','org.dsaverse.judge=pilot-v1','--runtime','runsc','--network','none','--read-only','--user','65532:65532','--cap-drop','ALL','--security-opt','no-new-privileges','--pids-limit','64','--memory',phase==='compile'?'512m':'128m','--memory-swap',phase==='compile'?'512m':'128m','--cpus','1','--ulimit','core=0:0','--ulimit','nofile=64:64','--ulimit','fsize=16777216:16777216','--log-driver','none','--tmpfs','/work:rw,exec,nosuid,nodev,size=32m,mode=0700,uid=65532,gid=65532','--tmpfs','/tmp:rw,noexec,nosuid,nodev,size=16m,mode=1777','--workdir','/work','--entrypoint',phase==='compile'?'/usr/local/bin/dsa-compile':'/usr/local/bin/dsa-run',image]
}
function runCommand(docker,args,input=Buffer.alloc(0),ms=8000,stdoutMax=32768,stderrMax=32768){
 return new Promise(resolve=>{
  const started=performance.now()
  let child,reason=null,out=[],errors=[],bytes=0,errBytes=0,settled=false,timer
  const finish=(code)=>{if(settled)return;settled=true;clearTimeout(timer);resolve({code,reason,stdout:Buffer.concat(out),stderr:Buffer.concat(errors),timeMs:Math.ceil(performance.now()-started)})}
  try{child=spawn(docker,['--host','unix:///var/run/docker.sock',...args],{shell:false,env:{PATH:'/usr/bin:/bin',LANG:'C',HOME:'/nonexistent',DOCKER_CONFIG:'/nonexistent'},stdio:['pipe','pipe','pipe']})}
  catch{reason='engine';finish(null);return}
  const stop=r=>{if(!reason)reason=r;child.kill('SIGKILL')}
  timer=setTimeout(()=>stop('time-limit'),ms)
  child.on('error',()=>{reason='engine';finish(null)})
  child.on('close',code=>finish(code))
  child.stdin.on('error',()=>{}) // A program may deliberately close stdin.
  child.stdout.on('data',c=>{bytes+=c.length;if(bytes>stdoutMax)stop('output-limit');else out.push(c)})
  child.stderr.on('data',c=>{errBytes+=c.length;if(errBytes>stderrMax)stop('output-limit');else errors.push(c)})
  child.stdin.end(input)
 })
}
export function makeExecutor({docker='/usr/bin/docker',image,command=runCommand}){
 if(!isAbsolute(docker)||!/^sha256:[a-f0-9]{64}$/.test(image??''))throw Error('Use an absolute Docker binary path and immutable image ID')
 let unhealthy=false
 const call=(args,...rest)=>command(docker,args,...rest)
 const must=async(args)=>{const r=await call(args);if(r.reason||r.code!==0)throw Error('Docker control operation failed');return r.stdout.toString('utf8')}
 async function remove(name){
  const r=await call(['rm','-f',name])
  if(!r.reason&&r.code===0)return
  // Never interpret daemon error text as proof of cleanup; independently list exact name.
  try{const names=(await must(['ps','-a','--filter','name=^/'+name+'$','--format','{{.Names}}'])).trim();if(!names)return}catch{}
  unhealthy=true;throw Error('Sandbox cleanup could not be confirmed; stop runner')
 }
 async function phase(kind,input){
  if(unhealthy)throw Error('Executor unhealthy')
  const name='dsa-judge-'+randomUUID()
  try{
   try{await must(containerArgs(name,image,kind))}catch{unhealthy=true;throw Error('Container create could not be confirmed')}
   const actual=(await must(['inspect','--format','{{.HostConfig.Runtime}}',name])).trim()
   if(actual!=='runsc'){unhealthy=true;throw Error('Sandbox runtime mismatch')}
   const r=await call(['start','-ai',name],input,kind==='compile'?30000:4000,kind==='compile'?binaryLimit:outputLimit,outputLimit)
   if(r.reason==='time-limit'||r.reason==='output-limit')return {status:r.reason,timeMs:r.timeMs}
   if(r.reason){unhealthy=true;return {status:'judge-error',timeMs:0}}
   const st=JSON.parse(await must(['inspect','--format','{{json .State}}',name]))
   if(st.OOMKilled===true)return {status:'memory-limit',timeMs:r.timeMs}
   if(st.Status!=='exited'||!Number.isInteger(st.ExitCode)||st.Error){unhealthy=true;return {status:'judge-error',timeMs:0}}
   if(st.ExitCode!==0)return {status:kind==='compile'?'compile-error':'runtime-error',timeMs:r.timeMs}
   if(r.code!==0){unhealthy=true;return {status:'judge-error',timeMs:0}}
   if(kind==='compile'&&!r.stdout.length){unhealthy=true;return {status:'judge-error',timeMs:0}}
   return {status:'ok',output:r.stdout,timeMs:r.timeMs}
  }catch{unhealthy=true;return {status:'judge-error',timeMs:0}}
  finally{await remove(name)}
 }
 const compile=source=>phase('compile',Buffer.from(source,'utf8'))
 const run=(binary,input)=>{
  if(!Buffer.isBuffer(binary)||binary.length<1||binary.length>binaryLimit)throw Error('Invalid compiled artifact')
  const header=Buffer.alloc(4);header.writeUInt32BE(binary.length)
  return phase('run',Buffer.concat([header,binary,Buffer.from(input,'utf8')]))
 }
 async function preflight(){
  if((await must(['ps','-a','--filter','label=org.dsaverse.judge=pilot-v1','--format','{{.Names}}'])).trim())throw Error('Unclean prior judge containers; operator must inspect before startup')
  const runtimes=JSON.parse(await must(['info','--format','{{json .Runtimes}}']))
  if(!Object.hasOwn(runtimes,'runsc'))throw Error('Required gVisor runsc runtime unavailable')
  if((await must(['image','inspect','--format','{{.Id}}',image])).trim()!==image)throw Error('Pinned image unavailable')
  const compiled=await compile('#include <iostream>\nint main(){int x;std::cin>>x;std::cout<<x+1;}')
  if(compiled.status!=='ok')throw Error('Sandbox compile preflight failed')
  const executed=await run(compiled.output,'41\n')
  if(executed.status!=='ok'||executed.output.toString().trim()!=='42')throw Error('Sandbox execution preflight failed')
 }
 return {compile,run,preflight,healthy:()=>!unhealthy}
}
const failures=new Set(['compile-error','runtime-error','time-limit','memory-limit','output-limit','judge-error'])
export async function grade(executor,job,suite){
 const totalCases=suite.cases.length,isPrivate=privateVersion.test(suite.version)
 const hasTime=()=>!Number.isSafeInteger(job.leaseUntil)||Date.now()+45000<job.leaseUntil
 const result=(verdict,passedCases,timeMs)=>({verdict,passedCases,totalCases,timeMs:Math.min(120000,Math.max(0,Math.ceil(timeMs)))})
 if(totalCases<1||totalCases>maxPrivateCases||!hasTime()||job.problemId!==suite.problemId||job.version!==suite.version||job.digest!==suite.digest||job.totalCases!==totalCases||job.language!=='cpp20'||typeof job.source!=='string'||Buffer.byteLength(job.source)>32768)return result('judge-error',0,0)
 let passed=0,ms=0
 try{
  const compiled=await executor.compile(job.source)
  if(compiled.status!=='ok')return result(failures.has(compiled.status)?compiled.status:'judge-error',0,compiled.timeMs??0)
  for(const c of suite.cases){
   if(!hasTime())return result('judge-error',0,ms)
   const r=await executor.run(compiled.output,c.input);ms+=r.timeMs??0
   if(r.status!=='ok')return result(failures.has(r.status)?r.status:'judge-error',r.status==='judge-error'?0:passed,ms)
   // Pilot remains unchanged; private suites use the reviewed contract-specific checker.
   const output=r.output.toString('utf8')
   if(!(isPrivate?checkOutput(suite.problemId,output,c.expected):output.trim()===c.expected))return result('wrong-answer',passed,ms)
   passed++
  }
  return result('accepted',passed,ms)
 }catch{return result('judge-error',0,ms)}
}
