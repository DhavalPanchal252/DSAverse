import { createRunner } from './arena-runner'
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
export const runner = createRunner(
  () => new Worker(new URL('./compiler.worker.ts', import.meta.url), { type: 'module' }),
  ({ workspace, run }) => {
    last = { workspace, run }
    const stored = recordHistory(local(), workspace, run, unsavedHistory.get(workspace) ?? [])
    if (stored.saved) unsavedHistory.delete(workspace)
    else {
      unsavedHistory.set(workspace, stored.value[0]?.id === run.id ? stored.value : [run])
      if (unsavedHistory.size > 8) unsavedHistory.delete(unsavedHistory.keys().next().value!)
    }
    navigationMemory().write(`arena:${workspace}:viewed`, run.id)
  },
)
const leave = () => runner.stop('Run interrupted by a page reload or tab close.')
window.addEventListener('pagehide', leave)
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    window.removeEventListener('pagehide', leave)
    runner.stop('Run interrupted by a development update.')
  })
