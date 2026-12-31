export const MAX_SOURCE=64*1024, MAX_INPUT=16*1024, MAX_OUTPUT=32*1024
export const COMPILE_TIMEOUT=180_000, RUN_TIMEOUT=5_000
export type Job={source:string;inputs:string[]}
export type Execution={stdout:string;stderr:string;exitCode:number|null;error?:string;ms:number}
export type WorkerMessage=
 | {type:'phase';phase:'compiling'|'running';index?:number;diagnostics?:string;stage?:'initializing'|'compiling'|'cached'}
 | {type:'result';index:number;result:Execution}
 | {type:'done';diagnostics:string}
 | {type:'error';message:string;diagnostics?:string}

// Validate before allocating a worker and again inside the worker. Limits are UTF-8 bytes.
export function jobValidationError(job:unknown):string|null{
 if(!job||typeof job!=='object')return 'Invalid execution request.'
 const {source,inputs}=job as Partial<Job>
 if(typeof source!=='string'||!source.trim())return 'Enter a nonempty C++ program.'
 const encoder=new TextEncoder()
 if(encoder.encode(source).length>MAX_SOURCE)return 'Source exceeds the 64 KiB limit.'
 if(!Array.isArray(inputs)||inputs.length<1||inputs.length>10)return 'Choose between 1 and 10 input cases.'
 for(const input of inputs){
  if(typeof input!=='string')return 'Each input case must be text.'
  if(encoder.encode(input).length>MAX_INPUT)return 'An input case exceeds the 16 KiB limit.'
 }
 return null
}
