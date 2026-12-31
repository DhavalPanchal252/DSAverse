import { WASI, File, OpenFile, ConsoleStdout } from '@bjorn3/browser_wasi_shim'
import { MAX_OUTPUT, jobValidationError } from './protocol'
import type { Job, WorkerMessage, Execution } from './protocol'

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
self.onmessage=async (event:MessageEvent<Job & {module:WebAssembly.Module;diagnostics:string}>)=>{
 try{
  const invalid=jobValidationError(event.data)
  if(invalid)throw Error(invalid)
  const {inputs,module,diagnostics}=event.data
  if(!(module instanceof WebAssembly.Module)||typeof diagnostics!=='string'||diagnostics.length>MAX_OUTPUT)throw Error('Invalid compiled program.')
  for(let index=0;index<inputs.length;index++){
   send({type:'phase',phase:'running',index,diagnostics})
   const result=await execute(module,inputs[index]);send({type:'result',index,result})
  }
  send({type:'done',diagnostics})
 }catch(e){send({type:'error',message:errorText(e)})}
}
