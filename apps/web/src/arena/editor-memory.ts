import type { editor } from 'monaco-editor'
import { navigationMemory } from '../navigation/session'

type View = { start: number; end: number; top: number; left: number }
function isView(value: unknown): value is View {
  if (!value || typeof value !== 'object') return false
  const view = value as View
  return [view.start, view.end, view.top, view.left].every(
    (n) => Number.isSafeInteger(n) && n >= 0 && n <= 10_000_000,
  )
}

const models = new Map<string, editor.ITextModel>()
export const modelPath = (id: string) => 'file:///dsaverse/' + encodeURIComponent(id) + '/main.cpp'

// Retain a small number of live undo stacks. Discard stale models before Monaco
// reuses a path whose saved contents changed in another tab.
export function prepareModel(id: string, code: string) {
  const model = models.get(id)
  if (model && (model.isDisposed() || model.getValue() !== code)) {
    models.delete(id)
    if (!model.isDisposed()) model.dispose()
  }
}

export function rememberEditor(id: string, instance: editor.IStandaloneCodeEditor) {
  const model = instance.getModel()
  if (!model) return
  models.delete(id)
  models.set(id, model)
  while (models.size > 5) {
    const [key, old] = models.entries().next().value!
    models.delete(key)
    old.dispose()
  }
  const memory = navigationMemory(),
    key = 'arena:' + id + ':editor-view'
  const saved = memory.read<View | null>(key, null, isView)
  if (saved) {
    const start = model.getPositionAt(saved.start),
      end = model.getPositionAt(saved.end)
    instance.setSelection({
      selectionStartLineNumber: start.lineNumber,
      selectionStartColumn: start.column,
      positionLineNumber: end.lineNumber,
      positionColumn: end.column,
    })
    instance.setScrollPosition({ scrollTop: saved.top, scrollLeft: saved.left })
  }
  let timer = 0
  const save = () => {
    window.clearTimeout(timer)
    const s = instance.getSelection()
    if (!s || model.isDisposed()) return
    memory.write(key, {
      start: model.getOffsetAt(s.getSelectionStart()),
      end: model.getOffsetAt(s.getPosition()),
      top: Math.round(instance.getScrollTop()),
      left: Math.round(instance.getScrollLeft()),
    })
  }
  const changed = () => {
    window.clearTimeout(timer)
    timer = window.setTimeout(save, 150)
  }
  instance.onDidChangeCursorSelection(changed)
  instance.onDidScrollChange(changed)
  window.addEventListener('pagehide', save)
  instance.onDidDispose(() => {
    window.clearTimeout(timer)
    window.removeEventListener('pagehide', save)
  })
  return save
}
