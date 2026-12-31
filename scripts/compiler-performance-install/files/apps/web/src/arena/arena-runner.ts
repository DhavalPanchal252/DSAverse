import { COMPILE_TIMEOUT, RUN_TIMEOUT, jobValidationError } from './protocol.ts'
import type { RunWorker } from './compiler-pool.ts'
import type { WorkerMessage } from './protocol.ts'
import { createJob, putResult, terminal, isExecution } from './arena-model.ts'
import type { RunRecord, RunStatus } from './arena-model.ts'

type Attempt = { workspace: string; run: RunRecord }
type Listener = (attempt: Attempt) => void
type EndStatus = Exclude<RunStatus, 'compiling' | 'running'>

// The tab owns one compiler. Route lifetimes never own the worker or its deadlines.
export function createRunner(makeWorker: (workspace: string) => RunWorker, save: Listener) {
  let current: Attempt | null = null
  let worker: RunWorker | null = null
  let timer: ReturnType<typeof setTimeout> | undefined
  const listeners = new Set<Listener>()

  function publish(attempt: Attempt) {
    if (terminal(attempt.run.status)) {
      current = null
      save(attempt)
    } else current = attempt
    for (const listener of listeners) listener(attempt)
  }

  function finish(status: EndStatus, message = '', diagnostics?: string) {
    if (!current) return
    clearTimeout(timer)
    const old = worker
    worker = null
    old?.terminate()
    const { workspace, run } = current
    const terminalRun = { ...run, status, message, diagnostics: diagnostics ?? run.diagnostics }
    delete terminalRun.compileStage
    publish({ workspace, run: terminalRun })
  }

  function start(workspace: string, run: RunRecord, problemId?: string) {
    const job = createJob(run.source, run.cases)
    const error = jobValidationError(job)
    if (error) return error
    if (current) return 'A program is already running.'
    publish({ workspace, run })
    try {
      const w = makeWorker(workspace)
      worker = w
      let next = 0
      const fail = (message: string) => {
        if (worker === w) finish('failed', message)
      }
      const deadline = (ms: number, message: string) => {
        clearTimeout(timer)
        timer = setTimeout(() => {
          if (worker === w) finish('timed-out', message)
        }, ms)
      }
      deadline(COMPILE_TIMEOUT, 'Compiler initialization or compilation exceeded 180 seconds.')
      w.onmessage = (event: MessageEvent<WorkerMessage>) => {
        if (worker !== w || !current) return
        const m = event.data,
          active = current.run
        if (
          !m ||
          typeof m !== 'object' ||
          ('diagnostics' in m && m.diagnostics !== undefined && typeof m.diagnostics !== 'string')
        )
          return fail('Invalid compiler response.')
        if (m.type === 'phase' && m.phase === 'compiling') {
          if (active.status !== 'compiling') return fail('Unexpected compiler phase.')
          if (m.stage && ['initializing','compiling','cached'].includes(m.stage) && active.compileStage !== m.stage)
            publish({workspace,run:{...active,compileStage:m.stage}})
          return
        }
        if (m.type === 'phase' && m.phase === 'running') {
          if (m.index !== next || next >= active.cases.length || active.active === next)
            return fail('Invalid compiler case index.')
          deadline(RUN_TIMEOUT, 'Execution exceeded 5 seconds. The worker was terminated.')
          publish({
            workspace,
            run: { ...active, status: 'running', active: next, diagnostics: m.diagnostics ?? '' },
          })
        } else if (m.type === 'result') {
          if (m.index !== next || active.active !== next || !isExecution(m.result))
            return fail('Invalid compiler result.')
          next++
          publish({ workspace, run: putResult(active, m.index, m.result, problemId) })
        } else if (m.type === 'done') {
          if (next !== active.cases.length) return fail('The compiler returned an incomplete suite.')
          finish('finished', '', m.diagnostics)
        } else if (m.type === 'error' && typeof m.message === 'string') {
          finish(m.message === 'Compilation failed' ? 'compile-error' : 'failed', m.message, m.diagnostics)
        } else fail('Unknown compiler response.')
      }
      w.onerror = (e) =>
        fail(e.message || 'Compiler worker failed. Check that compiler assets are prepared.')
      w.onmessageerror = () => fail('Invalid compiler worker response.')
      w.postMessage(job)
    } catch (e) {
      finish('failed', e instanceof Error ? e.message : String(e))
    }
    return null
  }

  return {
    start,
    stop: (message = 'Execution cancelled by you.') => finish('cancelled', message),
    active: () => current,
    subscribe(listener: Listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
