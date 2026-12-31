import {COMPILE_TIMEOUT,MAX_OUTPUT,jobValidationError} from './protocol.ts'
import type {Job,WorkerMessage} from './protocol.ts'

export type CompileRequest={type:'warm'}|{type:'compile';id:number;source:string}
export type RunWorker={
 onmessage:((event:MessageEvent<WorkerMessage>)=>void)|null
 onerror:((event:ErrorEvent)=>void)|null
 onmessageerror:((event:MessageEvent)=>void)|null
 postMessage:(job:Job)=>void
 terminate:()=>void
}
export const COMPILER_IDLE_MS=90_000
type Cache={workspace:string;source:string;module:WebAssembly.Module;diagnostics:string}
type Active={
 id:number;workspace:string;job:Job;proxy:RunWorker
 execution:Worker|null;awaitingCompile:boolean
}
const errorText=(error:unknown)=>error instanceof Error?error.message:String(error)

// The runner's existing watchdog terminates the disposable run proxy. Only a
// compilation still in flight is killed with it. Successful toolchain modules
// and one exact, workspace-scoped program may remain in tab memory until idle.
export function createCompilerPool(makeCompiler:()=>Worker,makeExecution:()=>Worker){
 let compiler:Worker|null=null,ready=false,active:Active|null=null,cache:Cache|null=null,sequence=0
 let idle:ReturnType<typeof setTimeout>|undefined,warmDeadline:ReturnType<typeof setTimeout>|undefined
 const dropCompiler=()=>{
  clearTimeout(warmDeadline);warmDeadline=undefined
  const old=compiler;compiler=null;ready=false;old?.terminate()
 }
 const clearIdle=()=>{clearTimeout(idle);idle=undefined}
 const expire=()=>{clearIdle();if(!active){cache=null;dropCompiler()}}
 const idleLater=()=>{clearIdle();if(!active)idle=setTimeout(expire,COMPILER_IDLE_MS)}
 const send=(a:Active,message:WorkerMessage)=>{if(active===a)a.proxy.onmessage?.({data:message} as MessageEvent<WorkerMessage>)}
 const fail=(a:Active,message:string)=>send(a,{type:'error',message})
 function execute(a:Active,program:Cache){
  if(active!==a)return
  a.awaitingCompile=false
  try{
   const w=makeExecution();a.execution=w
   w.onmessage=event=>{if(active===a&&a.execution===w)a.proxy.onmessage?.(event)}
   w.onerror=event=>{if(active===a&&a.execution===w)fail(a,event.message||'Execution worker failed.')}
   w.onmessageerror=()=>{if(active===a&&a.execution===w)fail(a,'Invalid execution worker response.')}
   w.postMessage({...a.job,module:program.module,diagnostics:program.diagnostics})
  }catch(error){fail(a,errorText(error))}
 }
 function ensureCompiler(){
  if(compiler)return compiler
  const w=makeCompiler();compiler=w;ready=false
  const broken=(message:string)=>{
   if(compiler!==w)return
   dropCompiler()
   if(active?.awaitingCompile)fail(active,message)
  }
  w.onerror=event=>broken(event.message||'Compiler worker failed.')
  w.onmessageerror=()=>broken('Invalid compiler worker response.')
  w.onmessage=event=>{
   if(compiler!==w)return
   const m=event.data
   if(!m||typeof m!=='object')return broken('Invalid compiler worker response.')
   if(m.type==='ready'){
    ready=true;clearTimeout(warmDeadline);warmDeadline=undefined
    if(!active)idleLater()
    return
   }
   if(m.type==='warm-error'){
    // If a run is queued against the same initialization promise it receives
    // its own error. Idle failure is quietly released; an explicit run retries.
    if(!active?.awaitingCompile){dropCompiler();idleLater()}
    return
   }
   if(m.type==='fatal')return broken(typeof m.message==='string'?m.message:'Compiler worker failed.')
   const a=active
   if(!a||!a.awaitingCompile||m.id!==a.id)return broken('Unexpected compiler response.')
   if(m.type==='stage'&&(m.stage==='initializing'||m.stage==='compiling')){
    if(m.stage==='compiling'){ready=true;clearTimeout(warmDeadline);warmDeadline=undefined}
    send(a,{type:'phase',phase:'compiling',stage:m.stage})
    return
   }
   if(m.type==='compiled'&&m.module instanceof WebAssembly.Module&&typeof m.diagnostics==='string'&&m.diagnostics.length<=MAX_OUTPUT){
    ready=true;clearTimeout(warmDeadline);warmDeadline=undefined
    cache={workspace:a.workspace,source:a.job.source,module:m.module,diagnostics:m.diagnostics}
    execute(a,cache)
    return
   }
   if(m.type==='error'&&typeof m.message==='string'&&(m.diagnostics===undefined||typeof m.diagnostics==='string'&&m.diagnostics.length<=MAX_OUTPUT)){
    a.awaitingCompile=false
    if(m.message!=='Compilation failed')dropCompiler()
    send(a,{type:'error',message:m.message,diagnostics:m.diagnostics})
    return
   }
   broken('Invalid compiler worker response.')
  }
  return w
 }
 function prewarm(){
  if(active||compiler)return
  clearIdle()
  try{
   const w=ensureCompiler()
   warmDeadline=setTimeout(()=>{if(compiler===w&&!active){dropCompiler();idleLater()}},COMPILE_TIMEOUT)
   w.postMessage({type:'warm'} satisfies CompileRequest)
  }catch{dropCompiler();idleLater()}
 }
 function runWorker(workspace:string):RunWorker{
  let own:Active|null=null,terminated=false
  const proxy:RunWorker={
   onmessage:null,onerror:null,onmessageerror:null,
   postMessage(job){
    if(terminated||own||active)throw Error('A program is already running.')
    const invalid=jobValidationError(job);if(invalid)throw Error(invalid)
    clearIdle()
    const a:Active={id:++sequence,workspace,job,proxy,execution:null,awaitingCompile:true};own=a;active=a
    try{
     if(cache?.workspace===workspace&&cache.source===job.source){
      send(a,{type:'phase',phase:'compiling',stage:'cached'})
      if(active===a)execute(a,cache)
      return
     }
     cache=null
     const w=ensureCompiler()
     send(a,{type:'phase',phase:'compiling',stage:ready?'compiling':'initializing'})
     if(active===a)w.postMessage({type:'compile',id:a.id,source:job.source} satisfies CompileRequest)
    }catch(error){dropCompiler();fail(a,errorText(error))}
   },
   terminate(){
    if(terminated)return
    terminated=true
    if(active!==own||!own)return
    const a=own;active=null;own=null
    const w=a.execution;a.execution=null;w?.terminate()
    if(a.awaitingCompile)dropCompiler()
    idleLater()
   }
  }
  return proxy
 }
 function dispose(){
  const a=active;active=null
  a?.execution?.terminate()
  cache=null;clearIdle();dropCompiler()
 }
 return {prewarm,runWorker,dispose}
}
