import {active} from './model.ts'
import type {JudgeState} from './store.ts'
// Poll only while visible (in useJudge). Jitter avoids synchronized classroom bursts.
export function judgePollMs(state:Pick<JudgeState,'pending'|'rows'|'availabilityState'|'historyState'|'availability'>,random=Math.random){
 const fast=state.pending.length>0||state.rows.some(r=>active(r.status))
 const base=state.availabilityState==='error'||state.historyState==='error'?30000:fast?8000:state.availability?.ready?45000:30000
 return Math.floor(base*(1+0.5*random()))
}
