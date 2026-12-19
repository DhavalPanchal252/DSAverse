import { recordCompleted, scopeFor } from '../learning/storage'
import { RememberedDetails } from '../navigation/RememberedDetails'
import { useSessionState } from '../navigation/useSessionState'
import { isBoolean, oneOf } from '../navigation/session'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { useLearning } from '../learning-state'
import { useWorkspace } from '../account/Workspace'
import { modules } from '../curriculum'
import type { Problem, Editorial } from '../arena/problems'
import { getResourceLinks } from './resource-links'
import { studioAlgorithmsForLesson } from '../visual/studio-links'
import { adjacentLessonTab, lessonNavigation, lessonTabs, tokenizeCpp } from './lesson-model'
import type { LessonTab } from './lesson-model'
import type { SheetRow } from './model'
import { formatSolution, solutionLines } from './solution-model'
import { lessonApproaches, selectedApproach, defaultCodeMode, exceptionalSourceAudit, sharedHelperSelections, relatedUtilitySelections, memberOperationSelections, isCommentOnlySource, parseOriginal, sourceLines, sourceUrl } from './approach-model'
import type { ApproachOption, ExceptionalSourceAudit, OriginalSource, SourceRange } from './approach-model'
import './lesson-page.css'

const tabLabels:Record<LessonTab,string>={statement:'Statement',hints:'Hints',editorial:'Editorial',solution:'Solution'}
function LessonIcon({name}:{name:'arrow'|'back'|'external'|'bookmark'|'copy'|'check'|'chevron'|'play'|'code'}){
 const paths={
   arrow:'M5 12h14M13 6l6 6-6 6',back:'M19 12H5M11 6l-6 6 6 6',
   external:'M13 3h8v8 M21 3l-10 10 M10 3H3v18h18v-7',
   bookmark:'M6 4h12v17l-6-4-6 4z',copy:'M8 8h12v12H8z M16 4H4v12',
   check:'M4 12l5 5L20 6',chevron:'M9 6l6 6-6 6',
   play:'M6 4l14 8-14 8z',code:'M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16',
 }
 return <svg aria-hidden="true" focusable="false" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}

function CodeBlock({label,text,cpp=false,copyName=label}:{label:string;text:string;cpp?:boolean;copyName?:string}){
 const [status,setStatus]=useState<'idle'|'copied'|'error'>('idle')
 const tokens=useMemo(()=>cpp?tokenizeCpp(text):null,[cpp,text])
 async function copy(){
   try{if(!navigator.clipboard)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(text);setStatus('copied')}
   catch{setStatus('error')}
 }
 return <div className="lesson-code-block">
   <div className="lesson-code-header"><span>{label}</span><button className="lesson-copy" type="button" aria-label={`Copy ${copyName}`} onClick={()=>void copy()}><LessonIcon name={status==='copied'?'check':'copy'}/><span>{status==='copied'?'Copied':'Copy'}</span></button></div>
   <pre className="lesson-code" tabIndex={0} aria-label={copyName}><code>{tokens?tokens.map((token,i)=>token.kind==='plain'?token.text:<span className={`lesson-token-${token.kind}`} key={i}>{token.text}</span>):text}</code></pre>
   <span className="sr-only" role="status">{status==='copied'?`${copyName} copied`:''}</span>
   {status==='error'&&<p className="lesson-copy-error" role="status">Copy unavailable. Select the text and copy it manually.</p>}
 </div>
}

function Section({id,title,children}:{id:string;title:string;children:ReactNode}){
 return <section className="lesson-section" aria-labelledby={id}><h2 id={id} tabIndex={id==='lesson-approach-selector'?-1:undefined}>{title}</h2>{children}</section>
}

function Statement({editorial}:{editorial:Editorial}){
 return <>
   <Section id="lesson-statement" title="Problem statement"><p className="lesson-prose">{editorial.statement}</p></Section>
   <Section id="lesson-prerequisites" title="Prerequisites"><ul className="lesson-prerequisites">{editorial.prerequisites.map((item,i)=><li key={i}>{item}</li>)}</ul></Section>
   <div className="lesson-format-grid">
     <Section id="lesson-input" title="Input format"><p className="lesson-prose">{editorial.input}</p></Section>
     <Section id="lesson-output" title="Output format"><p className="lesson-prose">{editorial.output}</p></Section>
   </div>
   <Section id="lesson-constraints" title="Constraints"><div className="lesson-constraints"><p className="lesson-prose">{editorial.constraints}</p></div></Section>
   <Section id="lesson-examples" title="Examples">
     <div className="lesson-examples">
       {editorial.examples.map((example,i)=><article className="lesson-example" key={i}>
         <h3>Example {i+1}</h3>
         <div className="lesson-example-grid"><CodeBlock label="Input" copyName={`Example ${i+1} input`} text={example.input}/><CodeBlock label="Output" copyName={`Example ${i+1} output`} text={example.expected}/></div>
         <p className="lesson-prose">{example.explanation}</p>
       </article>)}
     </div>
   </Section>
   <p className="lesson-footnote">Sample tests are public practice, not official grading.</p>
 </>
}

function Hints({editorial,id}:{editorial:Editorial;id:string}){
 return <Section id="lesson-hints" title="Progressive hints">
   <p className="lesson-note-text">Reveal only as much help as you need before reading the editorial.</p>
   <div className="lesson-hints">{editorial.hints.map((hint,i)=><RememberedDetails memoryKey={`lesson:${id}:hint:${i}`} className="lesson-disclosure" key={i}><summary><span>Hint {i+1}</span><LessonIcon name="chevron"/></summary><div className="lesson-disclosure-body"><p className="lesson-prose">{hint}</p></div></RememberedDetails>)}</div>
 </Section>
}

function ApproachAnalysis({approach}:{approach:ApproachOption}){
 return <>
   <p className="lesson-prose">{approach.idea}</p>
   {!!approach.steps.length&&<ol className="lesson-step-list">{approach.steps.map((step,j)=><li key={j}>{step}</li>)}</ol>}
   <dl className="lesson-complexity">
     <div><dt>Time complexity</dt><dd>{approach.time}</dd>{approach.source&&<p>{approach.source.timeWhy}</p>}</div>
     <div><dt>Auxiliary space</dt><dd>{approach.space}</dd>{approach.source&&<p>{approach.source.spaceWhy}</p>}</div>
   </dl>
   {approach.source?.note&&<p className="lesson-approach-caution"><strong>Source note:</strong> {approach.source.note}</p>}
 </>
}

function SourceAuditNotice({audit}:{audit:ExceptionalSourceAudit}){
 return <div className="lesson-source-note"><p className="lesson-prose"><strong>{audit.title}.</strong> {audit.detail}</p></div>
}

function EditorialContent({editorial,options,audit,onSolution}:{editorial:Editorial;options:ApproachOption[];audit:ExceptionalSourceAudit|undefined;onSolution:(id?:string)=>void}){
 return <>
   <Section id="lesson-approaches" title="Approaches">
     <div className="lesson-approaches">{options.map(approach=><article className="lesson-approach" key={approach.id}>
       <div className="lesson-approach-heading"><h3>{approach.name}</h3><small>{approach.source?(approach.source.sourceKind==='definition'?'GitHub node definition':approach.source.sourceKind==='structure'?'GitHub data structure':approach.source.sourceKind==='demo'?'GitHub demonstration':'GitHub implementation'):'Editorial method'}</small></div>
       <ApproachAnalysis approach={approach}/>
       <button className="lesson-approach-link" type="button" onClick={()=>onSolution(approach.id)}>View {approach.source?(approach.source.sourceKind==='definition'?'definition':approach.source.sourceKind==='structure'?'data structure':approach.source.sourceKind==='demo'?'demonstration':'implementation'):'solution options'} <LessonIcon name="arrow"/></button>
     </article>)}</div>
     <p className="lesson-note-text">Auxiliary space excludes input storage unless stated otherwise. GitHub implementation notes describe the original code, not the Arena contract.</p>
   </Section>
   <Section id="lesson-dry-run" title="Dry run"><ol className="lesson-step-list lesson-dry-run">{editorial.dryRun.map((step,i)=><li key={i}>{step.includes('\n')?<><span>{step.slice(0,step.indexOf('\n'))}</span><pre tabIndex={0} className="lesson-dry-code">{step.slice(step.indexOf('\n')+1)}</pre></>:step}</li>)}</ol></Section>
   <Section id="lesson-mistakes" title="Common mistakes"><ul className="lesson-mistakes">{editorial.mistakes.map((mistake,i)=><li key={i}>{mistake}</li>)}</ul></Section>
   {(audit||editorial.sourceCaution)&&<Section id="lesson-source-notes" title="Original source notes">{audit?<SourceAuditNotice audit={audit}/>:<div className="lesson-source-note"><p className="lesson-prose">{editorial.sourceCaution}</p></div>}</Section>}
   <div className="lesson-editorial-end"><button className="btn secondary" type="button" onClick={()=>onSolution()}>View C++ solution <LessonIcon name="arrow"/></button></div>
 </>
}

function SolutionCodeViewer({scope,code,firstLine=1,initialView='original'}:{scope:string;code:string;firstLine?:number;initialView?:'original'|'formatted'}){
 const [view,setView]=useSessionState(scope+':view',initialView,oneOf(['formatted','original'] as const))
 const [wrap,setWrap]=useSessionState(scope+':wrap',false,isBoolean)
 const [status,setStatus]=useState<'idle'|'copied'|'error'>('idle')
 const copyRequest=useRef(0)
 const formatted=useMemo(()=>formatSolution(code),[code])
 const text=view==='original'?code:formatted
 const lines=useMemo(()=>solutionLines(text),[text])
 function changeView(next:'formatted'|'original'){
   if(next!==view){copyRequest.current++;setView(next);setStatus('idle')}
 }
 async function copy(){
   const request=++copyRequest.current
   try{
     if(!navigator.clipboard)throw Error('Clipboard unavailable')
     await navigator.clipboard.writeText(text)
     if(request===copyRequest.current)setStatus('copied')
   }catch{if(request===copyRequest.current)setStatus('error')}
 }
 return <>
   <div className="lesson-solution-frame">
     <div className="lesson-solution-toolbar">
       <div className="lesson-solution-language"><LessonIcon name="code"/><span>C++</span></div>
       {formatted!==code&&<div className="lesson-solution-view" role="group" aria-label="Code formatting">
         <button type="button" aria-pressed={view==='formatted'} onClick={()=>changeView('formatted')}>Formatted</button>
         <button type="button" aria-pressed={view==='original'} onClick={()=>changeView('original')}>Original</button>
       </div>}
       <div className="lesson-solution-actions">
         <button type="button" className="lesson-solution-tool" aria-pressed={wrap} onClick={()=>setWrap(v=>!v)}>Wrap lines</button>
         <button type="button" className="lesson-solution-tool lesson-solution-copy" onClick={()=>void copy()} aria-label={`Copy ${view} C++ solution`}><LessonIcon name={status==='copied'?'check':'copy'}/>{status==='copied'?'Copied':'Copy code'}</button>
       </div>
     </div>
     <pre className={`lesson-code lesson-numbered-code${wrap?' is-wrapped':''}`} tabIndex={0} aria-label="C++ solution source"><code>{lines.map((line,i)=><span className="lesson-solution-line" key={i}><span aria-hidden="true" className="lesson-line-number">{i+(view==='original'?firstLine:1)}</span><span className="lesson-line-text">{line.map((token,j)=>token.kind==='plain'?token.text:<span className={`lesson-token-${token.kind}`} key={j}>{token.text}</span>)}{i<lines.length-1?'\n':''}</span></span>)}</code></pre>
     <span className="sr-only" role="status">{status==='copied'?'C++ solution copied':''}</span>
     {status==='error'&&<p className="lesson-copy-error" role="status">Copy unavailable. Select the code and copy it manually.</p>}
   </div>
   {formatted!==code&&<p className="lesson-note-text">Formatted changes whitespace only. Original preserves the selected C++ exactly.</p>}
 </>
}

type SourceState={kind:'loading'|'error'|'missing'}|{kind:'ready';source:OriginalSource}
function SolutionContent({problemId,editorial,options,approach,onApproach}:{problemId:string;editorial:Editorial;options:ApproachOption[];approach:ApproachOption|undefined;onApproach:(id:string)=>void}){
 const [source,setSource]=useState<SourceState>({kind:editorial.sourcePath?'loading':'missing'})
 const [retry,setRetry]=useState(0)
 useEffect(()=>{
   if(!editorial.sourcePath)return
   const controller=new AbortController()
   const path=editorial.sourcePath
   void (async()=>{
     try{
       const response=await fetch(`${import.meta.env.BASE_URL}approach-sources/${encodeURIComponent(editorial.module)}.json`,{signal:controller.signal})
       if(!response.ok)throw Error('Source unavailable')
       const record=parseOriginal(await response.json(),problemId,path)
       if(!controller.signal.aborted)setSource({kind:'ready',source:record})
     }catch{if(!controller.signal.aborted)setSource({kind:'error'})}
   })()
   return()=>controller.abort()
 },[editorial.module,editorial.sourcePath,problemId,retry])
 return <>
   {approach&&<Section id="lesson-approach-selector" title="Solution approaches">
     {options.length>1&&<div className="lesson-approach-selector" role="group" aria-label="Select an approach">
       {options.map(option=><button key={option.id} type="button" aria-pressed={option.id===approach.id} onClick={()=>onApproach(option.id)}>{option.name}</button>)}
     </div>}
     <article className="lesson-approach lesson-selected-approach">
       <div className="lesson-approach-heading"><h3>{approach.name}</h3><small>{approach.source?'Source-specific analysis':'Editorial method'}</small></div>
       <ApproachAnalysis approach={approach}/>
     </article>
   </Section>}
   <Section id="lesson-solution" title="C++ solution">
     <SourceCodePanel key={approach?.id??'reference'} scope={`lesson:${problemId}:${approach?.id??'reference'}`} source={source} approach={approach} options={options} editorial={editorial} audit={exceptionalSourceAudit(problemId)} onRetry={()=>{setSource({kind:'loading'});setRetry(n=>n+1)}}/>
   </Section>
   {options.length>1&&<Section id="lesson-approach-comparison" title="Compare approaches">
     <div className="lesson-comparison-scroll" tabIndex={0} aria-label="Approach complexity comparison">
       <table className="lesson-comparison"><thead><tr><th scope="col">Approach</th><th scope="col">Time</th><th scope="col">Auxiliary space</th></tr></thead><tbody>
         {options.map(option=><tr key={option.id} className={option.id===approach?.id?'is-current':undefined}><th scope="row"><button type="button" className="lesson-approach-link" onClick={()=>{onApproach(option.id);document.getElementById('lesson-approach-selector')?.scrollIntoView({block:'start',behavior:'auto'});document.getElementById('lesson-approach-selector')?.focus({preventScroll:true})}}>{option.name}</button><small>{option.source?(option.source.sourceKind==='definition'?'GitHub node definition':option.source.sourceKind==='structure'?'GitHub data structure':option.source.sourceKind==='demo'?'GitHub demonstration':'GitHub implementation'):'Editorial method'}</small></th><td>{option.time}</td><td>{option.space}</td></tr>)}
       </tbody></table>
     </div>
     <p className="lesson-note-text">Compare assumptions, input copies and correctness notes before choosing a method.</p>
   </Section>}
 </>
}

function SourceCodePanel({scope,source,approach,options,editorial,audit,onRetry}:{scope:string;source:SourceState;approach:ApproachOption|undefined;options:ApproachOption[];editorial:Editorial;audit:ExceptionalSourceAudit|undefined;onRetry:()=>void}){
 const [mode,setMode]=useSessionState(scope+':mode',defaultCodeMode(editorial.sourcePath,approach,options),oneOf(['source','reference'] as const))
 const [selection,setSelection]=useSessionState<string>(scope+':selection',approach?.source?'matched':'full',(v):v is string=>typeof v==='string'&&/^(matched|full|function-\d{1,5})$/.test(v))
 const original=source.kind==='ready'?source.source:undefined
 const mapped=approach?.source
 const range:SourceRange|undefined=selection==='matched'&&mapped?{name:mapped.sourceName,start:mapped.start,end:mapped.end}:selection.startsWith('function-')?original?.functions[Number(selection.slice(9))]:undefined
 const rangeValid=range&&original&&range.start>=1&&range.end>=range.start&&range.end<=original.code.split('\n').length
 const linked=!!(mapped&&range&&rangeValid&&range.start===mapped.start&&range.end===mapped.end)
 const helperOptions=sharedHelperSelections(original,mapped)
 const utilityOptions=relatedUtilitySelections(original,mapped)
 const memberOptions=memberOperationSelections(original,mapped)
 const memberSelected=!!(rangeValid&&memberOptions.some(m=>m.fn.start===range?.start&&m.fn.end===range?.end))
 const helperIndexes=new Set([...helperOptions,...utilityOptions,...memberOptions].map(h=>h.index))
 const selectedHelper=!!(rangeValid&&helperOptions.some(h=>h.fn.start===range?.start&&h.fn.end===range?.end))
 const selectedUtility=!!(rangeValid&&utilityOptions.some(h=>h.fn.start===range?.start&&h.fn.end===range?.end))
 const otherFunctions=original?.functions.map((fn,index)=>({fn,index})).filter(({fn,index})=>!(mapped&&fn.start===mapped.start&&fn.end===mapped.end)&&!helperIndexes.has(index))??[]
 return <>
   {editorial.sourcePath&&<div className="lesson-code-modes" role="group" aria-label="Code source">
     <button type="button" aria-pressed={mode==='source'} onClick={()=>setMode('source')}>GitHub source</button>
     <button type="button" aria-pressed={mode==='reference'} onClick={()=>setMode('reference')}>Practice reference</button>
   </div>}
   {mode==='reference'?<>
     {audit&&<SourceAuditNotice audit={audit}/>}
     <p className="lesson-note-text">Runnable reference for the Arena input/output contract. It is not a separate implementation of every approach.</p>
     <SolutionCodeViewer key="practice-reference" scope={scope+':practice'} code={editorial.solution} initialView="formatted"/>
   </>:source.kind==='loading'?<p className="lesson-note-text" data-navigation-loading role="status">Loading pinned GitHub source…</p>:source.kind==='error'?<div className="lesson-source-note" role="status"><p>Original source could not be loaded. The practice reference is still available.</p><button className="btn secondary" onClick={onRetry} type="button">Retry</button></div>:!original?<p className="lesson-note-text">No GitHub source for this lesson.</p>:<>
     <div className="lesson-source-meta">
       <span title={original.path}>{original.path}</span><a href={sourceUrl(original.path,rangeValid?range:undefined)} target="_blank" rel="noopener noreferrer">Open on GitHub <LessonIcon name="external"/></a>
     </div>
     {original.code.length>0&&!isCommentOnlySource(original.code)&&<label className="lesson-source-picker">Source selection
       <select value={selection} onChange={e=>setSelection(e.target.value)}>
         {mapped&&<option value="matched">{mapped.sourceName} ({mapped.sourceKind==='definition'?'reviewed definition':mapped.sourceKind==='structure'?'reviewed data structure':mapped.sourceKind==='demo'?'reviewed demonstration':'reviewed mapping'})</option>}
         <option value="full">Full original file</option>
         {!!memberOptions.length&&<optgroup label="Member operations">{memberOptions.map(({fn,index})=><option key={index} value={`function-${index}`}>{fn.name} · lines {fn.start}–{fn.end}</option>)}</optgroup>}
         {!!helperOptions.length&&<optgroup label="Required helpers for this approach">{helperOptions.map(({fn,index})=><option key={index} value={`function-${index}`}>{fn.name} · lines {fn.start}–{fn.end}</option>)}</optgroup>}
         {!!utilityOptions.length&&<optgroup label="Related original utilities">{utilityOptions.map(({fn,index})=><option key={index} value={`function-${index}`}>{fn.name} · lines {fn.start}–{fn.end}</option>)}</optgroup>}
         {!!otherFunctions.length&&<optgroup label="Other detected functions and helpers">{otherFunctions.map(({fn,index})=><option key={index} value={`function-${index}`}>{fn.name} · lines {fn.start}–{fn.end}</option>)}</optgroup>}
       </select>
     </label>}
     {original.code.length===0?null:isCommentOnlySource(original.code)?<>{audit?<SourceAuditNotice audit={audit}/>:<p className="lesson-source-note">The original file contains comments only, not a C++ implementation.</p>}<p className="lesson-note-text">Choose Practice reference for runnable code.</p></>:linked?<p className="lesson-note-text">Exact original excerpt, lines {range!.start}–{range!.end}. {mapped?.sourceKind==='demo'?'This original main function is a fixed demonstration, not a parameterized Arena solution. Choose Practice reference for the input/output contract.':memberOptions.length>0?'Use Source selection to inspect individual member operations; the analysis covers the whole data structure.':helperOptions.length>0?<>Use Source selection to inspect {helperOptions.map(h=>h.fn.name).join(', ')}; the analysis includes their costs. Use Full original file for any global constants and the driver.</>:'Excerpts may require helpers from the full source; they are not automatically Arena-ready.'}</p>:memberSelected?<p className="lesson-note-text">Member of the selected data structure. See the complete class for state, constructors and operation dependencies; the analysis distinguishes each operation’s cost.</p>:selectedHelper?<p className="lesson-note-text">Required helper for the selected implementation. The displayed complexity describes the complete method, including its helper calls.</p>:selectedUtility?<p className="lesson-note-text">Related utility, not a required call in this implementation. The displayed complexity belongs to the selected approach, not this standalone utility.</p>:<p className="lesson-note-text">Original repository code. The selected editorial complexity is not mapped to this code selection. Detected function names alone do not establish correctness or complexity.</p>}
     {range&&!rangeValid?<p role="alert">This source range is unavailable. Select the full original file.</p>:original.code.length===0?<>{audit?<SourceAuditNotice audit={audit}/>:<p className="lesson-source-note">The original GitHub file is empty.</p>}<p className="lesson-note-text">Choose Practice reference for runnable code.</p></>:<SolutionCodeViewer key={selection} scope={scope+':'+selection} code={rangeValid?sourceLines(original.code,range!.start,range!.end):original.code} firstLine={rangeValid?range!.start:1}/>}
   </>}
 </>
}

function LessonContents({tab,editorial,audit}:{tab:LessonTab;editorial:Editorial;audit:ExceptionalSourceAudit|undefined}){
 const links=tab==='statement'?
   [['lesson-statement','Problem statement'],['lesson-prerequisites','Prerequisites'],['lesson-input','Input format'],['lesson-output','Output format'],['lesson-constraints','Constraints'],['lesson-examples','Examples']]:
   tab==='hints'?[['lesson-hints','Progressive hints']]:
   [['lesson-approaches','Approaches'],['lesson-dry-run','Dry run'],['lesson-mistakes','Common mistakes'],...(audit||editorial.sourceCaution?[['lesson-source-notes','Original source notes']]:[])]
 return <nav className="lesson-contents" aria-label="On this page"><h2>On this page</h2>{links.map(([id,title])=><a key={id} href={`#${id}`}>{title}</a>)}</nav>
}

function LessonNeighbor({row,direction}:{row:SheetRow|undefined;direction:'previous'|'next'}){
 if(!row?.problemId)return null
 const isNext=direction==='next'
 return <Link to={`/problem/${row.problemId}`} state={{focusLesson:true}} className={`lesson-neighbor lesson-neighbor-${direction}`}>
   <span className="lesson-neighbor-icon"><LessonIcon name={isNext?'arrow':'back'}/></span>
   <span className="lesson-neighbor-copy"><small>{isNext?'Next lesson':'Previous lesson'}</small><strong>{row.title}</strong></span>
 </Link>
}

export function LessonPage({problem,editorial,initialTab:tab,initialApproach,onTabChange}:{problem:Problem;editorial:Editorial;initialTab:LessonTab;initialApproach:string|null;onTabChange:(tab:LessonTab,approach?:string)=>void}){
 const options=useMemo(()=>lessonApproaches(problem.id,editorial),[problem.id,editorial])
 const approach=selectedApproach(options,initialApproach)
 const audit=exceptionalSourceAudit(problem.id)
 const {sheet,state,loading,storageError}=useLearning()
 const location=useLocation()
 const {store,user,status}=useWorkspace()
 const navigation=useMemo(()=>lessonNavigation(sheet,problem.id),[sheet,problem.id])
 const row=navigation.row
 const saved=row?state[row.key]:undefined
 const module=modules.find(m=>m.slug===editorial.module)
 const resources=getResourceLinks(problem.id)
 const studioAlgorithms=studioAlgorithmsForLesson(problem.id)
 const hasResources=!!(resources.youtube||resources.practice)
 const labelId=useId()
 const headingRef=useRef<HTMLHeadingElement>(null)
 const readerRef=useRef<HTMLDivElement>(null)
 const tabListRef=useRef<HTMLDivElement>(null)
 const tabRefs=useRef<Partial<Record<LessonTab,HTMLButtonElement|null>>>({})
 const lastTab=useRef(tab)
 useEffect(()=>{
   const oldTitle=document.title
   document.title=`${problem.title} | DSAverse`
   return()=>{document.title=oldTitle}
 },[problem.title])
 const focusLesson=location.state?.focusLesson===true
 useEffect(()=>{
   if(focusLesson)headingRef.current?.focus({preventScroll:true})
 },[focusLesson,problem.id])
 useEffect(()=>{
   if(lastTab.current!==tab){lastTab.current=tab;readerRef.current?.scrollIntoView({block:'start',behavior:'auto'})}
   // A keyboard-selected tab must also be visible in the horizontal mobile strip.
   const strip=tabListRef.current,active=tabRefs.current[tab]
   if(strip&&active&&strip.scrollWidth>strip.clientWidth){
     const outer=strip.getBoundingClientRect(),inner=active.getBoundingClientRect()
     if(inner.left<outer.left)strip.scrollLeft+=inner.left-outer.left
     else if(inner.right>outer.right)strip.scrollLeft+=inner.right-outer.right
   }
 },[tab])
 function activate(next:LessonTab,selected?:string){if(next!==tab||selected!==undefined)onTabChange(next,selected)}
 function activateAndFocus(next:LessonTab,selected?:string){
   activate(next,selected)
   tabRefs.current[next]?.focus({preventScroll:true})
 }
 function onTabKey(event:KeyboardEvent<HTMLButtonElement>,current:LessonTab){
   const next=adjacentLessonTab(current,event.key)
   if(!next)return
   event.preventDefault()
   activateAndFocus(next)
 }
 return <section className="page lesson-page">
   <nav className="lesson-breadcrumb" aria-label="Lesson location"><Link to="/roadmap"><LessonIcon name="back"/> Roadmap</Link>{module&&<><span aria-hidden="true">/</span><Link to={`/learn/${module.slug}`}>{module.title}</Link></>}</nav>
   <header className="lesson-heading">
     <div className="lesson-heading-copy">
       <h1 ref={headingRef} tabIndex={-1}>{problem.title}</h1>
       <div className="lesson-meta"><span className={`lesson-level ${problem.level.toLowerCase()}`}>{problem.level}</span>{!loading&&navigation.position>0&&<span className="lesson-position">Lesson {navigation.position} of {navigation.total}</span>}</div>
     </div>
     <div className="lesson-heading-actions">{studioAlgorithms.length>0&&<Link to={`/visualize?algorithm=${studioAlgorithms[0]}`} className="btn secondary lesson-arena"><LessonIcon name="play"/> Visualize concept</Link>}<Link to={`/playground?problem=${problem.id}`} className="btn primary lesson-arena"><LessonIcon name="code"/> Open in Arena <LessonIcon name="arrow"/></Link></div>
   </header>
   <div className="lesson-checklist"><label className="lesson-completion"><input type="checkbox" checked={!!saved?.done} disabled={!row} onChange={e=>{if(row){const wasDone=!!store.getSnapshot().state[row.key]?.done;store.change(row.key,{done:e.target.checked});if(status!=='loading'&&e.target.checked&&!wasDone&&store.getSnapshot().state[row.key]?.done)recordCompleted(scopeFor(user?.id??null),problem.id)}}}/><span>{saved?.done?'Marked complete':'Mark complete'}</span></label><span className="lesson-checklist-caption">Self-reported completion</span><button type="button" className={`btn secondary lesson-bookmark${saved?.bookmark?' is-saved':''}`} disabled={!row} aria-pressed={!!saved?.bookmark} onClick={()=>{if(row)store.change(row.key,{bookmark:!saved?.bookmark})}}><LessonIcon name="bookmark"/>{saved?.bookmark?'Saved':'Save lesson'}</button></div>
   {storageError&&<p className="lesson-storage-error" role="alert">Browser storage is unavailable. Unsynced changes may be lost on refresh.</p>}
   <div className={`lesson-layout-grid${tab==='solution'&&!hasResources?' lesson-no-rail':''}`}>
     <div className="lesson-main">
       <div className="panel lesson-reader" ref={readerRef}>
         <div className="lesson-tabs" ref={tabListRef} role="tablist" aria-label="Lesson sections">
           {lessonTabs.map(t=><button type="button" key={t} role="tab" ref={node=>{tabRefs.current[t]=node}} id={`${labelId}-tab-${t}`} aria-controls={`${labelId}-panel-${t}`} aria-selected={tab===t} tabIndex={tab===t?0:-1} onClick={()=>activate(t)} onKeyDown={event=>onTabKey(event,t)}>{tabLabels[t]}{t==='hints'&&<span className="lesson-tab-count">{editorial.hints.length}</span>}</button>)}
         </div>
         {lessonTabs.map(t=><div key={t} id={`${labelId}-panel-${t}`} role="tabpanel" aria-labelledby={`${labelId}-tab-${t}`} hidden={tab!==t} tabIndex={tab===t?0:undefined} className="lesson-tab-panel">
           {tab===t&&(t==='statement'?<Statement editorial={editorial}/>:t==='hints'?<Hints editorial={editorial} id={problem.id}/>:t==='editorial'?<EditorialContent editorial={editorial} options={options} audit={audit} onSolution={id=>activateAndFocus('solution',id)}/>:<SolutionContent problemId={problem.id} editorial={editorial} options={options} approach={approach} onApproach={id=>activate('solution',id)}/>)}
         </div>)}
       </div>
       {(navigation.previous?.problemId||navigation.next?.problemId)&&<nav className="lesson-neighbors" aria-label="Adjacent lessons">
         <LessonNeighbor row={navigation.previous} direction="previous"/>
         <LessonNeighbor row={navigation.next} direction="next"/>
       </nav>}
     </div>
     {(tab!=='solution'||hasResources)&&<aside className="lesson-rail">
       {tab!=='solution'&&<LessonContents tab={tab} editorial={editorial} audit={audit}/>}
       {hasResources&&<div className="lesson-resources"><h2>Study resources</h2>
         {resources.youtube&&<a href={resources.youtube} target="_blank" rel="noopener noreferrer" aria-label="Watch explanation on YouTube (opens in a new tab)"><LessonIcon name="play"/><span>YouTube explanation</span><LessonIcon name="external"/></a>}
         {resources.practice&&<a href={resources.practice.url} target="_blank" rel="noopener noreferrer" aria-label={`Practice on ${resources.practice.platform==='leetcode'?'LeetCode':'GeeksforGeeks'}${resources.practice.premium?' (Premium may be required)':''} (opens in a new tab)`}><LessonIcon name="code"/><span>{resources.practice.platform==='leetcode'?'LeetCode':'GeeksforGeeks'}{resources.practice.premium&&<small>Premium may be required</small>}</span><LessonIcon name="external"/></a>}
       </div>}
     </aside>}
   </div>
 </section>
}
