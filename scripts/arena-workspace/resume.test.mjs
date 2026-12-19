import assert from 'node:assert/strict'
import test from 'node:test'
import { createRunner } from '../../apps/web/src/arena/arena-runner.ts'
import {
  activeCase,
  addCase,
  casesChanged,
  casesForRun,
  editCase,
  initialCases,
  isCaseState,
  isHistoryRecord,
  newRun,
  runSummary,
  putResult,
} from '../../apps/web/src/arena/arena-model.ts'
import { problems, editorials } from '../../apps/web/src/arena/problems.ts'
import { jobValidationError, RUN_TIMEOUT, COMPILE_TIMEOUT } from '../../apps/web/src/arena/protocol.ts'
import {
  destination,
  rememberArena,
  rememberPage,
  resumePath,
  returnPage,
} from '../../apps/web/src/navigation/resume.ts'
import { navigationMemory } from '../../apps/web/src/navigation/session.ts'

const p = problems.find((p) => p.id === 'binary-search')
const attempt = (name = 'run1') =>
  newRun(name, 100, 'custom', p.starter, casesForRun('custom', initialCases(p)))
const result = { stdout: '3', stderr: '', exitCode: 0, ms: 1 }
const phase = { type: 'phase', phase: 'running', index: 0 }
const output = { type: 'result', index: 0, result }
function rig() {
  const workers = [],
    history = []
  const runner = createRunner(
    () => {
      const w = {
        stopped: 0,
        postMessage(job) {
          this.job = job
        },
        terminate() {
          this.stopped++
        },
        send(data) {
          this.onmessage({ data })
        },
      }
      workers.push(w)
      return w
    },
    (record) => history.push(record),
  )
  return { runner, workers, history }
}

test('Every problem workspace has a stable route, valid public suite, and executable-sized starter', () => {
  assert.equal(new Set(problems.map((p) => p.id)).size, problems.length)
  for (const problem of problems) {
    const url = '/playground?problem=' + problem.id
    assert.equal(destination('/playground', '?problem=' + problem.id).href, url)
    assert.ok(editorials[problem.id])
    const job = { source: problem.starter, inputs: problem.samples.map((s) => s.input) }
    assert.equal(jobValidationError(job), null, problem.id)
    assert.ok(isCaseState(initialCases(problem)))
  }
})
test('Resume routes distinguish the current exercise, free workspace, source and previous lesson', () => {
  rememberPage('/problem/binary-search', '?tab=solution&approach=editorial-1&token=discard')
  rememberArena(p.id, false)
  assert.equal(resumePath('/playground'), '/playground?problem=binary-search')
  assert.deepEqual(returnPage(), {
    label: 'Lesson',
    href: '/problem/binary-search?tab=solution&approach=editorial-1',
  })
  rememberPage('/visualize', '?algorithm=binary')
  assert.equal(resumePath('/visualize'), '/visualize?algorithm=binary')
  rememberArena('43d938d2041d355d5407e38f', true)
  assert.equal(resumePath('/playground'), '/playground?source=43d938d2041d355d5407e38f')
  rememberArena('playground', false)
  assert.equal(resumePath('/playground'), '/playground')
  for (const path of ['/', '/roadmap', '/practice', '/learn/sorting', '/account', '/dashboard']) {
    rememberPage(path, '?secret=value')
    assert.equal(returnPage().href, path)
  }
})
test('Malformed storage and untrusted return destinations cannot become external links', () => {
  const m = navigationMemory()
  for (const href of [
    '//other.test',
    'data:text/html,x',
    '/../../roadmap',
    '/playground?problem=bad%2fid',
    '/account?code=secret',
    '/problem/binary-search?tab=hints&redirect=bad',
  ]) {
    m.write('resume:/playground', href)
    m.write('arena:return', href)
    assert.equal(resumePath('/playground'), '/playground')
    assert.equal(returnPage(), null)
  }
})
test('A route unmount detaches the listener, leaves the job alive, and saves exactly one result', () => {
  const { runner, workers, history } = rig()
  const updates = []
  const leave = runner.subscribe((x) => updates.push(x.run.status))
  assert.equal(runner.start(p.id, attempt(), p.id), null)
  leave()
  assert.deepEqual(workers[0].job.inputs, [p.samples[0].input])
  workers[0].send(phase)
  assert.equal(runner.active().run.status, 'running')
  assert.match(runner.start('other', attempt()), /already running/)
  workers[0].send(output)
  workers[0].send({ type: 'done', diagnostics: '' })
  workers[0].send({ type: 'error', message: 'late message' })
  assert.deepEqual(updates, ['compiling'])
  assert.equal(workers[0].stopped, 1)
  assert.equal(history.length, 1)
  assert.equal(history[0].workspace, p.id)
  assert.equal(runSummary(history[0].run).status, 'All cases passed')
  assert.equal(runner.active(), null)
})
test('Invalid jobs allocate no worker and cancelled callbacks cannot affect the next workspace', () => {
  const { runner, workers, history } = rig()
  assert.match(runner.start('a', { ...attempt(), source: ' ' }), /nonempty/)
  assert.equal(workers.length, 0)
  runner.start('a', attempt())
  runner.stop()
  runner.start('b', attempt('second'))
  workers[0].send(phase)
  workers[0].send(output)
  workers[0].onerror({ message: 'old' })
  assert.equal(runner.active().workspace, 'b')
  assert.equal(runner.active().run.status, 'compiling')
  runner.stop('Page closed')
  assert.deepEqual(
    history.map((e) => [e.workspace, e.run.status]),
    [
      ['a', 'cancelled'],
      ['b', 'cancelled'],
    ],
  )
})
test('Compile and per-case deadlines terminate the worker even after the user leaves', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { runner, workers, history } = rig()
  runner.start('a', attempt())
  t.mock.timers.tick(COMPILE_TIMEOUT)
  runner.start('b', attempt('second'))
  workers[1].send(phase)
  t.mock.timers.tick(RUN_TIMEOUT)
  assert.deepEqual(
    history.map((e) => e.run.status),
    ['timed-out', 'timed-out'],
  )
  assert.deepEqual(
    workers.map((w) => w.stopped),
    [1, 1],
  )
})
test('Malformed order, incomplete suites, worker construction and message errors are terminal', () => {
  const { runner, workers, history } = rig()
  for (const data of [null, output, { type: 'done' }, { ...phase, index: 1 }, { type: 'unknown' }]) {
    runner.start('a', attempt())
    workers.at(-1).send(data)
    assert.equal(history.at(-1).run.status, 'failed')
    assert.equal(runner.active(), null)
  }
  for (const make of [
    () => {
      throw Error('denied')
    },
    () => ({
      terminate() {},
      postMessage() {
        throw Error('closed')
      },
    }),
  ]) {
    const r = createRunner(make, (e) => history.push(e))
    r.start('a', attempt())
    assert.equal(history.at(-1).run.status, 'failed')
    assert.equal(r.active(), null)
  }
})
test('Changed expected values, case selection and suite membership invalidate comparisons, but renaming does not', () => {
  const first = initialCases(p)
  const run = attempt()
  assert.equal(casesChanged(run, first, p), false)
  assert.equal(casesChanged(run, editCase(first, first.active, { name: 'renamed' }), p), false)
  for (const patch of [{ input: 'x' }, { expected: 'x' }, { expected: null }])
    assert.ok(casesChanged(run, editCase(first, first.active, patch), p))
  assert.ok(casesChanged(run, addCase(first, 'second'), p))
  const samples = newRun('s', 1, 'samples', p.starter, casesForRun('samples', first, p))
  assert.equal(casesChanged(samples, addCase(first, 'second'), p), false)
  const suite = { ...run, kind: 'custom-all' }
  assert.ok(casesChanged(suite, addCase(first, 'second'), p))
})
test('An empty name is safe while editing and disabling a check never sends hidden expectations into a run', () => {
  const initial = initialCases(p)
  const state = editCase(initial, initial.active, { name: '', disabledExpected: '3', expected: null })
  assert.equal(isCaseState(state), true)
  assert.equal(activeCase(state).disabledExpected, '3')
  assert.equal('disabledExpected' in casesForRun('custom', state)[0], false)
  const record = { ...putResult(attempt(), 0, result, p.id), status: 'finished' }
  assert.equal(isHistoryRecord(record), true)
  record.results[0].verdict = ['passed']
  assert.equal(isHistoryRecord(record), false)
})
