import { useEffect, useMemo, useRef, useState } from 'react'
import type { Dispatch, KeyboardEvent, SetStateAction } from 'react'
import { Link, useSearchParams } from 'react-router'
import { buildTrace, specs } from './engine'
import type { Frame, Spec, Trace } from './engine'
import {
 binaryInterval, clampStep, compareSorting, filterStudioSpecs, framePhase, groupName,
 initialStudioState, makeSortingInput, operationLabel, selectStudioSpec, sortingSpecs,
 studioGroups, studioPresets, studioSpeeds, validStudioState, writeLabel,
} from './studio-model'
import type { StudioState } from './studio-model'
import { AdvancedDiagram, SortingDiagram } from './AdvancedDiagram'
import { studioLessonLinks } from './studio-links'
import { useSessionState } from '../navigation/useSessionState'
import './lab.css'

type IconName='search'|'chevron'|'compare'|'close'|'play'|'pause'|'reset'|'prev'|'next'|'finish'|'shuffle'|'book'|'code'|'arrow'|'check'
function Icon({name}:{name:IconName}){
 const paths:Record<IconName,string>={
  search:'M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15 M16 16l5 5',
  chevron:'m7 10 5 5 5-5',compare:'M4 18V9 M8 18V4 M12 18v-6 M16 18V7 M20 18v-4',
  close:'m6 6 12 12M18 6 6 18',play:'M8 5l12 7-12 7z',pause:'M9 5v14M16 5v14',
  reset:'M3 11a9 9 0 1 1 2.5 6.3M3 4v7h7',prev:'M18 5 8 12l10 7z M5 5v14',
  next:'M6 5l10 7-10 7z M19 5v14',finish:'m6 5 10 7-10 7zM19 5v14',
  shuffle:'M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 4-3 5-5m1-3c2-3 4-4 6-4h3m-4-4 4 4-4 4',
  book:'M12 6c-3-3-6-3-9-2v15c3-1 6-1 9 2m0-15c3-3 6-3 9-2v15c-3-1-6-1-9 2m0-15v15',
  code:'m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18',arrow:'M5 12h14m-6-6 6 6-6 6',check:'m5 12 4 4L19 6',
 }
 return <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}
const cellClass=(frame:Frame,i:number)=>frame.active.includes(i)?'is-active':frame.done.includes(i)?'is-done':''
const formatValue=(value:unknown)=>value===null?'empty':String(value)

function AlgorithmPicker({current,onPick,onClose}:{current:string|null;onPick:(id:string)=>void;onClose:()=>void}){
 const [filter,setFilter]=useState('')
 const dialog=useRef<HTMLDialogElement>(null),search=useRef<HTMLInputElement>(null)
 const filtered=filterStudioSpecs(filter)
 useEffect(()=>{
  const node=dialog.current
  if(!node)return
  node.showModal();search.current?.focus()
  return()=>{if(node.open)node.close()}
 },[])
 return <dialog ref={dialog} className="studio-picker" aria-labelledby="studio-picker-title" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
  <div className="studio-picker-head"><div><h2 id="studio-picker-title">Choose an algorithm</h2><p>{specs.length} interactive traces</p></div><button className="studio-icon-button" type="button" aria-label="Close algorithm picker" onClick={onClose}><Icon name="close"/></button></div>
  <div className="studio-picker-search"><Icon name="search"/><input ref={search} type="search" value={filter} onChange={e=>setFilter(e.target.value)} aria-label="Find algorithm" placeholder="Search algorithms or topics…" onKeyDown={e=>{if(e.key==='Enter'&&filter.trim()&&filtered.length){e.preventDefault();onPick(filtered[0].id)}}}/></div>
  <div className="studio-picker-list">
   {studioGroups.map(([topic,label])=>{
    const items=filtered.filter(s=>s.topic===topic)
    return items.length>0?<section className="studio-picker-group" key={topic}><h3>{label}</h3><div>{items.map(s=><button type="button" key={s.id} className={s.id===current?'is-current':''} aria-current={s.id===current?'true':undefined} onClick={()=>onPick(s.id)}><span><strong>{s.name}</strong><small>{s.description}</small></span>{s.id===current?<Icon name="check"/>:<Icon name="arrow"/>}</button>)}</div></section>:null
   })}
   {!filtered.length&&<div className="studio-empty"><strong>No algorithms found</strong><span>Try a different name or topic.</span><button className="btn secondary" type="button" onClick={()=>setFilter('')}>Clear search</button></div>}
  </div>
 </dialog>
}

function Bars({frame,trace}:{frame:Frame;trace:Trace}){
 const initial=trace.frames[0].cells
 const signed=initial.some(v=>Number(v)<0)
 const max=Math.max(1,...initial.map(v=>Math.abs(Number(v))))
 return <div className={`studio-bars ${signed?'is-signed':''}`} role="img" aria-label={`Array: ${frame.cells.join(', ')}`}>
  {frame.cells.map((value,i)=>{
   const v=Number(value),height=Math.abs(v)/max*(signed?41:86)
   return <div className="studio-bar-column" key={i}>
    <div className="studio-bar-track">
     <div className={`studio-bar ${cellClass(frame,i)} ${v<0?'is-negative':''} ${v===0?'is-zero':''}`} style={{height:`${Math.max(.8,height)}%`}}><b>{value}</b></div>
    </div><span className="studio-index">{i}</span>
   </div>
  })}
 </div>
}
function Network({trace,frame,spec}:{trace:Trace;frame:Frame;spec:Spec}){
 const tree=trace.kind==='tree',n=frame.cells.length
 const points=frame.cells.map((_,i)=>{
  if(tree){const level=Math.floor(Math.log2(i+1));return {x:30+580*((i-(2**level-1)+.5)/2**level),y:44+level*77}}
  const angle=-Math.PI/2+2*Math.PI*i/n
  return n===1?{x:320,y:160}:{x:320+210*Math.cos(angle),y:156+108*Math.sin(angle)}
 })
 const edges=tree?points.slice(1).map((_,i)=>({u:Math.floor(i/2),v:i+1,w:0})):trace.graph?.edges??[]
 return <svg className="studio-network" viewBox="0 0 640 320" role="img" aria-label={`${spec.name}: ${frame.message}`}>
  {edges.map(({u,v,w})=>{
   const p=points[u],q=points[v],active=frame.active.includes(u)&&frame.active.includes(v)
   return <g key={`${u}-${v}`}><line x1={p.x} y1={p.y} x2={q.x} y2={q.y} className={active?'studio-edge is-active':'studio-edge'}/>{spec.id==='dijkstra'&&<text x={(p.x+q.x)/2} y={(p.y+q.y)/2-5} className="studio-edge-label">{w}</text>}</g>
  })}
  {points.map((p,i)=><g key={i}><circle cx={p.x} cy={p.y} r={tree?21:23} className={`studio-node ${cellClass(frame,i)}`}/><text x={p.x} y={p.y+5} className="studio-node-label">{tree?frame.cells[i]:i}</text>{spec.id==='dijkstra'&&<text x={p.x} y={p.y+37} className="studio-distance">d={frame.cells[i]}</text>}</g>)}
 </svg>
}
function BinaryCells({frame}:{frame:Frame}){
 const {low,mid,high}=frame.variables
 return <div className="studio-linear-scroll" tabIndex={0} aria-label="Binary search array">
  <div className="studio-linear studio-binary">
   {frame.cells.map((value,i)=>{
    const markers=[low===i?'low':'',mid===i?'mid':'',high===i?'high':''].filter(Boolean)
    return <div key={i} className={`studio-cell-wrap ${binaryInterval(frame,i)==='excluded'?'is-excluded':''}`}><span className="studio-pointer">{markers.join(' / ')}</span><div className={`studio-cell ${cellClass(frame,i)}`}>{value}</div><span className="studio-index">{i}</span></div>
   })}
  </div>
 </div>
}
function StackCells({frame,call}:{frame:Frame;call:boolean}){
 return <div className="studio-stack-scroll" tabIndex={0} aria-label={call?'Call stack':'Stack, top first'}>
  <div className="studio-stack">
   {frame.cells.map((value,i)=>({value,i})).reverse().map(({value,i},position)=><div key={i} className="studio-stack-row"><div className={`studio-cell ${cellClass(frame,i)}`}>{value}</div><span>{position===0?(call?'current call':'top'):call?`frame ${i+1}`:`index ${i}`}</span></div>)}
  </div>
 </div>
}
function StructureCells({frame,spec,trace}:{frame:Frame;spec:Spec;trace:Trace}){
 if(!frame.cells.length)return <div className="studio-empty-structure"><div className="studio-empty-symbol" aria-hidden="true">∅</div><strong>{trace.kind==='call'?'No active calls':'Empty structure'}</strong><span>{trace.kind==='call'?'The call stack has no frames at this step.':'There are no elements at this step.'}</span></div>
 if(spec.id==='stack'||trace.kind==='call')return <StackCells frame={frame} call={trace.kind==='call'}/>
 if(spec.id==='binary')return <BinaryCells frame={frame}/>
 if(trace.kind==='dp')return <div className="studio-dp" aria-label="Dynamic programming table">{frame.cells.map((value,i)=><div className="studio-cell-wrap" key={i}><div className={`studio-cell ${cellClass(frame,i)}`}>{value}</div><span className="studio-index">dp[{i}]</span></div>)}</div>
 return <div className="studio-linear-scroll" tabIndex={0} aria-label={spec.id==='list'?'Linked list from head to null':'Queue from front to back'}>
  <div className="studio-linear">
   {frame.cells.map((value,i)=><div className="studio-linked-unit" key={i}><div className="studio-cell-wrap"><span className="studio-pointer">{spec.id==='list'?(i===0?'head':''):i===0&&frame.cells.length===1?'front / back':i===0?'front':i===frame.cells.length-1?'back':''}</span><div className={`studio-cell ${cellClass(frame,i)}`}>{value}</div><span className="studio-index">{i}</span></div>{spec.id==='list'&&<span className="studio-connector" aria-hidden="true">{i===frame.cells.length-1?'→ ∅':'→'}</span>}</div>)}
  </div>
 </div>
}
function Diagram({spec,trace,frame,compact=false}:{spec:Spec;trace:Trace;frame:Frame;compact?:boolean}){
 if(trace.kind==='tree'||trace.kind==='graph')return <Network spec={spec} trace={trace} frame={frame}/>
 if(spec.topic==='sorting'){const bars=<Bars frame={frame} trace={trace}/>;return !compact&&['merge','quick'].includes(spec.id)?<SortingDiagram frame={frame}>{bars}</SortingDiagram>:bars}
 if(['window','backtrack','board','heap','matrix'].includes(trace.kind))return <AdvancedDiagram frame={frame}/>
 return <StructureCells frame={frame} spec={spec} trace={trace}/>
}
function Legend({spec}:{spec:Spec}){
 if(['n-queens','knapsack','lcs'].includes(spec.id))return null
 if(['two-pointers','sliding-max','subset-sums','min-heap'].includes(spec.id))return <div className="studio-legend" aria-label="Visualization legend"><span><i className="studio-key is-active"/>{spec.id==='subset-sums'?'Decision':'Active'}</span>{spec.id!=='min-heap'&&<><span><i className="studio-key is-done"/>{spec.id==='subset-sums'?'Chosen':spec.id==='sliding-max'?'Maximum':'Found pair'}</span><span><i className="studio-key is-excluded"/>{spec.id==='subset-sums'?'Skipped':'Outside interval'}</span></>}</div>
 return <div className="studio-legend" aria-label="Visualization legend"><span><i className="studio-key is-active"/>Active</span><span><i className="studio-key is-done"/>{spec.topic==='sorting'?'Sorted':spec.id==='binary'?'Found':spec.topic==='graphs'||spec.topic==='binary-trees'?'Visited':'Completed'}</span><span><i className="studio-key"/>{spec.id==='binary'?'Candidate':'Remaining'}</span>{spec.id==='binary'&&<span><i className="studio-key is-excluded"/>Excluded</span>}</div>
}

function usePlayback(state:StudioState,setState:Dispatch<SetStateAction<StudioState>>,max:number){
 const [playing,setPlaying]=useState(false)
 const step=clampStep(state.step,max),finished=step>=max
 useEffect(()=>{
  if(!playing||finished)return
  const timer=window.setTimeout(()=>setState(s=>({...s,step:clampStep(s.step+1,max)})),state.speed)
  return()=>window.clearTimeout(timer)
 },[playing,finished,step,state.speed,max,setState])
 function seek(n:number){setPlaying(false);setState(s=>({...s,step:clampStep(n,max)}))}
 function toggle(){if(finished){setState(s=>({...s,step:0}));setPlaying(true)}else setPlaying(p=>!p)}
 function setSpeed(speed:number){setState(s=>({...s,speed}))}
 return {step,max,finished,playing:playing&&!finished,seek,toggle,setSpeed,pause:()=>setPlaying(false)}
}
type PlaybackState=ReturnType<typeof usePlayback>
function keyboardPlayback(event:KeyboardEvent<HTMLElement>,p:PlaybackState){
 if(event.target!==event.currentTarget)return
 if(event.key==='ArrowLeft'){event.preventDefault();p.seek(p.step-1)}
 else if(event.key==='ArrowRight'){event.preventDefault();p.seek(p.step+1)}
 else if(event.key===' '){event.preventDefault();p.toggle()}
}
function Playback({p,speed,comparison=false}:{p:PlaybackState;speed:number;comparison?:boolean}){
 return <div className="studio-playback">
  <div className="studio-scrub-label"><span>{comparison?'Shared step':'Trace step'} <strong className="mono">{p.step} / {p.max}</strong></span><span className="mono">{p.max?Math.round(p.step/p.max*100):100}%</span></div>
  <input className="studio-scrubber" type="range" min={0} max={p.max} value={p.step} onChange={e=>p.seek(Number(e.target.value))} aria-label={comparison?'Shared trace step':'Trace step'} aria-valuetext={`Step ${p.step} of ${p.max}`}/>
  <div className="studio-playback-row"><div className="studio-transport">
   <button type="button" className="studio-icon-button" aria-label="Reset trace" title="Reset trace" onClick={()=>p.seek(0)} disabled={p.step===0&&!p.playing}><Icon name="reset"/></button>
   <button type="button" className="studio-icon-button" aria-label="Previous step" title="Previous step" disabled={p.step===0} onClick={()=>p.seek(p.step-1)}><Icon name="prev"/></button>
   <button type="button" className="btn primary studio-play" onClick={p.toggle}><Icon name={p.playing?'pause':p.finished?'reset':'play'}/>{p.finished?'Replay':p.playing?'Pause':'Play'}</button>
   <button type="button" className="studio-icon-button" aria-label="Next step" title="Next step" disabled={p.finished} onClick={()=>p.seek(p.step+1)}><Icon name="next"/></button>
   <button type="button" className="studio-icon-button" aria-label="Go to final step" title="Go to final step" disabled={p.finished} onClick={()=>p.seek(p.max)}><Icon name="finish"/></button>
  </div><label className="studio-speed"><span>Speed</span><select value={speed} onChange={e=>p.setSpeed(Number(e.target.value))} aria-label="Playback speed">{studioSpeeds.map(s=><option key={s.ms} value={s.ms}>{s.label}</option>)}</select></label></div>
 </div>
}
function InputPanel({spec,state,setDraft,apply,error,comparison=false}:{spec:Spec;state:StudioState;setDraft:(draft:string)=>void;apply:(value:string)=>void;error:string;comparison?:boolean}){
 const presets=studioPresets(spec)
 return <form className="studio-input" onSubmit={e=>{e.preventDefault();apply(state.draft)}}>
  <div className="studio-input-top"><label htmlFor={comparison?'studio-battle-input':'studio-input'}>{comparison?'Shared array input':'Custom input'}</label>{state.draft!==state.applied&&<span className="studio-pending">Unapplied changes</span>}</div>
  <div className="studio-input-row"><input id={comparison?'studio-battle-input':'studio-input'} maxLength={400} value={state.draft} onChange={e=>setDraft(e.target.value)} aria-invalid={!!error} aria-describedby={error?'studio-input-error studio-input-hint':'studio-input-hint'} spellCheck={false}/><button type="submit" className="btn primary">{comparison?'Compare':'Apply input'}</button><select className="studio-preset-select" value="" aria-label="Load input preset" onChange={e=>{const preset=presets[Number(e.target.value)];if(e.target.value!==''&&preset)apply(preset.value)}}><option value="" disabled>Examples</option>{presets.map((preset,i)=><option key={preset.label} value={i}>{preset.label}</option>)}</select>{spec.topic==='sorting'&&<button type="button" className="studio-icon-button studio-shuffle" title="Generate a new random array" aria-label="Generate random array" onClick={()=>apply(makeSortingInput())}><Icon name="shuffle"/></button>}</div>
  <small id="studio-input-hint">{spec.hint}</small>
  {error&&<p id="studio-input-error" className="studio-input-error" role="alert">{error} The previous trace is preserved.</p>}
 </form>
}
function Metrics({spec,trace,frame}:{spec:Spec;trace:Trace;frame:Frame}){
 const size=trace.kind==='graph'?'Vertices':trace.kind==='tree'?'Nodes':trace.kind==='call'?'Call depth':trace.kind==='linear'?'Size':trace.kind==='dp'||trace.kind==='matrix'?'Table cells':trace.kind==='board'?'Board squares':trace.kind==='heap'?'Heap size':'Elements'
 return <dl className="studio-metrics"><div><dt>{operationLabel(spec)}</dt><dd>{frame.operations}</dd></div><div><dt>{writeLabel(spec)}</dt><dd>{frame.writes}</dd></div><div><dt>{size}</dt><dd>{frame.cells.length}</dd></div></dl>
}
function Timeline({trace,p}:{trace:Trace;p:PlaybackState}){
 const list=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const el=list.current,active=el?.querySelector('button[aria-current="step"]')
  if(!el||!active)return
  const outer=el.getBoundingClientRect(),inner=active.getBoundingClientRect()
  if(inner.top<outer.top)el.scrollTop-=outer.top-inner.top
  else if(inner.bottom>outer.bottom)el.scrollTop+=inner.bottom-outer.bottom
 },[p.step,trace])
 return <section className="studio-panel studio-timeline"><header><h3>Execution timeline</h3><span className="mono">{trace.frames.length} frames</span></header><div ref={list} className="studio-timeline-list" aria-label="Trace steps">{trace.frames.map((f,i)=><button key={i} type="button" className={i===p.step?'is-current':''} aria-current={i===p.step?'step':undefined} onClick={()=>p.seek(i)}><span className="mono studio-frame-index">{String(i).padStart(2,'0')}</span><span>{f.message}</span><span className="studio-frame-line">Line {f.line+1}</span></button>)}</div></section>
}
function Inspector({spec,frame,step}:{spec:Spec;frame:Frame;step:number}){
 const related=studioLessonLinks[spec.id]
 return <aside className="studio-inspector" aria-label="Execution inspector">
  <section className="studio-panel studio-code-panel"><header><div><h3>Pseudocode</h3><p>Follows the current trace step.</p></div><span className="studio-line-label mono">L{frame.line+1}</span></header>
   <ol className="studio-code">{spec.code.map((line,i)=><li key={i} className={frame.line===i?'is-current':''} aria-current={frame.line===i?'step':undefined}><span className="studio-line-number">{String(i+1).padStart(2,'0')}</span><code>{line}</code></li>)}</ol>
  </section>
  <section className="studio-panel studio-vars-panel"><header><h3>Live variables</h3><span className="mono studio-inspector-step">Step {step}</span></header><dl className="studio-variables">{Object.entries(frame.variables).map(([name,value])=><div key={name}><dt>{name}</dt><dd>{formatValue(value)}</dd></div>)}</dl>{frame.aux&&['fib','dijkstra','factorial'].includes(spec.id)&&<p className="studio-aux">{frame.aux}</p>}</section>
  <section className="studio-panel studio-related"><header><h3>Continue learning</h3></header>
   {related&&<><Link to={`/problem/${related.id}`} className="studio-resource"><Icon name="book"/><span><small>Related lesson</small><strong>{related.title}</strong></span><Icon name="arrow"/></Link><Link to={`/playground?problem=${related.id}`} className="studio-resource"><Icon name="code"/><span><small>Practice</small><strong>Open related problem in Arena</strong></span><Icon name="arrow"/></Link></>}
   <Link to={`/learn/${spec.topic}`} className="studio-module-link">View module <Icon name="arrow"/></Link>
   <p>Curated trace, not a debugger for submitted C++.</p>
  </section>
 </aside>
}
function Player({spec}:{spec:Spec}){
 const [state,setState]=useSessionState(`studio:trace:${spec.id}`,initialStudioState(spec.input),(v):v is StudioState=>validStudioState(spec.id,v))
 const [error,setError]=useState('')
 const trace=useMemo(()=>buildTrace(spec.id,state.applied),[spec.id,state.applied])
 const p=usePlayback(state,setState,trace.frames.length-1),frame=trace.frames[p.step]
 function apply(value:string){
  try{buildTrace(spec.id,value);p.pause();setState(s=>({...s,draft:value,applied:value,step:0}));setError('')}
  catch(e){p.pause();setError(e instanceof Error?e.message:'Invalid input.')}
 }
 return <div className="studio-workspace">
  <div className="studio-primary">
   <section className="studio-panel studio-stage">
    <header className="studio-stage-heading"><div><span className="studio-topic">{groupName(spec.topic)}</span><h2>{spec.name}</h2><p>{spec.description}</p></div><span className="studio-complexity mono">{spec.complexity}</span></header>
    <InputPanel spec={spec} state={state} setDraft={draft=>{setState(s=>({...s,draft}));setError('')}} apply={apply} error={error}/>
    <div className="studio-viewport-header"><div><span className={`studio-status-dot ${p.finished?'is-complete':p.playing?'is-playing':''}`}/><strong>{p.playing?'Playing':framePhase(frame,p.step,p.max)}</strong></div><Legend spec={spec}/></div>
    <div className="studio-canvas" tabIndex={0} role="region" aria-label="Visualization canvas. Press Space to play or pause, and arrow keys to step." onKeyDown={e=>keyboardPlayback(e,p)}><Diagram spec={spec} trace={trace} frame={frame}/></div>
    <div className="studio-step-message" aria-live={p.playing?'off':'polite'}><span className="studio-frame-tag mono">STEP {String(p.step).padStart(2,'0')}</span><span>{frame.message}</span></div>
    {frame.result!==undefined&&<div className="studio-result"><Icon name="check"/><div><strong>Result</strong><span className="mono studio-result-value" tabIndex={frame.result.length>140?0:undefined}>{frame.result}</span></div></div>}
    <Playback p={p} speed={state.speed}/>
    <Metrics spec={spec} trace={trace} frame={frame}/>
   </section>
   <Timeline trace={trace} p={p}/>
  </div>
  <Inspector spec={spec} frame={frame} step={p.step}/>
 </div>
}
function Battle(){
 const spec=sortingSpecs[0]
 const [state,setState]=useSessionState('studio:comparison',initialStudioState(spec.input),(v):v is StudioState=>validStudioState('battle',v))
 const [error,setError]=useState('')
 const traces=useMemo(()=>compareSorting(state.applied),[state.applied])
 const max=Math.max(...traces.map(t=>t.trace.frames.length-1)),p=usePlayback(state,setState,max)
 function apply(value:string){
  try{compareSorting(value);p.pause();setState(s=>({...s,draft:value,applied:value,step:0}));setError('')}
  catch(e){p.pause();setError(e instanceof Error?e.message:'Invalid input.')}
 }
 return <div className="studio-battle">
  <section className="studio-panel studio-battle-controls"><header className="studio-stage-heading"><div><span className="studio-topic">Sorting</span><h2>Compare sorting strategies</h2><p>Run the same input through {sortingSpecs.length} algorithms at a shared trace step.</p></div></header><InputPanel spec={spec} state={state} comparison setDraft={draft=>{setState(s=>({...s,draft}));setError('')}} apply={apply} error={error}/><Playback p={p} speed={state.speed} comparison/></section>
  <div className="studio-comparison-grid">{traces.map(({spec,trace})=>{
   const step=Math.min(p.step,trace.frames.length-1),frame=trace.frames[step],finished=step===trace.frames.length-1
   return <article className="studio-panel studio-comparison-card" key={spec.id}><header><div><h3>{spec.name}</h3><p className="mono">{spec.complexity}</p></div><span className={`studio-comparison-status ${finished?'is-complete':''}`}>{finished?'Complete':`Step ${step}/${trace.frames.length-1}`}</span></header><div className="studio-canvas studio-mini-canvas"><Diagram spec={spec} trace={trace} frame={frame} compact/></div><p className="studio-comparison-message">{frame.message}</p><Metrics spec={spec} trace={trace} frame={frame}/></article>
  })}</div>
  <section className="studio-panel studio-comparison-results"><header><div><h3>Final operation counts</h3><p>Computed from the complete traces for this input, not elapsed time. Steps describe different operations across algorithms.</p></div><Legend spec={spec}/></header><div className="studio-comparison-table-wrap"><table><thead><tr><th>Algorithm</th><th>Comparisons</th><th>Array writes</th><th>Result</th></tr></thead><tbody>{traces.map(({spec,trace})=>{const f=trace.frames.at(-1)!;return <tr key={spec.id}><th scope="row">{spec.name}</th><td className="mono">{f.operations}</td><td className="mono">{f.writes}</td><td className="mono">{f.result}</td></tr>})}</tbody></table></div></section>
 </div>
}
export default function AlgorithmLab(){
 const [params,setParams]=useSearchParams(),mode=params.get('algorithm'),topic=params.get('topic')
 const spec=selectStudioSpec(mode,topic),battle=mode==='battle'
 const [picker,setPicker]=useState(false),trigger=useRef<HTMLButtonElement>(null)
 useEffect(()=>{const original=document.title;document.title='Algorithm Studio | DSAverse';return()=>{document.title=original}},[])
 function closePicker(){setPicker(false);window.requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true}))}
 function pick(id:string){setParams({algorithm:id});closePicker()}
 return <section className="page studio-page">
  <header className="studio-page-heading"><div><h1>Algorithm Studio</h1><p>Explore {specs.length} algorithms through interactive, step-by-step traces.</p></div><div className="studio-heading-actions"><button ref={trigger} className="btn secondary studio-picker-trigger" type="button" aria-haspopup="dialog" aria-label={battle?'Choose algorithm':'Choose algorithm: '+spec.name} aria-expanded={picker} onClick={()=>setPicker(true)}><Icon name="search"/><span>{battle?'Choose algorithm':spec.name}</span><Icon name="chevron"/></button><button type="button" className="btn secondary studio-compare-button" aria-pressed={battle} onClick={()=>setParams({algorithm:battle?spec.id:'battle'})}><Icon name="compare"/>{battle?'Exit comparison':'Compare sorting'}</button></div></header>
  {battle?<Battle/>:<Player key={spec.id} spec={spec}/>}
  {picker&&<AlgorithmPicker current={battle?null:spec.id} onClose={closePicker} onPick={pick}/>}
 </section>
}
