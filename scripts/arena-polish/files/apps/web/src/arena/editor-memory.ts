import type { editor } from 'monaco-editor'
import { navigationMemory } from '../navigation/session.ts'

export type View = { start: number; end: number; top: number; left: number }
export function isView(value: unknown): value is View {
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
    if (!old.isDisposed()) old.dispose()
  }
  const memory = navigationMemory(), key = 'arena:' + id + ':editor-view'
  const saved = memory.read<View | null>(key, null, isView)
  const node=instance.getDomNode()
  let last:View|null=saved, restoring=!!saved, disposed=false, timer=0, frame=0, attempts=0
  let selectionApplied=false, stable=0, previousSize=''
  function capture(){
    if(disposed||restoring||model!.isDisposed()||instance.getModel()!==model)return
    const layout=instance.getLayoutInfo()
    if(layout.width<=0||layout.height<=0)return
    const s=instance.getSelection()
    if(!s)return
    const view={start:model!.getOffsetAt(s.getSelectionStart()),end:model!.getOffsetAt(s.getPosition()),
      top:Math.max(0,Math.round(instance.getScrollTop())),left:Math.max(0,Math.round(instance.getScrollLeft()))}
    if(isView(view))last=view
  }
  function flush(){
    window.clearTimeout(timer)
    if(last)memory.write(key,last)
  }
  function save(){capture();flush()}
  function changed(){
    if(restoring||disposed)return
    // Capture synchronously, only debounce the storage write. A quick route change,
    // page reload or Monaco disposal cannot erase the last valid coordinates.
    capture();window.clearTimeout(timer);timer=window.setTimeout(flush,120)
  }
  function finishRestore(){
    if(!restoring)return
    restoring=false;window.cancelAnimationFrame(frame)
    capture();flush()
  }
  function restore(){
    if(!restoring||disposed||!saved||model!.isDisposed()||instance.getModel()!==model)return
    if(!selectionApplied){
      const start=model!.getPositionAt(saved.start),end=model!.getPositionAt(saved.end)
      instance.setSelection({selectionStartLineNumber:start.lineNumber,selectionStartColumn:start.column,
        positionLineNumber:end.lineNumber,positionColumn:end.column})
      selectionApplied=true
    }
    const layout=instance.getLayoutInfo()
    if(layout.width>0&&layout.height>0){
      instance.setScrollPosition({scrollTop:saved.top,scrollLeft:saved.left})
      const size=[layout.width,layout.height,instance.getScrollWidth(),instance.getScrollHeight()].join(':')
      stable=size===previousSize?stable+1:0;previousSize=size
      const reached=Math.abs(instance.getScrollTop()-saved.top)<=1&&Math.abs(instance.getScrollLeft()-saved.left)<=1
      if(stable>=2&&reached||stable>=4){finishRestore();return}
    }
    // Monaco can report a zero-sized viewport during lazy mount. Never write
    // those temporary coordinates over the saved view. Bound retries even if
    // the workspace disappears or layout cannot settle.
    if(++attempts>=24){if(layout.width>0&&layout.height>0)finishRestore();else{restoring=false;flush()}return}
    frame=window.requestAnimationFrame(restore)
  }
  const subscriptions=[instance.onDidChangeCursorSelection(changed),instance.onDidScrollChange(changed)]
  const inputEvents=['pointerdown','wheel','touchstart','keydown'] as const
  for(const type of inputEvents)node?.addEventListener(type,finishRestore,{capture:true,passive:true})
  window.addEventListener('pagehide',save)
  instance.onDidDispose(()=>{
    disposed=true
    window.cancelAnimationFrame(frame)
    // Cursor/scroll listeners already captured the latest valid snapshot. Calling
    // Monaco getters after disposal can throw or return a reset position.
    flush()
    for(const sub of subscriptions)sub.dispose()
    for(const type of inputEvents)node?.removeEventListener(type,finishRestore,true)
    window.removeEventListener('pagehide',save)
  })
  if(saved)restore();else capture()
  return save
}
