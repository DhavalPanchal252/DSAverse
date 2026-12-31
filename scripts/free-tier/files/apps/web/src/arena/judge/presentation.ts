import {active,enrollmentReason,sourceError,statusLabels} from './model.ts'
import type {Status} from './model.ts'
import type {JudgeState} from './store'
export function judgeIndicator(state:JudgeState,user:string|null,sessionReady:boolean,problem:string,browserOnly=false){
 if(browserOnly)return {label:'Browser practice',tone:'neutral',reason:'Private-test judging is disabled in this pilot. Run code and Run samples locally.'}
 if(!sessionReady)return {label:'Session unavailable',tone:'neutral',reason:'Refresh your session before submitting. Your local practice still works.'}
 if(!user)return {label:'Sign in to submit',tone:'neutral',reason:'Sign in to your account to use server judging and see your submission history.'}
 if(state.availabilityState==='loading')return {label:'Checking judge',tone:'busy',reason:'Checking server judging and release availability.'}
 if(state.availabilityState==='error')return {label:'Judge unavailable',tone:'neutral',reason:'The server could not be reached. Local practice is unaffected.'}
 const a=state.availability
 if(!a||!a.enabled)return {label:'Judge disabled',tone:'neutral',reason:'Server judging is disabled. Run code and Run samples still work.'}
 if(!a.ready)return {label:'Runner offline',tone:'neutral',reason:'Waiting for a matching judge runner. Run samples locally in the meantime.'}
 if(!a.problems.some(p=>p.problemId===problem))return {label:'Not enrolled',tone:'neutral',reason:'This problem is not part of the current judge release. Public samples remain available.'}
 return {label:'Judge ready',tone:'success',reason:null}
}
export function submitBlock(state:JudgeState,user:string|null,sessionReady:boolean,problem:string,source:string,busy:boolean,browserOnly=false){
 if(browserOnly)return judgeIndicator(state,user,sessionReady,problem,true).reason
 if(!sessionReady||!user)return judgeIndicator(state,user,sessionReady,problem).reason
 if(busy)return 'Wait for the current local run to finish.'
 if(state.operation)return 'A submission action is in progress.'
 if(state.storageError)return state.storageError
 if(state.pending.length)return 'Resolve the saved submission request first.'
 return enrollmentReason(state.availability,problem,state.availabilityState==='ready')||sourceError(source,state.availability?.limits.sourceBytes)
}

export const verdictTone=(status:Status)=>status==='accepted'?'success':active(status)?'busy':status==='cancelled'||status==='judge-error'?'neutral':'error'

/** Do not let a cached Accepted badge imply that the judge is currently online. */
export function submissionConsole(state:JudgeState,user:string|null,sessionReady:boolean,problem:string,browserOnly=false){
 const indicator=judgeIndicator(state,user,sessionReady,problem,browserOnly)
 if(browserOnly)return indicator
 if(!user||!sessionReady)return indicator
 if(state.operation==='submit'||state.operation==='retry')return {label:'Sending submission…',tone:'busy'}
 if(state.operation==='cancel')return {label:'Cancelling…',tone:'busy'}
 if(state.operation==='more')return {label:'Loading older attempts…',tone:'busy'}
 if(state.pending.length)return {label:'Recovery pending',tone:'neutral'}
 if(indicator.tone!=='success')return indicator
 const selected=state.rows.find(r=>r.id===state.selectedId)
 if(state.historyState==='error')return {label:selected?'Last known: '+statusLabels[selected.status]:'History unavailable',tone:'neutral'}
 if(selected)return {label:statusLabels[selected.status],tone:verdictTone(selected.status)}
 return indicator
}
