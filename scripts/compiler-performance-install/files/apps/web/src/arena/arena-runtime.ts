import { learningStore } from '../learning/storage'
import type { LearningScope } from '../learning/storage'
import { attemptOutcome, localDay } from '../learning/model'
import { createRunner } from './arena-runner'
import { createCompilerPool } from './compiler-pool'
import { clearHistory, readHistory, recordHistory } from './arena-model'
import type { RunRecord } from './arena-model'
import { navigationMemory } from '../navigation/session'

export function local() {
  try {
    return window.localStorage
  } catch {
    return undefined
  }
}

// Keep an in-memory fallback when the browser blocks local writes. Never label this as durable.
const unsavedHistory = new Map<string, RunRecord[]>()
export function historyFor(id: string) {
  const records = unsavedHistory.get(id)
  return records ? { value: records, saved: false } : readHistory(local(), id)
}
export function eraseHistory(id: string) {
  const saved = clearHistory(local(), id)
  unsavedHistory.delete(id)
  if (last?.workspace === id) last = null
  return saved
}
let last: { workspace: string; run: RunRecord } | null = null
export function latestFullRun(id: string, record: RunRecord) {
  return last?.workspace === id && last.run.id === record.id ? last.run : record
}
// Capture the account at launch. A background run remains attributed to that
// account even if the learner signs out or switches accounts before it finishes.
const activityScopes = new Map<string,{scope:LearningScope;problem:string|null}>()
const compilerPool=createCompilerPool(
  () => new Worker(new URL('./compiler.worker.ts', import.meta.url), { type: 'module' }),
  () => new Worker(new URL('./execution.worker.ts', import.meta.url), { type: 'module' }),
)
export function prewarmCompiler(){
  // Avoid speculative downloads on data-saving, slow or low-memory devices.
  const n=navigator as Navigator & {deviceMemory?:number;connection?:{saveData?:boolean;effectiveType?:string}}
  if(document.visibilityState!=='visible'||n.connection?.saveData||['slow-2g','2g','3g'].includes(n.connection?.effectiveType??'')||(n.deviceMemory!==undefined&&n.deviceMemory<4))return
  compilerPool.prewarm()
}
export const runner = createRunner(
  workspace => compilerPool.runWorker(workspace),
  ({ workspace, run }) => {
    last = { workspace, run }
    const stored = recordHistory(local(), workspace, run, unsavedHistory.get(workspace) ?? [])
    if (stored.saved) unsavedHistory.delete(workspace)
    else {
      unsavedHistory.set(workspace, stored.value[0]?.id === run.id ? stored.value : [run])
      if (unsavedHistory.size > 8) unsavedHistory.delete(unsavedHistory.keys().next().value!)
    }
    navigationMemory().write(`arena:${workspace}:viewed`, run.id)
    const attribution=activityScopes.get(run.id)
    activityScopes.delete(run.id)
    if(attribution){
      const now=new Date()
      learningStore(attribution.scope).add({kind:'run',id:run.id,problem:attribution.problem,outcome:attemptOutcome(run),day:localDay(now),at:now.getTime()})
    }
  },
)
export function startTrackedRun(workspace:string,run:RunRecord,problem:string|undefined,scope:LearningScope|null){
  if(scope!==null)activityScopes.set(run.id,{scope,problem:problem??null})
  const error=runner.start(workspace,run,problem)
  if(error)activityScopes.delete(run.id)
  return error
}
const leave = () => {runner.stop('Run interrupted by a page reload or tab close.');compilerPool.dispose()}
window.addEventListener('pagehide', leave)
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    window.removeEventListener('pagehide', leave)
    runner.stop('Run interrupted by a development update.');compilerPool.dispose()
  })
