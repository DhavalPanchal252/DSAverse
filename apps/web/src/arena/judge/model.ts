// The interface consumes only server-authenticated submission records. Local runs are unrelated.
export const statuses=['queued','running','accepted','wrong-answer','compile-error','runtime-error','time-limit','memory-limit','output-limit','judge-error','cancelled'] as const
export type Status=typeof statuses[number]
export type Verification='pilot'|'private-preview'
export type Submission={id:string;requestId:string;problemId:string;suiteVersion:string;language:'cpp20';status:Status;verification:Verification;createdAt:number;updatedAt:number;passedCases:number|null;totalCases:number;timeMs:number|null;source?:string}
export type Availability={enabled:boolean;ready:boolean;verification:Verification|'unconfigured';problems:{problemId:string;version:string;totalCases:number}[];limits:{sourceBytes:number;activePerUser:number;history:number;perMinute:number;perDay:number}}
export type HistoryPage={submissions:Submission[];next:string|null}
export type Payload={requestId:string;problemId:string;language:'cpp20';source:string}
export type Pending={userId:string;createdAt:number;payload:Payload}
export const MAX_SOURCE=32768
export const uuid=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(v)
export const problemId=(v:unknown):v is string=>typeof v==='string'&&/^[a-z0-9][a-z0-9-]{0,127}$/.test(v)
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x)
const integer=(x:unknown,lo:number,hi:number):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=lo&&x<=hi
const verification=(x:unknown):x is Verification=>x==='pilot'||x==='private-preview'
const version=(x:unknown):x is string=>typeof x==='string'&&/^(pilot-v1|private-v1-[a-f0-9]{24})$/.test(x)
const epoch=(x:unknown):x is number=>integer(x,0,8640000000000000)
export function sourceError(source:string,limit=MAX_SOURCE):string|null{
 return !source.trim()?'Enter a C++ program before submitting.':source.includes('\0')?'Remove null characters before submitting.':new TextEncoder().encode(source).length>Math.min(limit,MAX_SOURCE)?'Submission source exceeds the 32 KiB limit.':null
}
export const active=(s:Status)=>s==='queued'||s==='running'
export const statusLabels:Record<Status,string>={'queued':'Queued','running':'Judging','accepted':'Accepted','wrong-answer':'Wrong answer','compile-error':'Compilation error','runtime-error':'Runtime error','time-limit':'Time limit exceeded','memory-limit':'Memory limit exceeded','output-limit':'Output limit exceeded','judge-error':'Judge error','cancelled':'Cancelled'}
export const statusDetail:Record<Status,string>={
 queued:'Waiting for an available judge runner. You can leave this page safely.',
 running:'The judge is evaluating the submitted code snapshot.',
 accepted:'All tests in this release passed.',
 'wrong-answer':'At least one test did not match the expected output.',
 'compile-error':'The judge could not compile this submission. Use Run code to inspect local compiler diagnostics.',
 'runtime-error':'The submitted program terminated unexpectedly.',
 'time-limit':'The submitted program exceeded the judge time budget.',
 'memory-limit':'The submitted program exceeded the reported memory limit.',
 'output-limit':'The submitted program exceeded the output limit.',
 'judge-error':'The judge could not finish this attempt. This is an infrastructure result, not a failed solution.',
 cancelled:'This submission was cancelled; no late verdict can replace it.',
}
export function parseSubmission(value:unknown,problem:string,detail=false):Submission{
 if(!obj(value)||!uuid(value.id)||!uuid(value.requestId)||value.problemId!==problem||!version(value.suiteVersion)||value.language!=='cpp20'||typeof value.status!=='string'||!(statuses as readonly string[]).includes(value.status)||!verification(value.verification)||!epoch(value.createdAt)||!epoch(value.updatedAt)||value.updatedAt<value.createdAt||!integer(value.totalCases,1,1000)||!(value.passedCases===null||integer(value.passedCases,0,value.totalCases))||!(value.timeMs===null||integer(value.timeMs,0,120000)))throw Error('Invalid submission response')
 if((value.verification==='pilot')!==(value.suiteVersion==='pilot-v1')||value.status==='accepted'&&value.passedCases!==value.totalCases||value.status!=='accepted'&&value.passedCases===value.totalCases||value.verification==='private-preview'&&(value.timeMs!==null||value.status!=='accepted'&&value.passedCases!==null))throw Error('Invalid verdict response')
 if(detail&&(typeof value.source!=='string'||sourceError(value.source)!==null))throw Error('Invalid submitted source')
 // Explicitly pick fields: never render arbitrary server content or hidden metadata.
 return {id:value.id,requestId:value.requestId,problemId:problem,suiteVersion:value.suiteVersion,language:'cpp20',status:value.status as Status,verification:value.verification,createdAt:value.createdAt,updatedAt:value.updatedAt,passedCases:value.passedCases,totalCases:value.totalCases,timeMs:value.timeMs,...detail?{source:value.source as string}:{}}
}
export function parseAvailability(value:unknown):Availability{
 if(!obj(value)||typeof value.enabled!=='boolean'||typeof value.ready!=='boolean'||value.ready&&!value.enabled||!verification(value.verification)&&value.verification!=='unconfigured'||!Array.isArray(value.problems)||value.problems.length>509||!obj(value.limits))throw Error('Invalid judge availability')
 const ids=new Set<string>(),problems:Availability['problems']=[]
 for(const item of value.problems){
  if(!obj(item)||!problemId(item.problemId)||ids.has(item.problemId)||!version(item.version)||!integer(item.totalCases,1,1000))throw Error('Invalid enrollment')
  ids.add(item.problemId);problems.push({problemId:item.problemId,version:item.version,totalCases:item.totalCases})
 }
 const l=value.limits
 if(!integer(l.sourceBytes,1,MAX_SOURCE)||!integer(l.activePerUser,1,100)||!integer(l.history,1,10000)||!integer(l.perMinute,1,10000)||!integer(l.perDay,1,100000))throw Error('Invalid submission limits')
 return {enabled:value.enabled,ready:value.ready,verification:value.verification,problems,limits:{sourceBytes:l.sourceBytes,activePerUser:l.activePerUser,history:l.history,perMinute:l.perMinute,perDay:l.perDay}}
}
export function parseHistory(value:unknown,problem:string):HistoryPage{
 if(!obj(value)||!Array.isArray(value.submissions)||value.submissions.length>20||!(value.next===null||typeof value.next==='string'&&/^\d{1,16}:[a-f0-9-]{36}$/.test(value.next)&&uuid(value.next.split(':')[1])))throw Error('Invalid history page')
 const submissions=value.submissions.map(r=>parseSubmission(r,problem))
 if(new Set(submissions.map(r=>r.id)).size!==submissions.length)throw Error('Duplicate submission')
 return {submissions,next:value.next}
}
export function parseDetail(value:unknown,problem:string):Submission{
 if(!obj(value))throw Error('Invalid submission response')
 return parseSubmission(value.submission,problem,true)
}
export function matchReceipt(row:Submission,p:Pending){return row.requestId===p.payload.requestId&&row.problemId===p.payload.problemId&&row.source===p.payload.source}
export function newer(a:Submission,b:Submission):Submission{
 // A terminal state is immutable, even if a delayed GET returns an active status.
 if(!active(a.status)&&active(b.status))return a
 if(active(a.status)&&!active(b.status))return b
 if(a.updatedAt>b.updatedAt)return a
 if(a.updatedAt===b.updatedAt&&a.status==='running'&&b.status==='queued')return a
 return b
}
export function mergeRows(old:Submission[],incoming:Submission[]):Submission[]{
 const map=new Map(old.map(r=>[r.id,r]))
 for(const row of incoming){const prev=map.get(row.id);const chosen=prev?newer(prev,row):row;const copy={...chosen};delete copy.source;map.set(row.id,copy)}
 return [...map.values()].sort((a,b)=>b.createdAt-a.createdAt||(a.id<b.id?1:a.id>b.id?-1:0)).slice(0,500)
}
export function enrollmentReason(a:Availability|null,problem:string,available:boolean):string|null{
 if(!a||!available)return 'Judge availability could not be confirmed.'
 if(!a.enabled)return 'Server judging is disabled. Run code and Run samples still work.'
 if(!a.ready)return 'The judge runner is offline or preparing its release.'
 if(!a.problems.some(p=>p.problemId===problem))return 'This problem is not enrolled in the current judge release.'
 return null
}
