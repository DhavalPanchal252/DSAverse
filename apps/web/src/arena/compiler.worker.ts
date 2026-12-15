import { WASI, File, OpenFile, ConsoleStdout } from '@bjorn3/browser_wasi_shim'
import { MAX_OUTPUT, MAX_INPUT, MAX_SOURCE } from './protocol'
import type { Job, WorkerMessage, Execution } from './protocol'

type Compiler = {compile(job:{source:string;fileName:string;flags:string[]}):Promise<{module:WebAssembly.Module|null;compileOutput:string}>}
const send=(message:WorkerMessage)=>self.postMessage(message)
const errorText=(e:unknown)=>e instanceof Error?e.message:String(e)
async function execute(module:WebAssembly.Module,input:string):Promise<Execution>{
 const start=performance.now();let stdout='',stderr='',bytes=0
 const outDecoder=new TextDecoder(),errDecoder=new TextDecoder()
 function capture(data:Uint8Array,err:boolean){bytes+=data.byteLength;if(bytes>MAX_OUTPUT)throw new Error('Output limit exceeded (32 KiB)');if(err)stderr+=errDecoder.decode(data,{stream:true});else stdout+=outDecoder.decode(data,{stream:true})}
 let exitCode:number|null=null,error:string|undefined
 try {
  const wasi=new WASI([],[],[new OpenFile(new File(new TextEncoder().encode(input))),new ConsoleStdout(data=>capture(data,false)),new ConsoleStdout(data=>capture(data,true))])
  const instance=await WebAssembly.instantiate(module,{wasi_snapshot_preview1:wasi.wasiImport})
  // Only expose standard streams, no host directory, network or environment.
  const {memory,_start}=instance.exports
  if(!(memory instanceof WebAssembly.Memory)||typeof _start!=='function')throw Error('Expected a WASI command module')
  exitCode=wasi.start({exports:{memory,_start:()=>_start()}})
 }catch(e){error=errorText(e)}
 return {stdout:stdout+outDecoder.decode(),stderr:stderr+errDecoder.decode(),exitCode,error,ms:Math.round(performance.now()-start)}
}
self.onmessage=async (event:MessageEvent<Job>)=>{
 try{
  const {source,inputs}=event.data;const encoder=new TextEncoder()
  if(!source.trim()||encoder.encode(source).length>MAX_SOURCE||inputs.length<1||inputs.length>10||inputs.some(s=>encoder.encode(s).length>MAX_INPUT))throw Error('Source or input exceeds the arena limits')
  send({type:'phase',phase:'compiling'})
  // Keep the original Emscripten JS and WASM files together outside Vite bundling.
  const url=new URL('/compiler/browsercc/index.js',self.location.origin).href
  const compiler:Compiler=await import(/* @vite-ignore */ url)
  const {module,compileOutput}=await compiler.compile({source,fileName:'main.cpp',flags:['-std=c++20','-O0','-fno-exceptions','-Wl,--max-memory=67108864']})
  const diagnostics=compileOutput.slice(0,MAX_OUTPUT)
  if(!module){send({type:'error',message:'Compilation failed',diagnostics});return}
  for(let index=0;index<inputs.length;index++){
   send({type:'phase',phase:'running',index,diagnostics})
   const result=await execute(module,inputs[index]);send({type:'result',index,result})
  }
  send({type:'done',diagnostics})
 }catch(e){send({type:'error',message:errorText(e)})}
}
