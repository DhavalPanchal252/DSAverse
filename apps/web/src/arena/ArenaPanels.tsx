import { ResumeLink } from '../navigation/ResumeLink'
import { RememberedDetails } from '../navigation/RememberedDetails'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { problems, editorials } from './problems'
import type { Problem } from './problems'
import { modules } from '../curriculum'
import { MAX_INPUT, MAX_OUTPUT } from './protocol'
import { MAX_CASES, MAX_HISTORY, activeCase, caseStatus, kindLabel, runSummary } from './arena-model'
import type { CaseState, TestCase, RunRecord } from './arena-model'

export type ArenaIconName =
  | 'search'
  | 'chevron'
  | 'play'
  | 'check'
  | 'stop'
  | 'settings'
  | 'reset'
  | 'copy'
  | 'plus'
  | 'trash'
  | 'focus'
  | 'close'
  | 'history'
  | 'code'
  | 'arrow'
  | 'file'
  | 'list'
export function ArenaIcon({ name }: { name: ArenaIconName }) {
  const paths: Record<ArenaIconName, string> = {
    search: 'M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15M16 16l5 5',
    chevron: 'm8 10 4 4 4-4',
    play: 'M8 5l12 7-12 7z',
    check: 'm5 12 4 4 10-10',
    stop: 'M7 7h10v10H7z',
    settings: 'M4 7h16 M4 17h16 M8 4v6 M16 14v6',
    reset: 'M3 11a9 9 0 1 1 2.5 6.3M3 4v7h7',
    copy: 'M8 8h12v12H8zM16 8V4H4v12h4',
    plus: 'M12 5v14M5 12h14',
    trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5',
    focus: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
    close: 'm6 6 12 12M18 6 6 18',
    history: 'M3 12a9 9 0 1 1 2.5 6M3 5v7h7M12 7v5l4 2',
    code: 'm8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18',
    arrow: 'M5 12h14m-6-6 6 6-6 6',
    file: 'M6 3h8l4 4v14H6z M14 3v5h4',
    list: 'M5 5h14M5 12h14M5 19h14',
  }
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
export function ArenaProblemPicker({
  current,
  onPick,
  onClose,
}: {
  current: string
  onPick: (id: string) => void
  onClose: () => void
}) {
  const [query, setQuery] = useState(''),
    [topic, setTopic] = useState('all')
  const dialog = useRef<HTMLDialogElement>(null),
    search = useRef<HTMLInputElement>(null)
  const term = query.trim().toLowerCase(),
    tokens = term.split(/\s+/).filter(Boolean)
  const items = problems.filter(
    (p) =>
      (topic === 'all' || editorials[p.id]?.module === topic) &&
      tokens.every((t) =>
        `${p.title} ${p.level} ${modules.find((m) => m.slug === editorials[p.id]?.module)?.title ?? ''}`
          .toLowerCase()
          .includes(t),
      ),
  )
  useEffect(() => {
    const el = dialog.current
    if (!el) return
    el.showModal()
    search.current?.focus()
    return () => {
      if (el.open) el.close()
    }
  }, [])
  return (
    <dialog
      ref={dialog}
      className="arena-problem-dialog"
      aria-labelledby="arena-picker-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <header className="arena-dialog-head">
        <div>
          <h2 id="arena-picker-title">Choose a workspace</h2>
          <p>{problems.length} practice lessons</p>
        </div>
        <button
          type="button"
          className="arena-icon-btn"
          aria-label="Close problem picker"
          onClick={onClose}
        >
          <ArenaIcon name="close" />
        </button>
      </header>
      <div className="arena-dialog-filters">
        <div className="arena-search-input">
          <ArenaIcon name="search" />
          <input
            ref={search}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Find practice problem"
            placeholder="Search problems…"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && items.length) {
                e.preventDefault()
                onPick(items[0].id)
              }
            }}
          />
        </div>
        <select value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Filter problem module">
          <option value="all">All modules</option>
          {modules.map((m) => (
            <option value={m.slug} key={m.slug}>
              {m.title}
            </option>
          ))}
        </select>
      </div>
      <div className="arena-dialog-list">
        {!query && topic === 'all' && (
          <button
            className={current === 'playground' ? 'is-current' : ''}
            onClick={() => onPick('playground')}
          >
            <span>
              <strong>Free C++ playground</strong>
              <small>Experiment with your own program</small>
            </span>
            <ArenaIcon name={current === 'playground' ? 'check' : 'arrow'} />
          </button>
        )}
        <div className="arena-dialog-count">{items.length} matching lessons</div>
        {items.map((p) => (
          <button
            key={p.id}
            className={p.id === current ? 'is-current' : ''}
            onClick={() => onPick(p.id)}
            aria-current={p.id === current ? 'true' : undefined}
          >
            <span>
              <strong>{p.title}</strong>
              <small>
                {modules.find((m) => m.slug === editorials[p.id]?.module)?.title ?? 'Practice'} · {p.level}
              </small>
            </span>
            <ArenaIcon name={p.id === current ? 'check' : 'arrow'} />
          </button>
        ))}
        {!items.length && <p className="arena-empty">No matching lessons.</p>}
      </div>
    </dialog>
  )
}
export function CasePanel({
  state,
  busy,
  problem,
  onSelect,
  onEdit,
  onAdd,
  onRemove,
  onSample,
  onRunAll,
  saved,
}: {
  state: CaseState
  busy: boolean
  problem?: Problem
  onSelect: (id: string) => void
  onEdit: (id: string, patch: Partial<Omit<TestCase, 'id'>>) => void
  onAdd: () => void
  onRemove: (id: string) => void
  onSample: (index: number) => void
  onRunAll: () => void
  saved: boolean
}) {
  const c = activeCase(state)
  const strip = useActiveStrip(c.id)
  return (
    <div className="arena-cases">
      <div className="arena-case-strip">
        <div ref={strip} className="arena-case-list" aria-label="Custom cases">
          {state.cases.map((item) => (
            <button
              type="button"
              key={item.id}
              className={item.id === state.active ? 'is-current' : ''}
              aria-pressed={item.id === state.active}
              onClick={() => onSelect(item.id)}
            >
              <span>{item.name.trim() || 'Custom case'}</span>
              {item.expected !== null && <ArenaIcon name="check" />}
            </button>
          ))}
        </div>
        <button
          className="arena-icon-btn"
          title="Add test case"
          aria-label="Add test case"
          disabled={busy || state.cases.length >= MAX_CASES}
          onClick={onAdd}
        >
          <ArenaIcon name="plus" />
        </button>
      </div>
      <div className="arena-case-tools">
        <div className="arena-case-meta">
          <span className="arena-case-count">
            {state.cases.length}/{MAX_CASES}
          </span>
          <div className="arena-case-name">
            <label htmlFor="arena-case-name">Name</label>
            <input
              id="arena-case-name"
              maxLength={100}
              value={c.name}
              disabled={busy}
              onChange={(e) => onEdit(c.id, { name: e.target.value })}
              onBlur={() => {
                if (!c.name.trim()) onEdit(c.id, { name: 'Custom case' })
              }}
            />
          </div>
        </div>
        <div>
          {problem && (
            <select
              aria-label="Load public sample into selected case"
              value=""
              disabled={busy}
              onChange={(e) => {
                if (e.target.value !== '') onSample(Number(e.target.value))
              }}
            >
              <option value="" disabled>
                Load sample
              </option>
              {problem.samples.map((_, i) => (
                <option key={i} value={i}>
                  Sample {i + 1}
                </option>
              ))}
            </select>
          )}
          <button type="button" className="btn secondary" disabled={busy} onClick={onRunAll}>
            Run all custom
          </button>
          <button
            type="button"
            className="arena-icon-btn"
            disabled={busy || state.cases.length <= 1}
            aria-label="Delete selected test case"
            title="Delete selected case"
            onClick={() => onRemove(c.id)}
          >
            <ArenaIcon name="trash" />
          </button>
        </div>
      </div>
      <div className="arena-case-fields">
        <div>
          <label htmlFor="arena-input">Standard input (stdin)</label>
          <textarea
            id="arena-input"
            rows={4}
            maxLength={MAX_INPUT}
            spellCheck={false}
            value={c.input}
            disabled={busy}
            onChange={(e) => onEdit(c.id, { input: e.target.value })}
          />
        </div>
        <div>
          <label className="arena-check-label">
            <input
              type="checkbox"
              checked={c.expected !== null}
              disabled={busy}
              onChange={(e) =>
                onEdit(
                  c.id,
                  e.target.checked
                    ? { expected: c.disabledExpected ?? '', disabledExpected: undefined }
                    : { expected: null, disabledExpected: c.expected ?? '' },
                )
              }
            />{' '}
            Check expected output
          </label>
          {c.expected !== null ? (
            <textarea
              aria-label="Expected output"
              rows={4}
              maxLength={MAX_OUTPUT}
              spellCheck={false}
              value={c.expected}
              disabled={busy}
              onChange={(e) => onEdit(c.id, { expected: e.target.value })}
            />
          ) : (
            <div className="arena-unchecked">Run without comparing output.</div>
          )}
        </div>
      </div>
      <p className={saved ? 'arena-storage-note' : 'arena-warning'}>
        {saved
          ? 'Cases saved in this browser.'
          : 'Cases could not be saved. Keep this tab open or copy your inputs.'}
      </p>
    </div>
  )
}
export function RunBadge({ run }: { run: RunRecord }) {
  const s = runSummary(run),
    tone = s.success
      ? 'success'
      : run.status === 'compiling' || run.status === 'running'
        ? 'busy'
        : run.status === 'cancelled'
          ? 'neutral'
          : 'error'
  return <span className={`arena-verdict is-${tone}`}>{s.status}</span>
}
function OutputBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="arena-output-box">
      <h4>{label}</h4>
      <pre>{value || '(empty)'}</pre>
    </div>
  )
}
export function ResultPanel({
  run,
  selected,
  onSelect,
  busy,
  error,
  stale,
  inputsChanged,
}: {
  run: RunRecord | null
  selected: number
  onSelect: (n: number) => void
  busy: boolean
  error: string
  stale: boolean
  inputsChanged: boolean
}) {
  const strip = useActiveStrip(String(selected))
  if (!run)
    return (
      <div className="arena-empty-result">
        {error ? (
          <p className="arena-warning" role="alert">
            {error}
          </p>
        ) : (
          <>
            <ArenaIcon name="play" />
            <strong>No runs yet</strong>
            <p>Run your code or public samples to see execution results.</p>
          </>
        )}
      </div>
    )
  const s = runSummary(run),
    index = Math.min(selected, run.cases.length - 1),
    result = run.results[index],
    test = run.cases[index]
  return (
    <div className="arena-results">
      {error && (
        <p className="arena-warning" role="alert">
          {error}
        </p>
      )}
      <div className="arena-result-overview">
        <div>
          <RunBadge run={run} />
          <small>
            {kindLabel[run.kind]} · {s.finished}/{s.total} executed
          </small>
        </div>
        <div className="arena-result-counts">
          <span className="is-pass">{s.passed} passed</span>
          {s.wrong > 0 && <span className="is-fail">{s.wrong} wrong</span>}
          {s.runtime > 0 && <span className="is-fail">{s.runtime} error</span>}
          {s.completed > 0 && <span>{s.completed} unchecked</span>}
        </div>
      </div>
      {stale && <p className="arena-warning">These results belong to a previous code snapshot.</p>}
      {inputsChanged && (
        <p className="arena-warning">
          These results use earlier test cases. Run again to check the current inputs.
        </p>
      )}
      {run.message && (
        <p
          className={run.status === 'cancelled' ? 'arena-storage-note' : 'arena-warning'}
          role={run.status === 'cancelled' ? 'status' : 'alert'}
        >
          {run.message}
        </p>
      )}
      <div ref={strip} className="arena-result-case-list" aria-label="Run case results">
        {run.cases.map((c, i) => (
          <button
            type="button"
            className={i === index ? 'is-current' : ''}
            aria-pressed={i === index}
            onClick={() => onSelect(i)}
            key={c.id}
          >
            <span>{c.name}</span>
            <small
              className={
                run.results[i]?.verdict === 'passed'
                  ? 'is-pass'
                  : run.results[i] && ['wrong', 'runtime-error'].includes(run.results[i]!.verdict)
                    ? 'is-fail'
                    : ''
              }
            >
              {caseStatus(run, i)}
            </small>
          </button>
        ))}
      </div>
      <div className="arena-result-detail">
        <header>
          <strong>{test.name}</strong>
          {result && (
            <span className="mono">
              {result.execution.ms} ms · Exit {result.execution.exitCode ?? 'unknown'}
            </span>
          )}
        </header>
        <RememberedDetails key={run.id + test.id} memoryKey={run.id + test.id}>
          <summary>Input snapshot</summary>
          <pre>{test.input || '(empty)'}</pre>
        </RememberedDetails>
        {result ? (
          <>
            <div className="arena-output-grid">
              <OutputBox label="Actual output" value={result.execution.stdout} />
              {test.expected !== null && <OutputBox label="Expected output" value={test.expected} />}
            </div>
            {result.preview && (
              <p className="arena-storage-note">
                Saved output is a truncated preview. The original verdict is retained.
              </p>
            )}
            {result.execution.stderr && (
              <OutputBox label="Standard error" value={result.execution.stderr} />
            )}
            {result.execution.error && <p className="arena-warning">{result.execution.error}</p>}
          </>
        ) : (
          <p className="arena-storage-note">
            {busy ? 'Waiting for this case to finish.' : 'This case did not produce an execution result.'}
          </p>
        )}
      </div>
      {run.diagnostics && (
        <RememberedDetails
          key={run.id}
          memoryKey={run.id + ':diagnostics'}
          className="arena-diagnostics"
          initiallyOpen={run.status === 'compile-error'}
        >
          <summary>Compiler diagnostics</summary>
          <pre>{run.diagnostics}</pre>
        </RememberedDetails>
      )}
    </div>
  )
}
export function HistoryPanel({
  history,
  busy,
  saved,
  onView,
  onRestore,
  onClear,
}: {
  history: RunRecord[]
  busy: boolean
  saved: boolean
  onView: (run: RunRecord) => void
  onRestore: (run: RunRecord) => void
  onClear: () => void
}) {
  return (
    <div className="arena-history">
      <div className="arena-history-head">
        <div>
          <strong>Local run history</strong>
          <p>Up to {MAX_HISTORY} recent runs for this workspace.</p>
        </div>
        <button className="btn secondary" disabled={busy || history.length === 0} onClick={onClear}>
          Clear history
        </button>
      </div>
      {!saved && (
        <p className="arena-warning">History storage is unavailable; only the current session is kept.</p>
      )}
      {history.length ? (
        history.map((run) => {
          const s = runSummary(run)
          return (
            <article className="arena-history-row" key={run.id}>
              <div className="arena-history-info">
                <RunBadge run={run} />
                <strong>{kindLabel[run.kind]}</strong>
                <span>
                  {new Date(run.time).toLocaleString()} · {s.passed}/{s.total} passed · {s.finished}/
                  {s.total} executed
                </span>
              </div>
              <div className="arena-history-actions">
                <button type="button" className="btn secondary" disabled={busy} onClick={() => onView(run)}>
                  View results
                </button>
                <button
                  type="button"
                  className="btn secondary"
                  disabled={busy}
                  onClick={() => onRestore(run)}
                >
                  Restore code
                </button>
              </div>
            </article>
          )
        })
      ) : (
        <div className="arena-empty-result">
          <ArenaIcon name="history" />
          <strong>No recorded runs</strong>
          <p>Completed, failed and cancelled runs appear here.</p>
        </div>
      )}
      <p className="arena-storage-note">
        Stored on this device, not synchronized to your account. Public practice only.
      </p>
    </div>
  )
}
export function ArenaGuideLinks({ problem }: { problem?: Problem }) {
  return (
    <div className="arena-guide-links">
      {problem && (
        <ResumeLink className="textlink" to={`/problem/${problem.id}`}>
          Full lesson <ArenaIcon name="arrow" />
        </ResumeLink>
      )}
      <Link className="textlink" to="/practice">
        Practice library <ArenaIcon name="arrow" />
      </Link>
    </div>
  )
}

function useActiveStrip(selected: string) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    const item = el?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!el || !item) return
    const box = el.getBoundingClientRect(),
      target = item.getBoundingClientRect()
    if (target.right > box.right) el.scrollLeft += target.right - box.right + 2
    else if (target.left < box.left) el.scrollLeft += target.left - box.left - 2
  }, [selected])
  return ref
}

export function StorageConflict({
  name,
  document,
}: {
  name: string
  document: { reload: () => void; overwrite: () => void }
}) {
  return (
    <div role="alert" className="arena-conflict">
      <span>
        Another tab changed this {name === 'code' ? 'draft' : 'case list'}. Your edits are only in this tab.
      </span>
      <button
        type="button"
        onClick={() => {
          if (window.confirm('Replace this tab’s ' + name + ' with the saved version?')) document.reload()
        }}
      >
        Load saved {name}
      </button>
      <button
        type="button"
        onClick={() => {
          if (window.confirm('Overwrite the other tab’s saved ' + name + '?')) document.overwrite()
        }}
      >
        Keep my {name}
      </button>
    </div>
  )
}
