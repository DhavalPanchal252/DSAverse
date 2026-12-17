import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { useLearning } from '../learning-state'
import { useWorkspace } from '../account/Workspace'
import { modules } from '../curriculum'
import type { Problem, Editorial } from '../arena/problems'
import { getResourceLinks } from './resource-links'
import { adjacentLessonTab, lessonNavigation, lessonTabs, tokenizeCpp } from './lesson-model'
import type { LessonTab } from './lesson-model'
import type { SheetRow } from './model'
import { formatSolution, solutionLines } from './solution-model'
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
 return <section className="lesson-section" aria-labelledby={id}><h2 id={id}>{title}</h2>{children}</section>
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

function Hints({editorial}:{editorial:Editorial}){
 return <Section id="lesson-hints" title="Progressive hints">
   <p className="lesson-note-text">Reveal only as much help as you need before reading the editorial.</p>
   <div className="lesson-hints">{editorial.hints.map((hint,i)=><details className="lesson-disclosure" key={i}><summary><span>Hint {i+1}</span><LessonIcon name="chevron"/></summary><div className="lesson-disclosure-body"><p className="lesson-prose">{hint}</p></div></details>)}</div>
 </Section>
}

function EditorialContent({editorial,onSolution}:{editorial:Editorial;onSolution:()=>void}){
 return <>
   <Section id="lesson-approaches" title="Approaches">
     <div className="lesson-approaches">{editorial.approaches.map((approach,i)=><article className="lesson-approach" key={i}>
       <h3>{approach.name}</h3><p className="lesson-prose">{approach.idea}</p>
       <ol className="lesson-step-list">{approach.steps.map((step,j)=><li key={j}>{step}</li>)}</ol>
       <dl className="lesson-complexity"><div><dt>Time complexity</dt><dd>{approach.time}</dd></div><div><dt>Auxiliary space</dt><dd>{approach.space}</dd></div></dl>
     </article>)}</div>
     <p className="lesson-note-text">Auxiliary space excludes storage of the input array unless stated otherwise.</p>
   </Section>
   <Section id="lesson-dry-run" title="Dry run"><ol className="lesson-step-list lesson-dry-run">{editorial.dryRun.map((step,i)=><li key={i}>{step.includes('\n')?<><span>{step.slice(0,step.indexOf('\n'))}</span><pre tabIndex={0} className="lesson-dry-code">{step.slice(step.indexOf('\n')+1)}</pre></>:step}</li>)}</ol></Section>
   <Section id="lesson-mistakes" title="Common mistakes"><ul className="lesson-mistakes">{editorial.mistakes.map((mistake,i)=><li key={i}>{mistake}</li>)}</ul></Section>
   {editorial.sourceCaution&&<Section id="lesson-source-notes" title="Original source notes"><div className="lesson-source-note"><p className="lesson-prose">{editorial.sourceCaution}</p></div></Section>}
   <div className="lesson-editorial-end"><button className="btn secondary" type="button" onClick={onSolution}>View C++ solution <LessonIcon name="arrow"/></button></div>
 </>
}

function SolutionContent({editorial}:{editorial:Editorial}){
 const [view,setView]=useState<'formatted'|'original'>('formatted')
 const [wrap,setWrap]=useState(false)
 const [status,setStatus]=useState<'idle'|'copied'|'error'>('idle')
 const copyRequest=useRef(0)
 const formatted=useMemo(()=>formatSolution(editorial.solution),[editorial.solution])
 const text=view==='original'?editorial.solution:formatted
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
 return <Section id="lesson-solution" title="C++ solution">
   <div className="lesson-solution-frame">
     <div className="lesson-solution-toolbar">
       <div className="lesson-solution-language"><LessonIcon name="code"/><span>C++</span></div>
       {formatted!==editorial.solution&&<div className="lesson-solution-view" role="group" aria-label="Code formatting">
         <button type="button" aria-pressed={view==='formatted'} onClick={()=>changeView('formatted')}>Formatted</button>
         <button type="button" aria-pressed={view==='original'} onClick={()=>changeView('original')}>Original</button>
       </div>}
       <div className="lesson-solution-actions">
         <button type="button" className="lesson-solution-tool" aria-pressed={wrap} onClick={()=>setWrap(v=>!v)}>Wrap lines</button>
         <button type="button" className="lesson-solution-tool lesson-solution-copy" onClick={()=>void copy()} aria-label={`Copy ${view} C++ solution`}><LessonIcon name={status==='copied'?'check':'copy'}/>{status==='copied'?'Copied':'Copy code'}</button>
       </div>
     </div>
     <pre className={`lesson-code lesson-numbered-code${wrap?' is-wrapped':''}`} tabIndex={0} aria-label="C++ solution source"><code>{lines.map((line,i)=><span className="lesson-solution-line" key={i}><span aria-hidden="true" className="lesson-line-number">{i+1}</span><span className="lesson-line-text">{line.map((token,j)=>token.kind==='plain'?token.text:<span className={`lesson-token-${token.kind}`} key={j}>{token.text}</span>)}{i<lines.length-1?'\n':''}</span></span>)}</code></pre>
     <span className="sr-only" role="status">{status==='copied'?'C++ solution copied':''}</span>
     {status==='error'&&<p className="lesson-copy-error" role="status">Copy unavailable. Select the code and copy it manually.</p>}
   </div>
   {formatted!==editorial.solution&&<p className="lesson-note-text">Formatted changes whitespace only. Original preserves the authored C++ exactly.</p>}
 </Section>
}

function LessonContents({tab,editorial}:{tab:LessonTab;editorial:Editorial}){
 const links=tab==='statement'?
   [['lesson-statement','Problem statement'],['lesson-prerequisites','Prerequisites'],['lesson-input','Input format'],['lesson-output','Output format'],['lesson-constraints','Constraints'],['lesson-examples','Examples']]:
   tab==='hints'?[['lesson-hints','Progressive hints']]:
   [['lesson-approaches','Approaches'],['lesson-dry-run','Dry run'],['lesson-mistakes','Common mistakes'],...(editorial.sourceCaution?[['lesson-source-notes','Original source notes']]:[])]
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

export function LessonPage({problem,editorial,initialTab:tab,onTabChange}:{problem:Problem;editorial:Editorial;initialTab:LessonTab;onTabChange:(tab:LessonTab)=>void}){
 const {sheet,state,loading,storageError}=useLearning()
 const location=useLocation()
 const {store}=useWorkspace()
 const navigation=useMemo(()=>lessonNavigation(sheet,problem.id),[sheet,problem.id])
 const row=navigation.row
 const saved=row?state[row.key]:undefined
 const module=modules.find(m=>m.slug===editorial.module)
 const resources=getResourceLinks(problem.id)
 const hasResources=!!(resources.youtube||resources.practice||row?.source)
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
 function activate(next:LessonTab){if(next!==tab)onTabChange(next)}
 function activateAndFocus(next:LessonTab){
   activate(next)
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
     <Link to={`/playground?problem=${problem.id}`} className="btn primary lesson-arena"><LessonIcon name="code"/> Open in Arena <LessonIcon name="arrow"/></Link>
   </header>
   <div className="lesson-checklist"><label className="lesson-completion"><input type="checkbox" checked={!!saved?.done} disabled={!row} onChange={e=>{if(row)store.change(row.key,{done:e.target.checked})}}/><span>{saved?.done?'Marked complete':'Mark complete'}</span></label><span className="lesson-checklist-caption">Self-reported completion</span><button type="button" className={`btn secondary lesson-bookmark${saved?.bookmark?' is-saved':''}`} disabled={!row} aria-pressed={!!saved?.bookmark} onClick={()=>{if(row)store.change(row.key,{bookmark:!saved?.bookmark})}}><LessonIcon name="bookmark"/>{saved?.bookmark?'Saved':'Save lesson'}</button></div>
   {storageError&&<p className="lesson-storage-error" role="alert">Browser storage is unavailable. Unsynced changes may be lost on refresh.</p>}
   <div className={`lesson-layout-grid${tab==='solution'&&!hasResources?' lesson-no-rail':''}`}>
     <div className="lesson-main">
       <div className="panel lesson-reader" ref={readerRef}>
         <div className="lesson-tabs" ref={tabListRef} role="tablist" aria-label="Lesson sections">
           {lessonTabs.map(t=><button type="button" key={t} role="tab" ref={node=>{tabRefs.current[t]=node}} id={`${labelId}-tab-${t}`} aria-controls={`${labelId}-panel-${t}`} aria-selected={tab===t} tabIndex={tab===t?0:-1} onClick={()=>activate(t)} onKeyDown={event=>onTabKey(event,t)}>{tabLabels[t]}{t==='hints'&&<span className="lesson-tab-count">{editorial.hints.length}</span>}</button>)}
         </div>
         {lessonTabs.map(t=><div key={t} id={`${labelId}-panel-${t}`} role="tabpanel" aria-labelledby={`${labelId}-tab-${t}`} hidden={tab!==t} tabIndex={tab===t?0:undefined} className="lesson-tab-panel">
           {tab===t&&(t==='statement'?<Statement editorial={editorial}/>:t==='hints'?<Hints editorial={editorial}/>:t==='editorial'?<EditorialContent editorial={editorial} onSolution={()=>activateAndFocus('solution')}/>:<SolutionContent editorial={editorial}/>)}
         </div>)}
       </div>
       {(navigation.previous?.problemId||navigation.next?.problemId)&&<nav className="lesson-neighbors" aria-label="Adjacent lessons">
         <LessonNeighbor row={navigation.previous} direction="previous"/>
         <LessonNeighbor row={navigation.next} direction="next"/>
       </nav>}
     </div>
     {(tab!=='solution'||hasResources)&&<aside className="lesson-rail">
       {tab!=='solution'&&<LessonContents tab={tab} editorial={editorial}/>}
       {hasResources&&<div className="lesson-resources"><h2>Study resources</h2>
         {resources.youtube&&<a href={resources.youtube} target="_blank" rel="noopener noreferrer" aria-label="Watch explanation on YouTube (opens in a new tab)"><LessonIcon name="play"/><span>YouTube explanation</span><LessonIcon name="external"/></a>}
         {resources.practice&&<a href={resources.practice.url} target="_blank" rel="noopener noreferrer" aria-label={`Practice on ${resources.practice.platform==='leetcode'?'LeetCode':'GeeksforGeeks'}${resources.practice.premium?' (Premium may be required)':''} (opens in a new tab)`}><LessonIcon name="code"/><span>{resources.practice.platform==='leetcode'?'LeetCode':'GeeksforGeeks'}{resources.practice.premium&&<small>Premium may be required</small>}</span><LessonIcon name="external"/></a>}
         {row?.source&&<Link to={`/source/${row.source.id}`}><LessonIcon name="code"/><span>Original C++ source</span><LessonIcon name="arrow"/></Link>}
       </div>}
     </aside>}
   </div>
 </section>
}
