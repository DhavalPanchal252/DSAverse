import { arenaScopeId } from '../cloud/keys'
import { cloudLabel } from '../cloud/store'
import { useWorkspace } from '../account/Workspace'
import { scopeFor } from '../learning/storage'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import type { CSSProperties } from 'react'
import { Splitter } from './Splitter'
import Editor from '@monaco-editor/react'
import type { OnMount } from '@monaco-editor/react'
import './editor'
import { playground, problems } from './problems'
import type { Problem } from './problems'
import { ProblemGuide } from './ProblemGuide'
import { isGuideTab } from './guide-tabs'
import type { GuideTab } from './guide-tabs'
import { sectionKeys } from './section-keys'
import { isText, isBoolean, navigationMemory } from '../navigation/session'
import { rememberArena, returnPage } from '../navigation/resume'
import { modelPath, prepareModel, rememberEditor } from './editor-memory'
import { useArenaDocument } from './useArenaDocument'
import { runner, prewarmCompiler, startTrackedRun, historyFor, eraseHistory, latestFullRun, local } from './arena-runtime'
import { sourceUrl, useCatalog } from '../catalog'
import { useSessionState } from '../navigation/useSessionState'
import { RememberedRegion } from '../navigation/ScrollMemory'
import {
  activeCase,
  addCase,
  casesForRun,
  casesChanged,
  validateRun,
  storageKey,
  draftKey,
  editCase,
  idFor,
  initialCases,
  initialLayout,
  initialSettings,
  isEditorSettings,
  isLayout,
  newRun,
  readCases,
  readDraft,
  removeCase,
  runSummary,
  terminal,
  writeCases,
  writeDraft,
} from './arena-model'
import type { CaseState, RunKind, RunRecord, TestCase } from './arena-model'
import {
  StorageConflict,
  ArenaGuideLinks,
  ArenaIcon,
  ArenaProblemPicker,
  CasePanel,
  HistoryPanel,
  ResultPanel,
} from './ArenaPanels'
import './arena.css'
import { useJudge } from './judge/useJudge'
import { SubmissionPanel } from './judge/SubmissionPanel'
import { submissionConsole,submitBlock } from './judge/presentation'
import { active as activeSubmission } from './judge/model'

const isResultIndex = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 10
type ConsoleTab = 'cases' | 'results' | 'history' | 'submissions'
function Workspace({
  id,
  title,
  initial,
  problem,
  sourcePath,
}: {
  id: string
  title: string
  initial: string
  problem?: Problem
  sourcePath?: string
}) {
  const navigate = useNavigate()
  const account = useWorkspace()
  const scope=scopeFor(account.user?.id??null), storageId=arenaScopeId(scope,id)
  useEffect(()=>{const a=account.cloud.watch('draft:'+id),b=account.cloud.watch('cases:'+id);return()=>{a();b()}},[account.cloud,id])
  const [layout, setLayout] = useSessionState('arena:layout', initialLayout, isLayout)
  const [settings, setSettings] = useSessionState(
    'arena:editor-settings',
    initialSettings,
    isEditorSettings,
  )
  const [tab, setTab] = useSessionState<ConsoleTab>(
    `arena:${storageId}:console`,
    'cases',
    (v): v is ConsoleTab => v === 'cases' || v === 'results' || v === 'history' || (!!problem && v === 'submissions'),
  )
  // Keep the existing selected guide-tab key. Migrate only its old vertical position;
  // subsequent tabs have independent, account/workspace-scoped scroll memory.
  const [guideTab,setGuideTab]=useSessionState<GuideTab>(`guide:arena:${id}:tab`,'statement',isGuideTab)
  const guideMigrationKey=`arena:${storageId}:guide-scroll-v2`
  const [legacyGuideTab]=useState(()=>navigationMemory().read(guideMigrationKey,false,isBoolean)?null:guideTab)
  useLayoutEffect(()=>{if(problem)navigationMemory().write(guideMigrationKey,true)},[problem,guideMigrationKey])
  const [selectedResult, setSelectedResult] = useSessionState(`arena:${storageId}:result-index`, 0, isResultIndex)
  const draft = useArenaDocument(
    draftKey(storageId),
    () => {
      const { code, saved } = readDraft(local(), storageId, initial)
      return { value: code, saved }
    },
    (value) => writeDraft(local(), storageId, value),
  )
  const testState = useArenaDocument(
    storageKey(storageId, 'cases'),
    () => readCases(local(), storageId, initialCases(problem, sourcePath)),
    (value) => writeCases(local(), storageId, value),
  )
  const judge=useJudge(account.user?.id??null,problem?.id??null,account.status==='ready',storageId,account.refresh,account.browserOnly)
  const [history, setHistory] = useState(() => historyFor(storageId))
  const [runId, setRunId] = useSessionState(`arena:${storageId}:viewed`, '', isText)
  const [error, setError] = useSessionState(`arena:${storageId}:error`, '', isText)
  const [live, setLive] = useState(() => runner.active())
  const running = live?.workspace === storageId ? live.run : null
  const busy = !!running
  const record = history.value.find((r) => r.id === runId) ?? history.value[0]
  const viewed = running ?? (!error && record ? latestFullRun(storageId, record) : null)
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  const [picker, setPicker] = useState(false),
    [showSettings, setShowSettings] = useState(false),
    [cursor, setCursor] = useState({ lineNumber: 1, column: 1 }),
    [copyStatus, setCopyStatus] = useState('')
  const pickerTrigger = useRef<HTMLButtonElement>(null)
  const commands = useRef<{ run: () => void; samples: () => void }>({ run: () => {}, samples: () => {} })
  const saveEditor = useRef<(() => void) | undefined>(undefined)
  const back = returnPage()
  useEffect(() => {const timer=window.setTimeout(prewarmCompiler,1500);return()=>window.clearTimeout(timer)}, [])
  useEffect(() => {
    const previous = document.title
    document.title = title + ' · Arena | DSAverse'
    return () => {
      document.title = previous
    }
  }, [title])
  useLayoutEffect(() => {
    if (sourcePath) rememberArena(id, true)
    const unlisten = runner.subscribe(({ workspace, run }) => {
      setLive(runner.active())
      if (workspace !== storageId) return
      if (terminal(run.status)) setHistory(historyFor(storageId))
      else if (run.status === 'running' && !run.results[run.active]) setSelectedResult(run.active)
    })
    return () => {
      saveEditor.current?.()
      unlisten()
    }
  }, [id, storageId, sourcePath, setSelectedResult])
  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(document.documentElement.dataset.theme))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === null || event.key === storageKey(storageId, 'history')) setHistory(historyFor(storageId))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [storageId])
  function updateDraft(value: string) {
    draft.edit(value)
    setCopyStatus('')
    if (error) setError('')
  }
  function updateCases(next: CaseState) {
    testState.edit(next)
    if (error) setError('')
  }
  function patchCase(caseId: string, patch: Partial<Omit<TestCase, 'id'>>) {
    updateCases(editCase(testState.value, caseId, patch))
  }
  function sampleIntoCase(input: string, expected: string) {
    const c = activeCase(testState.value)
    if (
      (c.input || c.expected || c.disabledExpected) &&
      (c.input !== input || c.expected !== expected) &&
      !window.confirm('Replace the selected case input and expected output with this sample?')
    )
      return
    patchCase(c.id, { input, expected, disabledExpected: undefined })
    setTab('cases')
  }
  function useSample(index: number) {
    const sample = problem?.samples[index]
    if (sample) sampleIntoCase(sample.input, sample.expected)
  }
  function stop() {
    runner.stop()
  }
  function run(kind: RunKind) {
    if (busy) return
    const cases = casesForRun(kind, testState.value, problem).map((c, i) => ({
      ...c,
      name: c.name.trim() || `Case ${i + 1}`,
    }))
    const invalid = validateRun(draft.value, cases)
    if (invalid) {
      setTab('results')
      setError(invalid)
      return
    }
    if (runner.active()) {
      if (!window.confirm('A program is still running in another workspace. Stop it and start this run?'))
        return
      runner.stop('Stopped to start a new run in another workspace.')
    }
    const attempt = newRun(idFor('run'), Date.now(), kind, draft.value, cases)
    setSelectedResult(0)
    setTab('results')
    setRunId(attempt.id)
    setError(startTrackedRun(storageId, attempt, problem?.id, account.status==='loading'?null:scopeFor(account.user?.id??null)) ?? '')
  }
  useLayoutEffect(() => {
    commands.current = {
      run: () => run('custom'),
      samples: () => (problem ? run('samples') : run('custom-all')),
    }
  })
  const mount: OnMount = (editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => commands.current.run())
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter, () =>
      commands.current.samples(),
    )
    saveEditor.current = rememberEditor(storageId, editor)
    const position = editor.getPosition()
    if (position) setCursor({ lineNumber: position.lineNumber, column: position.column })
    editor.onDidChangeCursorPosition((e) =>
      setCursor({ lineNumber: e.position.lineNumber, column: e.position.column }),
    )
  }
  function closePicker() {
    setPicker(false)
    window.requestAnimationFrame(() => pickerTrigger.current?.focus({ preventScroll: true }))
  }
  function choose(next: string) {
    closePicker()
    if (next !== id) navigate(next === 'playground' ? '/playground' : `/playground?problem=${next}`)
  }
  function restore(run: RunRecord) {
    if (window.confirm('Replace the current draft with code from this run?')) updateDraft(run.source)
  }
  function remove(id: string) {
    if (window.confirm('Delete this custom test case?')) updateCases(removeCase(testState.value, id))
  }
  function clear() {
    if (window.confirm('Clear local run history for this workspace?')) {
      const saved = eraseHistory(storageId)
      setHistory({ value: [], saved })
      setRunId('')
      setSelectedResult(0)
      setError('')
      if (!saved)
        window.alert(
          'In-memory history was cleared, but browser storage is unavailable. Previously saved records may reappear.',
        )
    }
  }
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(draft.value)
      setCopyStatus('Copied')
    } catch {
      setCopyStatus('Copy unavailable')
    }
  }
  const judgeBlocked=problem?submitBlock(judge.state,account.user?.id??null,account.status==='ready',problem.id,draft.value,busy,account.browserOnly):'Choose a practice problem'
  const submitStatus=problem?submissionConsole(judge.state,account.user?.id??null,account.status==='ready',problem.id,account.browserOnly):{label:'Ready',tone:'neutral'}
  function submitSolution(){
    if(!problem)return
    setTab('submissions')
    if(!judgeBlocked)void judge.store?.submit(draft.value)
  }
  function restoreSubmittedCode(source:string){
    if(!busy&&source!==draft.value&&window.confirm('Replace the current draft with this submitted code snapshot? Your test cases and run history will stay unchanged.'))updateDraft(source)
  }
  const inputsChanged = !!viewed && casesChanged(viewed, testState.value, problem)
  const stale = !!viewed && viewed.source !== draft.value
  const status = error
    ? 'Invalid input'
    : !busy && (stale || inputsChanged)
      ? 'Previous run'
      : viewed
        ? runSummary(viewed).status
        : 'Ready'
  return (
    <section className={`page arena-page arena-v2${layout.focus ? ' arena-focused' : ''}`}>
      <header className="arena-heading">
        <div className="arena-title">
          <div className="arena-context">
            {back && (
              <>
                <Link to={back.href} state={{ resume: true }} className="arena-return">
                  ← {back.label}
                </Link>
                <span className="arena-context-divider">/</span>
              </>
            )}
            <span>Coding Arena</span>
            <span className="arena-context-divider">/</span>
            <span>{problem ? 'Practice' : sourcePath ? 'Source' : 'Playground'}</span>
          </div>
          <h1>{title}</h1>
        </div>
        <div className="arena-heading-actions">
          <button
            ref={pickerTrigger}
            className="btn secondary arena-workspace-trigger"
            type="button"
            aria-haspopup="dialog"
            aria-expanded={picker}
            onClick={() => setPicker(true)}
          >
            <ArenaIcon name="search" /> Choose workspace <ArenaIcon name="chevron" />
          </button>
          <button
            className="btn secondary arena-focus-toggle"
            type="button"
            aria-pressed={layout.focus}
            onClick={() => setLayout((v) => ({ ...v, focus: !v.focus }))}
          >
            <ArenaIcon name="focus" />
            {layout.focus ? 'Show navigation' : 'Focus mode'}
          </button>
        </div>
      </header>
      <div
        className="arena-layout"
        style={
          { '--arena-left': `${layout.left}%`, '--arena-editor': `${layout.editor}%` } as CSSProperties
        }
      >
        <aside className="panel arena-side">
          <header className="arena-side-head">
            <div>
              <strong>{problem ? 'Problem guide' : sourcePath ? 'Source reference' : 'Workspace'}</strong>
              <small>{problem ? 'Public practice' : sourcePath ? 'Original C++' : 'Free playground'}</small>
            </div>
            <ArenaGuideLinks problem={problem} />
          </header>
          <RememberedRegion className="arena-guide-scroll" memoryKey={`arena:${storageId}:guide${problem?':'+guideTab:''}`} verticalOnly
            legacyMemoryKey={problem&&guideTab===legacyGuideTab?`arena:${storageId}:guide`:undefined}
            role="region" aria-label="Problem guide content" tabIndex={0}>
            {problem ? (
              <ProblemGuide key={problem.id} problem={problem} onInput={sampleIntoCase} busy={busy} selection={{tab:guideTab,setTab:setGuideTab}} />
            ) : (
              <div className="arena-playground-guide">
                <div className="arena-guide-symbol">
                  <ArenaIcon name="code" />
                </div>
                <h2>{sourcePath ? 'Original source' : 'Experiment with C++'}</h2>
                <p>
                  {sourcePath
                    ? `${sourcePath}. This code may require changes to compile under Clang/WASI.`
                    : 'Write a complete C++20 program with main() and provide its standard input in Test cases.'}
                </p>
                <div className="arena-guide-feature">
                  <strong>Run code</strong>
                  <p>Execute the selected custom case. Add more inputs to run a complete suite.</p>
                </div>
                <div className="arena-guide-feature">
                  <strong>Expected output</strong>
                  <p>
                    Optionally check your program against an expected result. Empty expected output is a
                    valid check.
                  </p>
                </div>
                <div className="arena-guide-feature">
                  <strong>Execution environment</strong>
                  <p>Runs locally in your browser, with no host filesystem or network access.</p>
                </div>
              </div>
            )}
            <p className="arena-guide-disclaimer">
              {problem?(account.browserOnly?'Browser-only pilot: Run code and Run samples are local practice, not verified private-test submissions.':'Run code and Run samples use public inputs in your browser. Submit uses the configured server judge; preview verdicts do not mark lessons complete.'):'Free practice only. Programs run locally in your browser.'}
            </p>
          </RememberedRegion>
        </aside>
        <Splitter
          axis="vertical"
          value={layout.left}
          onChange={(left) => setLayout((v) => ({ ...v, left }))}
        />
        <div className="arena-main">
          <section className="panel arena-editor" aria-label="C++ editor">
            <div className="arena-toolbar arena-editor-toolbar">
              <div className="arena-file">
                <ArenaIcon name="file" />
                <span>main.cpp</span>
                <span className="arena-language">C++20</span>
              </div>
              <div className="arena-editor-actions">
                <button
                  type="button"
                  className="arena-icon-btn"
                  aria-label="Editor settings"
                  title="Editor settings"
                  aria-expanded={showSettings}
                  onClick={() => setShowSettings((v) => !v)}
                >
                  <ArenaIcon name="settings" />
                </button>
                <button
                  type="button"
                  className="arena-icon-btn"
                  aria-label="Copy code"
                  title="Copy code"
                  onClick={copyCode}
                >
                  <ArenaIcon name="copy" />
                </button>
                <button
                  type="button"
                  className="arena-icon-btn"
                  disabled={busy}
                  aria-label="Reset code"
                  title="Reset code"
                  onClick={() => {
                    if (window.confirm('Reset this saved draft to the starter code?')) updateDraft(initial)
                  }}
                >
                  <ArenaIcon name="reset" />
                </button>
                {busy ? (
                  <button type="button" className="btn secondary arena-stop" onClick={stop}>
                    <ArenaIcon name="stop" /> Stop
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn secondary arena-run"
                    title="Run selected custom case (Ctrl+Enter)"
                    onClick={() => run('custom')}
                  >
                    <ArenaIcon name="play" /> Run code
                  </button>
                )}
                <button
                  type="button"
                  className={`btn ${problem&&!judgeBlocked?'secondary':'primary'} arena-check`}
                  disabled={busy}
                  onClick={() => run(problem ? 'samples' : 'custom-all')}
                  title={
                    problem
                      ? 'Run public samples (Ctrl+Shift+Enter)'
                      : 'Run all custom cases (Ctrl+Shift+Enter)'
                  }
                >
                  <ArenaIcon name="check" />
                  {problem ? 'Run samples' : 'Run all'}
                </button>
                {problem&&<button type="button" className={`btn ${judgeBlocked?'secondary':'primary'} arena-submit${judgeBlocked?'':' is-ready'}`}
                  aria-label="Submit solution" title={account.browserOnly?'Server submissions are disabled in the browser-only pilot. Run samples locally.':judgeBlocked??'Submit this exact C++ snapshot to the configured judge'}
                  disabled={account.browserOnly||busy||judge.state.operation==='submit'||judge.state.operation==='retry'}
                  onClick={submitSolution}>
                  <span className="judge-submit-dot" aria-hidden="true"/>{judge.state.operation==='submit'||judge.state.operation==='retry'?'Sending…':'Submit'}
                </button>}
              </div>
            </div>
            {showSettings && (
              <div className="arena-editor-settings">
                <label>
                  Font size{' '}
                  <select
                    aria-label="Editor font size"
                    value={settings.fontSize}
                    onChange={(e) => setSettings((v) => ({ ...v, fontSize: Number(e.target.value) }))}
                  >
                    {[12, 13, 14, 15, 16, 17, 18, 19, 20].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={settings.wrap}
                    onChange={(e) => setSettings((v) => ({ ...v, wrap: e.target.checked }))}
                  />{' '}
                  Word wrap
                </label>
                <button
                  className="arena-icon-btn"
                  aria-label="Close settings"
                  onClick={() => setShowSettings(false)}
                >
                  <ArenaIcon name="close" />
                </button>
              </div>
            )}
            {draft.conflict && <StorageConflict name="code" document={draft} />}
            <div className="arena-editor-host">
              <Editor
                path={modelPath(storageId)}
                beforeMount={() => prepareModel(storageId, draft.value)}
                keepCurrentModel
                saveViewState={false}
                height="100%"
                language="cpp"
                theme={theme === 'light' ? 'vs' : 'vs-dark'}
                value={draft.value}
                onChange={(v) => updateDraft(v ?? '')}
                onMount={mount}
                options={{
                  automaticLayout: true,
                  minimap: { enabled: false },
                  fontSize: settings.fontSize,
                  wordWrap: settings.wrap ? 'on' : 'off',
                  scrollBeyondLastLine: false,
                  tabSize: 4,
                  readOnly: busy,
                  ariaLabel: 'C++ source editor',
                  padding: { top: 10, bottom: 10 },
                  renderLineHighlight: 'line',
                }}
                loading={<p className="arena-pad">Loading editor…</p>}
              />
            </div>
            <footer className="arena-foot">
              <span className={draft.saved ? 'arena-draft-saved' : 'arena-warning'} role="status">
                <ArenaIcon name={draft.saved ? 'check' : 'file'} />
                {draft.saved ? 'Draft saved locally' : 'Unsaved draft · copy before closing'}
                {account.user&&<Link to="/account" className="arena-cloud-status"> · {cloudLabel(account.cloudSnapshot)}</Link>}
              </span>
              <span className="mono">{copyStatus || `Ln ${cursor.lineNumber}, Col ${cursor.column}`}</span>
            </footer>
          </section>
          <Splitter
            axis="horizontal"
            value={layout.editor}
            onChange={(editor) => setLayout((v) => ({ ...v, editor }))}
          />
          <section className="panel arena-console">
            <header className="arena-console-head">
              <div className="arena-console-tabs" role="group" aria-label="Console sections" onKeyDown={sectionKeys}>
                {((problem?['cases','results','history','submissions']:['cases','results','history']) as ConsoleTab[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={tab === t ? 'is-current' : ''}
                    aria-pressed={tab === t}
                    onClick={() => setTab(t)}
                  >
                    {t === 'cases' ? 'Test cases' : t === 'results' ? 'Results' : t === 'history' ? 'History' : 'Submissions'}
                    {t === 'history' && history.value.length > 0 && <span>{history.value.length}</span>}
                    {t === 'submissions' && judge.state.rows.some(r=>activeSubmission(r.status)) && <span>{judge.state.rows.filter(r=>activeSubmission(r.status)).length}</span>}
                  </button>
                ))}
              </div>
              <span className={`arena-console-status ${tab==='submissions'?'is-'+submitStatus.tone:busy?'is-busy':''}`} role="status">
                <i />
                {tab==='submissions'?submitStatus.label:status}
              </span>
            </header>
            {testState.conflict && <StorageConflict name="cases" document={testState} />}
            <RememberedRegion
              className="arena-console-body"
              role="region" aria-label={tab==='cases'?'Test cases':tab==='results'?'Run results':tab==='history'?'Local run history':'Server submissions'} tabIndex={0}
              key={tab}
              memoryKey={`arena:${storageId}:${tab}:${tab === 'results' ? (viewed?.id ?? 'error') + ':' + selectedResult : ''}`}
            >
              {tab === 'cases' && (
                <CasePanel
                  state={testState.value}
                  busy={busy}
                  problem={problem}
                  saved={testState.saved}
                  onSelect={(active) => updateCases({ ...testState.value, active })}
                  onEdit={patchCase}
                  onAdd={() => updateCases(addCase(testState.value))}
                  onRemove={remove}
                  onSample={useSample}
                  onRunAll={() => run('custom-all')}
                />
              )}
              {tab === 'results' && (
                <ResultPanel
                  run={viewed}
                  selected={selectedResult}
                  onSelect={setSelectedResult}
                  busy={busy}
                  error={error}
                  stale={stale}
                  inputsChanged={inputsChanged}
                />
              )}
              {tab === 'submissions'&&problem&&<SubmissionPanel browserOnly={account.browserOnly} state={judge.state} store={judge.store} user={account.user?.id??null} sessionReady={account.status==='ready'} problem={problem.id} storageId={storageId} draft={draft.value} busy={busy} onRestore={restoreSubmittedCode} onLocalHistory={()=>setTab('history')}/>}
              {tab === 'history' && (
                <HistoryPanel
                  history={history.value}
                  saved={history.saved}
                  busy={busy}
                  onView={(run) => {
                    setRunId(run.id)
                    setSelectedResult(0)
                    setError('')
                    setTab('results')
                  }}
                  onRestore={restore}
                  onClear={clear}
                />
              )}
            </RememberedRegion>
          </section>
        </div>
      </div>
      {picker && <ArenaProblemPicker current={id} onPick={choose} onClose={closePicker} />}
    </section>
  )
}
function Imported({ source }: { source: string }) {
  const { data, error } = useCatalog()
  const entry = data?.items.find((e) => e.id === source)
  const [state, setState] = useState<{ code: string | null; error: boolean }>({ code: null, error: false })
  useEffect(() => {
    if (!entry) return
    const ctrl = new AbortController()
    fetch(sourceUrl(entry.id), { signal: ctrl.signal })
      .then(async (r) => {
        if (!r.ok || r.headers.get('content-type')?.includes('text/html')) throw Error('Missing source')
        return r.text()
      })
      .then((code) => {
        if (!ctrl.signal.aborted) setState({ code, error: false })
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setState({ code: null, error: true })
      })
    return () => ctrl.abort()
  }, [entry])
  if (error || state.error || (data && !entry))
    return (
      <section className="page">
        <p role="alert">Source unavailable. Generate the catalog or return to the library.</p>
        <Link className="btn primary" to="/practice">
          Source library
        </Link>
      </section>
    )
  if (!entry || state.code === null)
    return (
      <section className="page" role="status" data-navigation-loading>
        Loading original source…
      </section>
    )
  return (
    <Workspace
      key={entry.id}
      id={entry.id}
      title={entry.title}
      initial={state.code}
      sourcePath={entry.path}
    />
  )
}
export default function CodingArena() {
  const [params] = useSearchParams()
  const account=useWorkspace()
  if(account.status==='loading')return <section className="page" role="status" data-navigation-loading>Checking Arena account…</section>
  const source = params.get('source'),
    problemId = params.get('problem')
  const problem = problems.find((p) => p.id === problemId)
  if (source) return <Imported key={source} source={source} />
  if (problemId !== null && !problem)
    return (
      <section className="page">
        <h1>Practice problem not found.</h1>
        <p>The requested lesson is unavailable. Choose a practice problem or open the free playground.</p>
        <div className="actions">
          <Link className="btn primary" to="/practice">
            Browse practice
          </Link>
          <Link className="btn secondary" to="/playground">
            Free playground
          </Link>
        </div>
      </section>
    )
  return (
    <Workspace
      key={problem?.id ?? 'playground'}
      id={problem?.id ?? 'playground'}
      title={problem?.title ?? 'C++ playground'}
      initial={problem?.starter ?? playground}
      problem={problem}
    />
  )
}
