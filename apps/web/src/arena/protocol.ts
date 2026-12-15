export const MAX_SOURCE=64*1024, MAX_INPUT=16*1024, MAX_OUTPUT=32*1024
export const COMPILE_TIMEOUT=180_000, RUN_TIMEOUT=5_000
export type Job={source:string;inputs:string[]}
export type Execution={stdout:string;stderr:string;exitCode:number|null;error?:string;ms:number}
export type WorkerMessage=
 | {type:'phase';phase:'compiling'|'running';index?:number;diagnostics?:string}
 | {type:'result';index:number;result:Execution}
 | {type:'done';diagnostics:string}
 | {type:'error';message:string;diagnostics?:string}
