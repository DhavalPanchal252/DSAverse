import {parseAvailability,parseDetail,parseHistory,uuid} from './model.ts'
import type {Payload} from './model.ts'
export class JudgeHttpError extends Error{readonly status:number;constructor(status:number){super('Judge API request failed');this.status=status}}
export function describeFailure(e:unknown):string{
 if(e instanceof JudgeHttpError){
  switch(e.status){case 400:return 'The server rejected this request. Check the source and try again.';case 401:case 409:return 'The session changed or the request conflicts with server state. Refresh your account and check the submission.';case 403:return 'The server refused this request.';case 404:return 'No matching submission receipt was found.';case 422:return 'This problem is not enrolled in the current release.';case 429:return 'Judge queue or submission limit reached. Wait for active work to finish, or contact your instructor if the limit persists.';case 503:return 'The judge service is unavailable.'}
 }
 return 'Could not confirm the server response. Check your connection and try again.'
}
export function createJudgeClient(user:string,problem:string,fetcher:typeof fetch){
 async function request(path:string,signal:AbortSignal,method='GET',payload?:Payload){
  const r=await fetcher('/api/judge/'+path,{method,credentials:'same-origin',cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(12000)]),headers:{'X-DSAverse-User':user,...payload?{'Content-Type':'application/json'}:{}},...payload?{body:JSON.stringify(payload)}:{}})
  if(!r.ok)throw new JudgeHttpError(r.status)
  if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Invalid judge response')
  return r.json() as Promise<unknown>
 }
 const id=(s:string)=>{if(!uuid(s))throw Error('Invalid submission identifier');return s}
 return {
  availability:async(signal:AbortSignal)=>parseAvailability(await request('problems',signal)),
  history:async(signal:AbortSignal,before?:string)=>parseHistory(await request('submissions?'+new URLSearchParams({problemId:problem,...before?{before}:{}}),signal),problem),
  detail:async(signal:AbortSignal,submissionId:string)=>parseDetail(await request('submissions/'+id(submissionId),signal),problem),
  receipt:async(signal:AbortSignal,requestId:string)=>parseDetail(await request('submissions/request/'+id(requestId),signal),problem),
  submit:async(signal:AbortSignal,payload:Payload)=>parseDetail(await request('submissions',signal,'POST',payload),problem),
  cancel:async(signal:AbortSignal,submissionId:string)=>parseDetail(await request('submissions/'+id(submissionId)+'/cancel',signal,'POST'),problem)
 }
}
export type JudgeClient=ReturnType<typeof createJudgeClient>
