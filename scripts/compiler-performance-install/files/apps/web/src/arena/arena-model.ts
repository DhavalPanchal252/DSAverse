import { MAX_INPUT, MAX_SOURCE, MAX_OUTPUT, jobValidationError } from './protocol.ts'
import type { Execution, Job } from './protocol.ts'
import { matchesProblemOutput } from './output.ts'
import type { Problem } from './problems.ts'

export const MAX_CASES = 10,
  MAX_HISTORY = 10,
  MAX_HISTORY_CHARS = 700_000
export type TestCase = {
  id: string
  name: string
  input: string
  expected: string | null
  disabledExpected?: string
}
export type CaseState = { cases: TestCase[]; active: string }
export type RunKind = 'custom' | 'custom-all' | 'samples'
export type RunStatus =
  'compiling' | 'running' | 'finished' | 'compile-error' | 'failed' | 'timed-out' | 'cancelled'
export type Verdict = 'passed' | 'wrong' | 'runtime-error' | 'completed'
export type CaseResult = { execution: Execution; verdict: Verdict; preview?: boolean }
export type RunRecord = {
  id: string
  time: number
  kind: RunKind
  source: string
  cases: TestCase[]
  results: (CaseResult | null)[]
  status: RunStatus
  compileStage?: 'initializing' | 'compiling' | 'cached'
  active: number
  diagnostics: string
  message: string
}
export type ArenaLayout = { left: number; editor: number; focus: boolean }
export type EditorSettings = { fontSize: number; wrap: boolean }
export const initialLayout: ArenaLayout = { left: 34, editor: 54, focus: false }
export const initialSettings: EditorSettings = { fontSize: 14, wrap: false }
const isRecord = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v)
const isString = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max
const isInteger = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max
export const isLayout = (v: unknown): v is ArenaLayout =>
  isRecord(v) && isInteger(v.left, 28, 58) && isInteger(v.editor, 35, 70) && typeof v.focus === 'boolean'
export const isEditorSettings = (v: unknown): v is EditorSettings =>
  isRecord(v) && isInteger(v.fontSize, 12, 20) && typeof v.wrap === 'boolean'
export const idFor = (prefix: string) =>
  prefix +
  '-' +
  (globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + '-' + Math.random().toString(36).slice(2))
export function initialCases(problem?: Problem, sourcePath?: string): CaseState {
  const first = problem?.samples[0]
  return {
    cases: [
      {
        id: 'case-1',
        name: 'Case 1',
        input: first?.input ?? (sourcePath ? '' : '2 3\n'),
        expected: first?.expected ?? null,
      },
    ],
    active: 'case-1',
  }
}
export function isCase(v: unknown): v is TestCase {
  return (
    isRecord(v) &&
    isString(v.id, 100) &&
    !!v.id &&
    isString(v.name, 100) &&
    (v.disabledExpected === undefined || isString(v.disabledExpected, MAX_OUTPUT)) &&
    isString(v.input, MAX_INPUT) &&
    (v.expected === null || isString(v.expected, MAX_OUTPUT))
  )
}
export function isCaseState(v: unknown): v is CaseState {
  return (
    isRecord(v) &&
    Array.isArray(v.cases) &&
    v.cases.length >= 1 &&
    v.cases.length <= MAX_CASES &&
    v.cases.every(isCase) &&
    new Set(v.cases.map((c) => c.id)).size === v.cases.length &&
    v.cases.some((c) => c.id === v.active)
  )
}
export function editCase(state: CaseState, id: string, patch: Partial<Omit<TestCase, 'id'>>): CaseState {
  return { ...state, cases: state.cases.map((c) => (c.id === id ? { ...c, ...patch } : c)) }
}
export function addCase(state: CaseState, id = idFor('case')): CaseState {
  if (state.cases.length >= MAX_CASES || state.cases.some((c) => c.id === id)) return state
  let n = 1
  while (state.cases.some((c) => c.name === `Case ${n}`)) n++
  return { cases: [...state.cases, { id, name: `Case ${n}`, input: '', expected: null }], active: id }
}
export function removeCase(state: CaseState, id: string): CaseState {
  const index = state.cases.findIndex((c) => c.id === id)
  if (state.cases.length === 1 || index < 0) return state
  const cases = state.cases.filter((c) => c.id !== id)
  return { cases, active: state.active === id ? cases[Math.min(index, cases.length - 1)].id : state.active }
}
export const activeCase = (state: CaseState) =>
  state.cases.find((c) => c.id === state.active) ?? state.cases[0]
export function casesForRun(kind: RunKind, state: CaseState, problem?: Problem): TestCase[] {
  const selected =
    kind === 'samples'
      ? (problem?.samples.map((s, i) => ({
          id: `sample-${i + 1}`,
          name: `Sample ${i + 1}`,
          input: s.input,
          expected: s.expected,
        })) ?? [])
      : kind === 'custom-all'
        ? state.cases
        : [activeCase(state)]
  return selected.map(({ id, name, input, expected }) => ({ id, name, input, expected }))
}
export function createJob(source: string, cases: TestCase[]): Job {
  return { source, inputs: cases.map((c) => c.input) }
}
export function newRun(
  id: string,
  time: number,
  kind: RunKind,
  source: string,
  cases: TestCase[],
): RunRecord {
  return {
    id,
    time,
    kind,
    source,
    cases: cases.map((c) => ({ ...c })),
    results: cases.map(() => null),
    status: 'compiling',
    active: -1,
    diagnostics: '',
    message: '',
  }
}
export function verdictFor(r: Execution, expected: string | null, problemId?: string): Verdict {
  if (r.error || r.exitCode !== 0) return 'runtime-error'
  if (expected === null) return 'completed'
  return matchesProblemOutput(r.stdout, expected, problemId) ? 'passed' : 'wrong'
}
export function putResult(
  run: RunRecord,
  index: number,
  execution: Execution,
  problemId?: string,
): RunRecord {
  if (!Number.isInteger(index) || index < 0 || index >= run.cases.length) return run
  const results = [...run.results]
  results[index] = {
    execution: { ...execution },
    verdict: verdictFor(execution, run.cases[index].expected, problemId),
  }
  return { ...run, results }
}
export const terminal = (s: RunStatus) => s !== 'compiling' && s !== 'running'
export const verdictLabel: Record<Verdict, string> = {
  passed: 'Passed',
  wrong: 'Wrong output',
  'runtime-error': 'Runtime error',
  completed: 'Completed',
}
export const kindLabel: Record<RunKind, string> = {
  custom: 'Custom case',
  'custom-all': 'Custom suite',
  samples: 'Public samples',
}
export function runSummary(run: RunRecord) {
  const results = run.results.filter((r): r is CaseResult => r !== null)
  const passed = results.filter((r) => r.verdict === 'passed').length,
    wrong = results.filter((r) => r.verdict === 'wrong').length,
    runtime = results.filter((r) => r.verdict === 'runtime-error').length,
    completed = results.filter((r) => r.verdict === 'completed').length
  const status =
    run.status === 'finished'
      ? runtime
        ? 'Runtime error'
        : wrong
          ? 'Wrong output'
          : results.length !== run.cases.length
            ? 'Incomplete'
            : passed === run.cases.length
              ? 'All cases passed'
              : 'Completed'
      : run.status === 'compile-error'
        ? 'Compilation error'
        : run.status === 'timed-out'
          ? 'Timed out'
          : run.status === 'cancelled'
            ? 'Cancelled'
            : run.status === 'failed'
              ? 'Execution failed'
              : run.status === 'running'
                ? `Running case ${run.active + 1}/${run.cases.length}`
                : run.compileStage==='initializing'
                  ? 'Initializing compiler…'
                  : run.compileStage==='cached'
                    ? 'Using compiled program…'
                    : 'Compiling…'
  return {
    passed,
    wrong,
    runtime,
    completed,
    finished: results.length,
    total: run.cases.length,
    status,
    success: run.status === 'finished' && results.length === run.cases.length && !runtime && !wrong,
  }
}
export function caseStatus(run: RunRecord, index: number): string {
  const result = run.results[index]
  if (result) return verdictLabel[result.verdict]
  if (run.active === index && run.status === 'running') return 'Running'
  if (run.active === index && run.status === 'timed-out') return 'Timed out'
  if (run.active === index && run.status === 'cancelled') return 'Cancelled'
  return terminal(run.status) ? 'Not run' : 'Pending'
}
export const storageKey = (id: string, part: string) => `dsaverse-arena-v2:${id}:${part}`
export const draftKey = (id: string) => `dsaverse-arena-v1:${id}`
type Reader = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
export function readDraft(
  storage: Reader | undefined,
  id: string,
  fallback: string,
): { code: string; saved: boolean } {
  try {
    if (!storage) return { code: fallback, saved: false }
    const text = storage.getItem(draftKey(id))
    return { code: text ?? fallback, saved: true }
  } catch {
    return { code: fallback, saved: false }
  }
}
export function writeDraft(storage: Reader | undefined, id: string, code: string): boolean {
  try {
    if (!storage || code.length > MAX_SOURCE * 2) return false
    storage.setItem(draftKey(id), code)
    return true
  } catch {
    return false
  }
}
export function readCases(
  storage: Reader | undefined,
  id: string,
  fallback: CaseState,
): { value: CaseState; saved: boolean } {
  try {
    if (!storage) return { value: fallback, saved: false }
    const raw = storage.getItem(storageKey(id, 'cases'))
    if (raw === null) return { value: fallback, saved: true }
    const value: unknown = JSON.parse(raw)
    return isCaseState(value) ? { value, saved: true } : { value: fallback, saved: false }
  } catch {
    return { value: fallback, saved: false }
  }
}
export function writeCases(storage: Reader | undefined, id: string, value: CaseState): boolean {
  try {
    if (!storage || !isCaseState(value)) return false
    storage.setItem(storageKey(id, 'cases'), JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
const statuses: RunStatus[] = [
  'compiling',
  'running',
  'finished',
  'compile-error',
  'failed',
  'timed-out',
  'cancelled',
]
const modes: RunKind[] = ['custom', 'custom-all', 'samples']
export function isExecution(v: unknown): v is Execution {
  return (
    isRecord(v) &&
    isString(v.stdout, MAX_OUTPUT) &&
    isString(v.stderr, MAX_OUTPUT) &&
    (v.exitCode === null || isInteger(v.exitCode, -2147483648, 4294967295)) &&
    (v.error === undefined || isString(v.error, MAX_OUTPUT)) &&
    typeof v.ms === 'number' &&
    Number.isFinite(v.ms) &&
    v.ms >= 0
  )
}
export function isHistoryRecord(v: unknown): v is RunRecord {
  if (
    !isRecord(v) ||
    !isString(v.id, 100) ||
    !v.id ||
    !isInteger(v.time, 0, 8_640_000_000_000_000) ||
    !modes.includes(v.kind as RunKind) ||
    !isString(v.source, MAX_SOURCE) ||
    !Array.isArray(v.cases) ||
    v.cases.length < 1 ||
    v.cases.length > MAX_CASES ||
    !v.cases.every(isCase) ||
    !Array.isArray(v.results) ||
    v.results.length !== v.cases.length ||
    !statuses.includes(v.status as RunStatus) ||
    !terminal(v.status as RunStatus) ||
    !isInteger(v.active, -1, v.cases.length - 1) ||
    !isString(v.diagnostics, MAX_OUTPUT) ||
    !isString(v.message, MAX_OUTPUT)
  )
    return false
  if (new Set(v.cases.map((c) => c.id)).size !== v.cases.length) return false
  return v.results.every(
    (r) =>
      r === null ||
      (isRecord(r) &&
        isExecution(r.execution) &&
        typeof r.verdict === 'string' &&
        Object.hasOwn(verdictLabel, r.verdict) &&
        (r.preview === undefined || typeof r.preview === 'boolean')),
  )
}
const clip = (s: string, max: number) => (s.length > max ? s.slice(0, max) : s)
/** Retain full code, input, expected output, and the original verdict; cap stored stdout/stderr previews. */
export function historySnapshot(run: RunRecord): RunRecord {
  return {
    ...run,
    diagnostics: clip(run.diagnostics, 8192),
    message: clip(run.message, 8192),
    results: run.results.map((r) => {
      if (!r) return null
      const { execution: e } = r
      return {
        ...r,
        preview:
          !!r.preview || e.stdout.length > 8192 || e.stderr.length > 4096 || (e.error?.length ?? 0) > 4096,
        execution: {
          ...e,
          stdout: clip(e.stdout, 8192),
          stderr: clip(e.stderr, 4096),
          error: e.error === undefined ? undefined : clip(e.error, 4096),
        },
      }
    }),
  }
}
export function boundedHistory(items: RunRecord[]): RunRecord[] {
  const result: RunRecord[] = []
  for (const item of items) {
    if (result.length >= MAX_HISTORY || result.some((r) => r.id === item.id) || !isHistoryRecord(item))
      continue
    if (JSON.stringify([...result, item]).length > MAX_HISTORY_CHARS) break
    result.push(item)
  }
  return result
}
export function readHistory(
  storage: Reader | undefined,
  id: string,
): { value: RunRecord[]; saved: boolean } {
  try {
    if (!storage) return { value: [], saved: false }
    const raw = storage.getItem(storageKey(id, 'history'))
    if (raw === null) return { value: [], saved: true }
    if (raw.length > MAX_HISTORY_CHARS) return { value: [], saved: false }
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed)
      ? { value: boundedHistory(parsed.filter(isHistoryRecord)), saved: parsed.every(isHistoryRecord) }
      : { value: [], saved: false }
  } catch {
    return { value: [], saved: false }
  }
}
export function recordHistory(
  storage: Reader | undefined,
  id: string,
  run: RunRecord,
  current: RunRecord[],
): { value: RunRecord[]; saved: boolean } {
  const snapshot = historySnapshot(run),
    stored = readHistory(storage, id)
  // Merge with other tabs; never replace a newer record merely because this view was mounted earlier.
  const value = boundedHistory([
    snapshot,
    ...[...current, ...stored.value].filter((r) => r.id !== run.id).sort((a, b) => b.time - a.time),
  ])
  try {
    if (!storage || value[0]?.id !== snapshot.id) return { value, saved: false }
    storage.setItem(storageKey(id, 'history'), JSON.stringify(value))
    return { value, saved: true }
  } catch {
    return { value, saved: false }
  }
}
export function clearHistory(storage: Reader | undefined, id: string): boolean {
  try {
    if (!storage) return false
    storage.removeItem(storageKey(id, 'history'))
    return true
  } catch {
    return false
  }
}
export function validateRun(source: string, cases: TestCase[]): string | null {
  return jobValidationError(createJob(source, cases))
}

export function casesChanged(run: RunRecord, state: CaseState, problem?: Problem) {
  const current = casesForRun(run.kind, state, problem)
  return (
    current.length !== run.cases.length ||
    current.some((c, i) => {
      const prior = run.cases[i]
      return c.id !== prior.id || c.input !== prior.input || c.expected !== prior.expected
    })
  )
}
