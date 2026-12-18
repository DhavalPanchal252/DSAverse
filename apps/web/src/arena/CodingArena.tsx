import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import type { CSSProperties } from 'react'
import { Splitter } from './Splitter'
import Editor from '@monaco-editor/react'
import './editor'
import { playground, problems, matchesProblemOutput } from './problems'
import type { Problem } from './problems'
import { ProblemGuide } from './ProblemGuide'
import { COMPILE_TIMEOUT, RUN_TIMEOUT, jobValidationError } from './protocol'
import type { Execution, WorkerMessage } from './protocol'
import { sourceUrl, useCatalog } from '../catalog'
import './arena.css'

function getSaved(key:string,fallback:string){try{return localStorage.getItem(key)??fallback}catch{return fallback}}
function save(key:string,value:string){try{localStorage.setItem(key,value)}catch{/* storage unavailable */}}
function Workspace({id,title,initial,problem,sourcePath}:{id:string;title:string;initial:string;problem?:Problem;sourcePath?:string}){
 const [left,setLeft]=useState(38),[editorHeight,setEditorHeight]=useState(60),[focus,setFocus]=useState(false)
 const navigate=useNavigate();
 const key=`dsaverse-arena-v1:${id}`
 const [code,setCode]=useState(()=>getSaved(key,initial)),[input,setInput]=useState(problem?.samples[0].input??(sourcePath?'':'2 3\n'))
 const [status,setStatus]=useState('Ready'),[busy,setBusy]=useState(false),[results,setResults]=useState<Execution[]>([]),[diagnostics,setDiagnostics]=useState(''),[error,setError]=useState(''),[mode,setMode]=useState<'custom'|'samples'>('custom'),[theme,setTheme]=useState(document.documentElement.dataset.theme)
 const worker=useRef<Worker|null>(null),timer=useRef<number|undefined>(undefined)
 function cleanup(){window.clearTimeout(timer.current);worker.current?.terminate();worker.current=null}
 useEffect(()=>()=>{window.clearTimeout(timer.current);worker.current?.terminate();worker.current=null},[])
 useEffect(()=>{const observer=new MutationObserver(()=>setTheme(document.documentElement.dataset.theme));observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});return()=>observer.disconnect()},[])
 function stop(){cleanup();setBusy(false);setStatus('Cancelled');setError('Execution cancelled by you.')}
 function run(kind:'custom'|'samples'){
  if(worker.current)return
  setResults([]);setDiagnostics('');setError('');setMode(kind)
  const job={source:code,inputs:kind==='samples'&&problem?problem.samples.map(s=>s.input):[input]}
  const invalid=jobValidationError(job)
  if(invalid){setBusy(false);setStatus('Invalid input');setError(invalid);return}
  setBusy(true);setStatus('Loading compiler / compiling…')
  let w:Worker
  try{w=new Worker(new URL('./compiler.worker.ts',import.meta.url),{type:'module'})}catch(e){setBusy(false);setStatus('Failed');setError(String(e));return}
  worker.current=w
  const finish=(label:string,message='')=>{if(worker.current!==w)return;cleanup();setBusy(false);setStatus(label);if(message)setError(message)}
  const deadline=(ms:number,label:string)=>{window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>finish('Timed out',label),ms)}
  deadline(COMPILE_TIMEOUT,'Compiler initialization or compilation exceeded 180 seconds.')
  w.onmessage=(event:MessageEvent<WorkerMessage>)=>{if(worker.current!==w)return;const m=event.data
   if(m.type==='phase'){if(m.phase==='running'){setStatus(`Running case ${(m.index??0)+1}…`);setDiagnostics(m.diagnostics??'');deadline(RUN_TIMEOUT,'Execution exceeded 5 seconds. The worker was terminated.')}else setStatus('Loading compiler / compiling…')}
   else if(m.type==='result')setResults(old=>{const next=[...old];next[m.index]=m.result;return next})
   else if(m.type==='done'){setDiagnostics(m.diagnostics);finish('Finished')}
   else if(m.type==='error'){setDiagnostics(m.diagnostics??'');finish('Failed',m.message)}
  }
  w.onerror=e=>finish('Failed',e.message||'Compiler worker failed. Check that the compiler assets are prepared.')
  w.onmessageerror=()=>finish('Failed','Invalid compiler worker response.')
  try{w.postMessage(job)}catch(e){finish('Failed',e instanceof Error?e.message:String(e))}
 }
 function update(value:string){setCode(value);save(key,value)}
 const passed=mode==='samples'&&problem?results.filter((r,i)=>!r.error&&r.exitCode===0&&matchesProblemOutput(r.stdout,problem.samples[i].expected,problem.id)).length:0
 return <section className={`page arena-page${focus?' arena-focused':''}`}><div className="arena-heading"><div><h1>{title}</h1><p className="muted">C++20 · Browser execution · Public practice</p></div><button className="btn secondary arena-focus-toggle" type="button" aria-pressed={focus} onClick={()=>setFocus(v=>!v)}>{focus?'Show navigation':'Focus mode'}</button></div><div className="arena-layout" style={{'--arena-left':`${left}%`,'--arena-editor':`${editorHeight}%`} as CSSProperties}><aside className="panel arena-side"><label htmlFor="arena-workspace">Workspace</label><select id="arena-workspace" className="arena-picker" value={sourcePath?'source':id} onChange={e=>navigate(e.target.value==='playground'?'/playground':`/playground?problem=${e.target.value}`)}><option value="playground">Free playground</option>{sourcePath&&<option value="source">{title}</option>}{problems.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select><Link className="textlink" to="/practice">Browse practice library →</Link><div className="arena-rule"/>{problem?<ProblemGuide key={problem.id} problem={problem} onInput={setInput} busy={busy}/>:<p>{sourcePath?`Original source: ${sourcePath}. This code may require changes to compile under Clang/WASI.`:'Write a complete C++ program with main(). Provide all standard input before running.'}</p>}<p className="muted">Public practice only. No trusted grading or hidden tests.</p></aside><Splitter axis="vertical" value={left} onChange={setLeft}/><div className="arena-main"><section className="panel arena-editor"><div className="arena-toolbar"><span className="mono">main.cpp · C++20</span><div className="actions"><button className="btn secondary" disabled={busy} onClick={()=>{if(window.confirm('Reset this saved draft?'))update(initial)}}>Reset code</button>{busy?<button className="btn secondary" onClick={stop}>Stop</button>:<button className="btn primary" onClick={()=>run('custom')}>Run code</button>}{problem&&<button className="btn primary" disabled={busy} onClick={()=>run('samples')}>Run samples</button>}</div></div><div className="arena-editor-host"><Editor height="100%" language="cpp" theme={theme==='light'?'vs':'vs-dark'} value={code} onChange={v=>update(v??'')} options={{automaticLayout:true,minimap:{enabled:false},fontSize:14,scrollBeyondLastLine:false,tabSize:4,readOnly:busy,ariaLabel:'C++ source editor'}} loading={<p className="arena-pad">Loading editor…</p>}/></div><div className="arena-foot muted">Draft saved locally when browser storage is available. First compiler load can be large.</div></section><Splitter axis="horizontal" value={editorHeight} onChange={setEditorHeight}/><section className="panel arena-console"><div className="arena-toolbar"><strong>Input / output</strong><span role="status" className="mono">{status}</span></div><div className="arena-pad"><label htmlFor="arena-input">Standard input (stdin)</label><textarea id="arena-input" value={input} disabled={busy} onChange={e=>setInput(e.target.value)} rows={4}/>{error&&<p className="error" role="alert">{error}</p>}{diagnostics&&<><h3>Compiler diagnostics</h3><pre>{diagnostics}</pre></>}{mode==='samples'&&problem&&results.length>0&&<h3>{passed} / {problem.samples.length} public samples passed</h3>}{results.map((r,i)=>{const expected=mode==='samples'?problem?.samples[i].expected:undefined;const ok=!r.error&&r.exitCode===0&&(expected===undefined||matchesProblemOutput(r.stdout,expected,problem?.id));return <div key={i} className="arena-result"><h3>{expected===undefined?'Program output':`Sample ${i+1}`} · {ok?(expected===undefined?'Completed':'Passed'):'Failed'}</h3><small>{r.ms} ms · Exit: {r.exitCode??'unknown'}</small><pre>{r.stdout||'(no output)'}</pre>{expected!==undefined&&<><small>Expected output</small><pre>{expected}</pre></>}{r.stderr&&<><strong>stderr</strong><pre>{r.stderr}</pre></>}{r.error&&<p className="error">{r.error}</p>}</div>})}{!results.length&&!error&&!busy&&<p className="muted">Run your program to see the result.</p>}</div></section></div></div></section>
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
