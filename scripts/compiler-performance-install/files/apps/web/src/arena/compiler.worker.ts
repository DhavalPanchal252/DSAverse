import { MAX_OUTPUT, jobValidationError } from './protocol'
import type { Job } from './protocol'
import { loadToolchain } from './warm-toolchain'
import type { CompileRequest } from './compiler-pool'

const url=new URL('compiler/browsercc/index.js',new URL(import.meta.env.BASE_URL,self.location.origin)).href
let toolchain: ReturnType<typeof loadToolchain>|undefined,ready=false,busy=false
const ensure=()=>toolchain??=(loadToolchain(url).then(value=>{ready=true;return value}).catch(error=>{toolchain=undefined;ready=false;throw error}))
const errorText=(error:unknown)=>error instanceof Error?error.message:String(error)

self.onmessage=async(event:MessageEvent<CompileRequest>)=>{
 const request=event.data
 if(request?.type==='warm'){
  try{await ensure();self.postMessage({type:'ready'})}catch{self.postMessage({type:'warm-error'})}
  return
 }
 if(!request||request.type!=='compile'||!Number.isSafeInteger(request.id)||busy){self.postMessage({type:'fatal',message:'Invalid compiler request.'});return}
 const job:Job={source:request.source,inputs:['']}
 const invalid=jobValidationError(job)
 if(invalid){self.postMessage({type:'error',id:request.id,message:invalid});return}
 busy=true
 try{
  if(!ready)self.postMessage({type:'stage',id:request.id,stage:'initializing'})
  const compiler=await ensure()
  self.postMessage({type:'stage',id:request.id,stage:'compiling'})
  const result=await compiler.compile(job.source)
  const diagnostics=result.compileOutput.slice(0,MAX_OUTPUT)
  if(!result.module){self.postMessage({type:'error',id:request.id,message:'Compilation failed',diagnostics});return}
  self.postMessage({type:'compiled',id:request.id,module:result.module,diagnostics})
 }catch(error){self.postMessage({type:'error',id:request.id,message:errorText(error)})}
 finally{busy=false}
}
