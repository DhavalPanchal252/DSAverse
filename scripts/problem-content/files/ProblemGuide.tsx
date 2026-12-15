import { useState } from 'react'
import { Link } from 'react-router'
import { editorials, problems } from './problems'
import type { Problem } from './problems'
import './problem-guide.css'

export function ProblemGuide({problem,onInput,busy=false}:{problem:Problem;onInput?:(input:string)=>void;busy?:boolean}){
 const [tab,setTab]=useState<'statement'|'hints'|'editorial'>('statement')
 const editorial=editorials[problem.id]
 if(!editorial)return null
 return <section className="problem-guide" aria-label="Problem learning guide">
  <div className="guide-tabs" role="group" aria-label="Learning sections">{(['statement','hints','editorial'] as const).map(t=><button key={t} type="button" className={`btn ${tab===t?'primary':'secondary'}`} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t==='statement'?'Problem':t==='hints'?'Hints':'Editorial'}</button>)}</div>
  {tab==='statement'&&<><span className="pill">{problem.level}</span><h2>Problem statement</h2><p>{editorial.statement}</p><h3>Prerequisites</h3><ul>{editorial.prerequisites.map(x=><li key={x}>{x}</li>)}</ul><h3>Input format</h3><p>{editorial.input}</p><h3>Output format</h3><p>{editorial.output}</p><h3>Constraints</h3><p>{editorial.constraints}</p><h3>Examples</h3>{editorial.examples.map((s,i)=><div className="guide-example" key={i}><strong>Example {i+1}</strong><small>Input</small><pre>{s.input.trimEnd()}</pre><small>Output</small><pre>{s.expected}</pre><p>{s.explanation}</p>{onInput&&<button className="btn secondary" disabled={busy} onClick={()=>onInput(s.input)}>Use input</button>}</div>)}<p className="muted">Try solving this yourself before opening the editorial. Sample tests are public practice, not official grading.</p></>}
  {tab==='hints'&&<><h2>Progressive hints</h2><p>Reveal only as much help as you need.</p>{editorial.hints.map((h,i)=><details key={i}><summary>Hint {i+1}</summary><p>{h}</p></details>)}</>}
  {tab==='editorial'&&<><h2>Editorial</h2>{editorial.approaches.map(a=><article className="guide-approach" key={a.name}><h3>{a.name}</h3><p>{a.idea}</p><ol>{a.steps.map(s=><li key={s}>{s}</li>)}</ol><div className="guide-complexity"><div><small>Time</small><strong>{a.time}</strong></div><div><small>Auxiliary space</small><strong>{a.space}</strong></div></div></article>)}<h3>Dry run</h3><ol>{editorial.dryRun.map(s=><li key={s}>{s}</li>)}</ol><h3>Common mistakes</h3><ul>{editorial.mistakes.map(s=><li key={s}>{s}</li>)}</ul>{editorial.sourceCaution&&<div className="guide-example"><h3>Original source notes</h3><p>{editorial.sourceCaution}</p></div>}<details><summary>Reveal complete C++ solution</summary><pre className="guide-code"><code>{editorial.solution}</code></pre><p className="muted">Auxiliary space excludes storage of the input array unless stated otherwise.</p></details></>}
  {!onInput&&<Link className="btn primary" to={`/playground?problem=${problem.id}`}>Attempt this problem →</Link>}
 </section>
}

export function ProblemBank({module}:{module?:string}){
 const [query,setQuery]=useState(''),[filter,setFilter]=useState('all')
 const all=problems.filter(p=>editorials[p.id]&&(!module||editorials[p.id].module===module))
 const visible=all.filter(p=>(filter==='all'||editorials[p.id].module===filter)&&`${p.title} ${editorials[p.id].statement}`.toLowerCase().includes(query.trim().toLowerCase()))
 if(!all.length)return <section className="panel contentpanel spaced"><h2>Practice lessons</h2><p className="muted">Complete practice lessons for this module have not been authored yet. Original source references remain available below.</p></section>
 return <section className="spaced guide-bank"><div className="sectionhead"><div><div className="eyebrow">LEARN BY SOLVING</div><h2>Complete practice problems</h2></div><span className="pill">{all.length} with editorials</span></div><p className="muted">Original learning exercises with clear contracts, hints, editorials and sample tests. Imported files without a complete lesson remain in the source library.</p><div className="filters"><input aria-label="Search complete problems" placeholder="Search complete problems…" value={query} onChange={e=>setQuery(e.target.value)}/>{!module&&<select aria-label="Filter practice topic" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All topics</option><option value="arrays">Arrays</option><option value="sorting">Sorting</option><option value="binary-search">Binary search</option></select>}</div><div className="panel source-list">{visible.map(p=><Link className="source-row" key={p.id} to={`/playground?problem=${p.id}`}><span className="source-symbol mono">DSA</span><span className="source-name"><strong>{p.title}</strong><small>{p.level} · {p.samples.length} samples · {editorials[p.id].approaches.length} approach(es)</small></span><span className="source-meta">Statement + editorial</span><span aria-hidden="true">→</span></Link>)}{!visible.length&&<p className="empty">No matching complete problems.</p>}</div></section>
}
