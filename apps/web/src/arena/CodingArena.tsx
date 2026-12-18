import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import type { CSSProperties } from 'react'
import { Splitter } from './Splitter'
import Editor from '@monaco-editor/react'
import type { OnMount } from '@monaco-editor/react'
import './editor'
import { playground, problems } from './problems'
import type { Problem } from './problems'
import { ProblemGuide } from './ProblemGuide'
import { COMPILE_TIMEOUT, RUN_TIMEOUT, jobValidationError } from './protocol'
import type { WorkerMessage } from './protocol'
import { sourceUrl, useCatalog } from '../catalog'
import { useSessionState } from '../navigation/useSessionState'
import { RememberedRegion } from '../navigation/ScrollMemory'
import {
 activeCase,addCase,casesForRun,clearHistory,createJob,draftKey,editCase,idFor,initialCases,initialLayout,initialSettings,isEditorSettings,isLayout,newRun,putResult,readCases,readDraft,readHistory,recordHistory,removeCase,runSummary,terminal,writeCases,writeDraft,
} from './arena-model'
import type { CaseState,RunKind,RunRecord,RunStatus,TestCase } from './arena-model'
import { ArenaGuideLinks,ArenaIcon,ArenaProblemPicker,CasePanel,HistoryPanel,ResultPanel } from './ArenaPanels'
import './arena.css'

const local=()=>{try{return window.localStorage}catch{return undefined}}
const isResultIndex=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<10
type ConsoleTab='cases'|'results'|'history'
function Workspace({id,title,initial,problem,sourcePath}:{id:string;title:string;initial:string;problem?:Problem;sourcePath?:string}){
 const navigate=useNavigate()
 const [layout,setLayout]=useSessionState('arena:layout',initialLayout,isLayout)
 const [settings,setSettings]=useSessionState('arena:editor-settings',initialSettings,isEditorSettings)
 const [tab,setTab]=useSessionState<ConsoleTab>(`arena:${id}:console`,'cases',(v):v is ConsoleTab=>v==='cases'||v==='results'||v==='history')
 const [selectedResult,setSelectedResult]=useSessionState(`arena:${id}:result-index`,0,isResultIndex)
 const [draft,setDraft]=useState(()=>readDraft(local(),id,initial))
 const [testState,setTestState]=useState(()=>readCases(local(),id,initialCases(problem,sourcePath)))
 const [history,setHistory]=useState(()=>readHistory(local(),id))
 const historyRef=useRef(history.value)
 const [viewed,setViewed]=useState<RunRecord|null>(()=>history.value[0]??null)
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[theme,setTheme]=useState(document.documentElement.dataset.theme)
 const [picker,setPicker]=useState(false),[showSettings,setShowSettings]=useState(false),[cursor,setCursor]=useState({lineNumber:1,column:1}),[copyStatus,setCopyStatus]=useState('')
 const worker=useRef<Worker|null>(null),timer=useRef<number|undefined>(undefined),currentRun=useRef<RunRecord|null>(null),pickerTrigger=useRef<HTMLButtonElement>(null)
 const commands=useRef<{run:()=>void;samples:()=>void}>({run:()=>{},samples:()=>{}})
 function cleanup(){window.clearTimeout(timer.current);worker.current?.terminate();worker.current=null}
 useEffect(()=>{
  // Leaving a workspace terminates the worker; a partial attempt can still be inspected later.
  return()=>{
   window.clearTimeout(timer.current);worker.current?.terminate();worker.current=null
   const run=currentRun.current;currentRun.current=null
   if(run&&!terminal(run.status))recordHistory(local(),id,{...run,status:'cancelled',message:'Execution stopped when you left the workspace.'},historyRef.current)
  }
 },[id])
 useEffect(()=>{const observer=new MutationObserver(()=>setTheme(document.documentElement.dataset.theme));observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});return()=>observer.disconnect()},[])
 useEffect(()=>{
  const sync=(event:StorageEvent)=>{
   if(event.key===draftKey(id))setDraft(previous=>event.newValue===previous.code?previous:{...previous,saved:false})
  }
  window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync)
 },[id])
 function updateDraft(value:string){setDraft({code:value,saved:writeDraft(local(),id,value)});setCopyStatus('')}
 function updateCases(next:CaseState){setTestState({value:next,saved:writeCases(local(),id,next)})}
 function patchCase(caseId:string,patch:Partial<Omit<TestCase,'id'>>){updateCases(editCase(testState.value,caseId,patch))}
 function sampleIntoCase(input:string,expected:string|null){patchCase(activeCase(testState.value).id,{input,expected});setTab('cases')}
 function useSample(index:number){const sample=problem?.samples[index];if(sample)sampleIntoCase(sample.input,sample.expected)}
 function guideInput(input:string){sampleIntoCase(input,problem?.samples.find(s=>s.input===input)?.expected??null)}
 function publish(run:RunRecord){currentRun.current=run;setViewed(run)}
 function complete(status:RunStatus,message='',diagnostics?:string){
  const active=currentRun.current
  if(!active)return
  const run:RunRecord={...active,status,message,diagnostics:diagnostics??active.diagnostics}
  cleanup();currentRun.current=null;setViewed(run);setBusy(false)
  const stored=recordHistory(local(),id,run,historyRef.current)
  historyRef.current=stored.value;setHistory(stored)
 }
 function stop(){complete('cancelled','Execution cancelled by you.')}
 function run(kind:RunKind){
  if(worker.current||currentRun.current)return
  const cases=casesForRun(kind,testState.value,problem).map((c,i)=>({...c,name:c.name.trim()||`Case ${i+1}`}))
  const job=createJob(draft.code,cases)
  setError('');setTab('results');setSelectedResult(0)
  const invalid=jobValidationError(job)
  if(invalid){setViewed(null);setError(invalid);return}
  const record=newRun(idFor('run'),Date.now(),kind,job.source,cases)
  publish(record);setBusy(true)
  let w:Worker
  try{w=new Worker(new URL('./compiler.worker.ts',import.meta.url),{type:'module'})}catch(e){complete('failed',String(e));return}
  worker.current=w
  const finish=(status:RunStatus,message='',diagnostics?:string)=>{if(worker.current===w)complete(status,message,diagnostics)}
  const deadline=(ms:number,message:string)=>{window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>finish('timed-out',message),ms)}
  deadline(COMPILE_TIMEOUT,'Compiler initialization or compilation exceeded 180 seconds.')
  w.onmessage=(event:MessageEvent<WorkerMessage>)=>{
   if(worker.current!==w||!currentRun.current)return
   const m=event.data,active=currentRun.current
   if(m.type==='phase'){
    if(m.phase==='running'){
     const index=m.index??0
     if(!Number.isInteger(index)||index<0||index>=active.cases.length){finish('failed','Invalid compiler case index.');return}
     publish({...active,status:'running',active:index,diagnostics:m.diagnostics??''});setSelectedResult(index)
     deadline(RUN_TIMEOUT,'Execution exceeded 5 seconds. The worker was terminated.')
    }
   }else if(m.type==='result'){publish(putResult(active,m.index,m.result,problem?.id))}
   else if(m.type==='done'){finish('finished','',m.diagnostics)}
   else if(m.type==='error'){finish(m.message==='Compilation failed'?'compile-error':'failed',m.message,m.diagnostics)}
  }
  w.onerror=e=>finish('failed',e.message||'Compiler worker failed. Check that compiler assets are prepared.')
  w.onmessageerror=()=>finish('failed','Invalid compiler worker response.')
  try{w.postMessage(job)}catch(e){finish('failed',e instanceof Error?e.message:String(e))}
 }
 // Monaco callbacks always use the current draft/cases, not values captured on editor mount.
 useEffect(()=>{commands.current={run:()=>run('custom'),samples:()=>problem?run('samples'):run('custom-all')}})
 const mount:OnMount=(editor,monaco)=>{
  editor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.Enter,()=>commands.current.run())
  editor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyMod.Shift|monaco.KeyCode.Enter,()=>commands.current.samples())
  editor.onDidChangeCursorPosition(e=>setCursor({lineNumber:e.position.lineNumber,column:e.position.column}))
 }
 function closePicker(){setPicker(false);window.requestAnimationFrame(()=>pickerTrigger.current?.focus({preventScroll:true}))}
 function choose(next:string){if(next!==id&&busy&&!window.confirm('Stop the running program and open another workspace?'))return;closePicker();if(next!==id)navigate(next==='playground'?'/playground':`/playground?problem=${next}`)}
 function restore(run:RunRecord){if(window.confirm('Replace the current draft with code from this run?'))updateDraft(run.source)}
 function remove(id:string){if(window.confirm('Delete this custom test case?'))updateCases(removeCase(testState.value,id))}
 function clear(){if(window.confirm('Clear local run history for this workspace?')){const saved=clearHistory(local(),id);historyRef.current=[];setHistory({value:[],saved})}}
 async function copyCode(){try{await navigator.clipboard.writeText(draft.code);setCopyStatus('Copied')}catch{setCopyStatus('Copy unavailable')}}
 const status=busy&&viewed?runSummary(viewed).status:error?'Invalid input':viewed?runSummary(viewed).status:'Ready'
 return <section className={`page arena-page arena-v2${layout.focus?' arena-focused':''}`}>
  <header className="arena-heading"><div className="arena-title"><div className="arena-context"><span>Coding Arena</span><span className="arena-context-divider">/</span><span>{problem?'Practice':sourcePath?'Source':'Playground'}</span></div><h1>{title}</h1></div>
   <div className="arena-heading-actions"><button ref={pickerTrigger} className="btn secondary arena-workspace-trigger" type="button" aria-haspopup="dialog" aria-expanded={picker} onClick={()=>setPicker(true)}><ArenaIcon name="search"/> Choose workspace <ArenaIcon name="chevron"/></button><button className="btn secondary arena-focus-toggle" type="button" aria-pressed={layout.focus} onClick={()=>setLayout(v=>({...v,focus:!v.focus}))}><ArenaIcon name="focus"/>{layout.focus?'Show navigation':'Focus mode'}</button></div>
  </header>
  <div className="arena-layout" style={{'--arena-left':`${layout.left}%`,'--arena-editor':`${layout.editor}%`} as CSSProperties}>
   <aside className="panel arena-side"><header className="arena-side-head"><div><strong>{problem?'Problem guide':sourcePath?'Source reference':'Workspace'}</strong><small>{problem?'Public practice':sourcePath?'Original C++':'Free playground'}</small></div><ArenaGuideLinks problem={problem}/></header>
    <RememberedRegion className="arena-guide-scroll" memoryKey={`arena:${id}:guide`}>{problem?<ProblemGuide key={problem.id} problem={problem} onInput={guideInput} busy={busy}/>:<div className="arena-playground-guide"><div className="arena-guide-symbol"><ArenaIcon name="code"/></div><h2>{sourcePath?'Original source':'Experiment with C++'}</h2><p>{sourcePath?`${sourcePath}. This code may require changes to compile under Clang/WASI.`:'Write a complete C++20 program with main() and provide its standard input in Test cases.'}</p><div className="arena-guide-feature"><strong>Run code</strong><p>Execute the selected custom case. Add more inputs to run a complete suite.</p></div><div className="arena-guide-feature"><strong>Expected output</strong><p>Optionally check your program against an expected result. Empty expected output is a valid check.</p></div><div className="arena-guide-feature"><strong>Execution environment</strong><p>Runs locally in your browser, with no host filesystem or network access.</p></div></div>}<p className="arena-guide-disclaimer">Public practice only. No hidden tests or trusted grading.</p></RememberedRegion>
   </aside>
   <Splitter axis="vertical" value={layout.left} onChange={left=>setLayout(v=>({...v,left}))}/>
   <div className="arena-main">
    <section className="panel arena-editor">
     <div className="arena-toolbar arena-editor-toolbar"><div className="arena-file"><ArenaIcon name="file"/><span>main.cpp</span><span className="arena-language">C++20</span></div><div className="arena-editor-actions">
      <button type="button" className="arena-icon-btn" aria-label="Editor settings" title="Editor settings" aria-expanded={showSettings} onClick={()=>setShowSettings(v=>!v)}><ArenaIcon name="settings"/></button>
      <button type="button" className="arena-icon-btn" aria-label="Copy code" title="Copy code" onClick={copyCode}><ArenaIcon name="copy"/></button>
      <button type="button" className="arena-icon-btn" disabled={busy} aria-label="Reset code" title="Reset code" onClick={()=>{if(window.confirm('Reset this saved draft to the starter code?'))updateDraft(initial)}}><ArenaIcon name="reset"/></button>
      {busy?<button type="button" className="btn secondary arena-stop" onClick={stop}><ArenaIcon name="stop"/> Stop</button>:<button type="button" className="btn secondary arena-run" title="Run selected custom case (Ctrl+Enter)" onClick={()=>run('custom')}><ArenaIcon name="play"/> Run code</button>}
      <button type="button" className="btn primary arena-check" disabled={busy} onClick={()=>run(problem?'samples':'custom-all')} title={problem?'Run public samples (Ctrl+Shift+Enter)':'Run all custom cases (Ctrl+Shift+Enter)'}><ArenaIcon name="check"/>{problem?'Run samples':'Run all'}</button>
     </div></div>
     {showSettings&&<div className="arena-editor-settings"><label>Font size <select aria-label="Editor font size" value={settings.fontSize} onChange={e=>setSettings(v=>({...v,fontSize:Number(e.target.value)}))}>{[12,13,14,15,16,17,18,19,20].map(n=><option key={n} value={n}>{n}</option>)}</select></label><label><input type="checkbox" checked={settings.wrap} onChange={e=>setSettings(v=>({...v,wrap:e.target.checked}))}/> Word wrap</label><button className="arena-icon-btn" aria-label="Close settings" onClick={()=>setShowSettings(false)}><ArenaIcon name="close"/></button></div>}
     <div className="arena-editor-host"><Editor height="100%" language="cpp" theme={theme==='light'?'vs':'vs-dark'} value={draft.code} onChange={v=>updateDraft(v??'')} onMount={mount} options={{automaticLayout:true,minimap:{enabled:false},fontSize:settings.fontSize,wordWrap:settings.wrap?'on':'off',scrollBeyondLastLine:false,tabSize:4,readOnly:busy,ariaLabel:'C++ source editor',padding:{top:10,bottom:10},renderLineHighlight:'line'}} loading={<p className="arena-pad">Loading editor…</p>}/></div>
     <footer className="arena-foot"><span className={draft.saved?'arena-draft-saved':'arena-warning'} role="status"><ArenaIcon name={draft.saved?'check':'file'}/>{draft.saved?'Draft saved locally':'Draft not saved — copy your code'}</span><span className="mono">{copyStatus||`Ln ${cursor.lineNumber}, Col ${cursor.column}`}</span></footer>
    </section>
    <Splitter axis="horizontal" value={layout.editor} onChange={editor=>setLayout(v=>({...v,editor}))}/>
    <section className="panel arena-console"><header className="arena-console-head"><div className="arena-console-tabs" role="group" aria-label="Console sections">{(['cases','results','history'] as const).map(t=><button key={t} type="button" className={tab===t?'is-current':''} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t==='cases'?'Test cases':t==='results'?'Results':'History'}{t==='history'&&history.value.length>0&&<span>{history.value.length}</span>}</button>)}</div><span className={`arena-console-status ${busy?'is-busy':''}`} role="status"><i/>{status}</span></header>
     <div className="arena-console-body" key={tab}>
      {tab==='cases'&&<CasePanel state={testState.value} busy={busy} problem={problem} saved={testState.saved} onSelect={active=>updateCases({...testState.value,active})} onEdit={patchCase} onAdd={()=>updateCases(addCase(testState.value))} onRemove={remove} onSample={useSample} onRunAll={()=>run('custom-all')}/>}
      {tab==='results'&&<ResultPanel run={viewed} selected={selectedResult} onSelect={setSelectedResult} busy={busy} error={error} stale={!!viewed&&viewed.source!==draft.code}/>}
      {tab==='history'&&<HistoryPanel history={history.value} saved={history.saved} busy={busy} onView={run=>{setViewed(run);setSelectedResult(0);setError('');setTab('results')}} onRestore={restore} onClear={clear}/>}
     </div>
    </section>
   </div>
  </div>
  {picker&&<ArenaProblemPicker current={id} onPick={choose} onClose={closePicker}/>}
 </section>
}
function Imported({source}:{source:string}){
 const {data,error}=useCatalog();const entry=data?.items.find(e=>e.id===source);const [state,setState]=useState<{code:string|null;error:boolean}>({code:null,error:false})
 useEffect(()=>{if(!entry)return;const ctrl=new AbortController();fetch(sourceUrl(entry.id),{signal:ctrl.signal}).then(async r=>{if(!r.ok||r.headers.get('content-type')?.includes('text/html'))throw Error('Missing source');return r.text()}).then(code=>{if(!ctrl.signal.aborted)setState({code,error:false})}).catch(()=>{if(!ctrl.signal.aborted)setState({code:null,error:true})});return()=>ctrl.abort()},[entry])
 if(error||state.error||(data&&!entry))return <section className="page"><p role="alert">Source unavailable. Generate the catalog or return to the library.</p><Link className="btn primary" to="/practice">Source library</Link></section>
 if(!entry||state.code===null)return <section className="page" role="status">Loading original source…</section>
 return <Workspace key={entry.id} id={entry.id} title={entry.title} initial={state.code} sourcePath={entry.path}/>
}
export default function CodingArena(){
 const [params]=useSearchParams()
 const source=params.get('source'),problemId=params.get('problem')
 const problem=problems.find(p=>p.id===problemId)
 if(source)return <Imported key={source} source={source}/>
 if(problemId!==null&&!problem)return <section className="page"><h1>Practice problem not found.</h1><p>The requested lesson is unavailable. Choose a practice problem or open the free playground.</p><div className="actions"><Link className="btn primary" to="/practice">Browse practice</Link><Link className="btn secondary" to="/playground">Free playground</Link></div></section>
 return <Workspace key={problem?.id??'playground'} id={problem?.id??'playground'} title={problem?.title??'C++ playground'} initial={problem?.starter??playground} problem={problem}/>
}
