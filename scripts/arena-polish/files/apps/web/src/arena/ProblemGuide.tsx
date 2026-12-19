import { RememberedDetails } from '../navigation/RememberedDetails'
import { Link } from 'react-router'
import { editorials, problems } from './problems'
import type { Problem } from './problems'
import './problem-guide.css'
import { useLearning } from '../learning-state'
import { modules } from '../curriculum'
import { useSessionState } from '../navigation/useSessionState'
import { isText,oneOf } from '../navigation/session'
import { RememberedRegion } from '../navigation/ScrollMemory'
import { sectionKeys } from './section-keys'

import type { GuideTab } from './guide-tabs'
import { isGuideTab } from './guide-tabs'
type GuideProps={problem:Problem;onInput?:(input:string,expected:string)=>void;busy?:boolean;initialTab?:GuideTab;selection?:{tab:GuideTab;setTab:(tab:GuideTab)=>void}}
export function ProblemGuide(props:GuideProps){
 const guideKey=`guide:${props.onInput?'arena':'source'}:${props.problem.id}`
 return props.selection?<GuideContent {...props} guideKey={guideKey} {...props.selection}/>:<LocalGuide {...props} guideKey={guideKey}/>
}
function LocalGuide(props:GuideProps&{guideKey:string}){
 const [tab,setTab]=useSessionState(props.guideKey+':tab',props.initialTab??'statement',isGuideTab)
 return <GuideContent {...props} tab={tab} setTab={setTab}/>
}
function GuideContent({problem,onInput,busy=false,guideKey,tab,setTab}:GuideProps&{guideKey:string;tab:GuideTab;setTab:(tab:GuideTab)=>void}){
 const editorial=editorials[problem.id]
 if(!editorial)return null
 return <section className="problem-guide" aria-label="Problem learning guide">
  <div className="guide-tabs" role="group" aria-label="Learning sections" onKeyDown={sectionKeys}>{(['statement','hints','editorial'] as const).map(t=><button key={t} type="button" className={`btn ${tab===t?'primary':'secondary'}`} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t==='statement'?'Problem':t==='hints'?'Hints':'Editorial'}</button>)}</div>
  {tab==='statement'&&<><span className="pill">{problem.level}</span><h2>Problem statement</h2><p>{editorial.statement}</p><h3>Prerequisites</h3><ul>{editorial.prerequisites.map(x=><li key={x}>{x}</li>)}</ul><h3>Input format</h3><p>{editorial.input}</p><h3>Output format</h3><p>{editorial.output}</p><h3>Constraints</h3><p>{editorial.constraints}</p><h3>Examples</h3>{editorial.examples.map((s,i)=><div className="guide-example" key={i}><strong>Example {i+1}</strong><small>Input</small><pre>{s.input.trimEnd()}</pre><small>Output</small><pre>{s.expected}</pre><p>{s.explanation}</p>{onInput&&<button className="btn secondary" disabled={busy} onClick={()=>onInput(s.input,s.expected)}>Use input</button>}</div>)}<p className="muted">Try solving this yourself before opening the editorial. Sample tests are public practice, not official grading.</p></>}
  {tab==='hints'&&<><h2>Progressive hints</h2><p>Reveal only as much help as you need.</p>{editorial.hints.map((h,i)=><RememberedDetails memoryKey={guideKey+':hint:'+i} key={i}><summary>Hint {i+1}</summary><p>{h}</p></RememberedDetails>)}</>}
  {tab==='editorial'&&<><h2>Editorial</h2>{editorial.approaches.map(a=><article className="guide-approach" key={a.name}><h3>{a.name}</h3><p>{a.idea}</p><ol>{a.steps.map(s=><li key={s}>{s}</li>)}</ol><div className="guide-complexity"><div><small>Time</small><strong>{a.time}</strong></div><div><small>Auxiliary space</small><strong>{a.space}</strong></div></div></article>)}<h3>Dry run</h3><ol>{editorial.dryRun.map(s=><li key={s}>{s.includes("\n")?<><span>{s.slice(0,s.indexOf("\n"))}</span><pre>{s.slice(s.indexOf("\n")+1)}</pre></>:s}</li>)}</ol><h3>Common mistakes</h3><ul>{editorial.mistakes.map(s=><li key={s}>{s}</li>)}</ul>{editorial.sourceCaution&&<div className="guide-example"><h3>Original source notes</h3><p>{editorial.sourceCaution}</p></div>}<RememberedDetails memoryKey={guideKey+':solution'}><summary>Reveal complete C++ solution</summary><pre className="guide-code" tabIndex={0} aria-label="C++ solution code, scroll horizontally for long lines"><code>{editorial.solution}</code></pre><p className="muted">Auxiliary space excludes storage of the input array unless stated otherwise.</p></RememberedDetails></>}
  {!onInput&&<Link className="btn primary" to={`/playground?problem=${problem.id}`}>Attempt this problem →</Link>}
 </section>
}

export function ProblemBank({module}:{module?:string}){
 const scope='bank:'+(module??'all'),[query,setQuery]=useSessionState(scope+':query','',isText),[filter,setFilter]=useSessionState(scope+':filter','all',oneOf(['all',...modules.map(m=>m.slug)])),[difficulty,setDifficulty]=useSessionState(scope+':difficulty','all',oneOf(['all','Foundation','Intermediate','Advanced'])),[status,setStatus]=useSessionState(scope+':status','all',oneOf(['all','done','todo']))
 const {rows,state}=useLearning();const all=problems.filter(p=>editorials[p.id]&&(!module||editorials[p.id].module===module));const topics=modules.filter(m=>all.some(p=>editorials[p.id].module===m.slug));const done=(id:string)=>{const r=rows.find(r=>r.problemId===id);return !!(r&&state[r.key]?.done)}
 const visible=all.filter(p=>(filter==='all'||editorials[p.id].module===filter)&&(difficulty==='all'||p.level===difficulty)&&(status==='all'||(status==='done'&&done(p.id))||(status==='todo'&&!done(p.id)))&&`${p.title} ${editorials[p.id].statement}`.toLowerCase().includes(query.trim().toLowerCase()))
 if(!all.length)return <section className="panel contentpanel spaced"><h2>Practice lessons</h2><p className="muted">Complete lessons for this module are pending. Original sources are available below.</p></section>
 return <section className="spaced guide-bank"><div className="sectionhead"><h2>Practice problems</h2><span className="muted">{visible.length} of {all.length} reviewed problems</span></div><div className="filters"><input aria-label="Search complete problems" placeholder="Search problems…" value={query} onChange={e=>setQuery(e.target.value)}/>{!module&&<select aria-label="Filter practice topic" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All topics</option>{topics.map(m=><option key={m.slug} value={m.slug}>{m.title}</option>)}</select>}<select aria-label="Filter difficulty" value={difficulty} onChange={e=>setDifficulty(e.target.value)}><option value="all">All difficulties</option>{['Foundation','Intermediate','Advanced'].map(l=><option key={l}>{l}</option>)}</select><select aria-label="Filter progress" value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All statuses</option><option value="todo">Not marked complete</option><option value="done">Marked complete</option></select></div><RememberedRegion className="panel practice-table-wrap" memoryKey={JSON.stringify([scope,query,filter,difficulty,status])}><table className="practice-table"><thead><tr><th scope="col">Status</th><th scope="col">Problem</th><th scope="col">Topic</th><th scope="col">Difficulty</th><th scope="col">Editorial</th><th scope="col">Practice</th></tr></thead><tbody>{visible.map(p=><tr key={p.id}><td><span className={done(p.id)?'is-complete':'muted'} aria-label={done(p.id)?'Marked complete':'Not marked complete'}>{done(p.id)?'✓':'○'}</span></td><th scope="row"><Link to={`/problem/${p.id}`}>{p.title}</Link></th><td>{modules.find(m=>m.slug===editorials[p.id].module)?.title??editorials[p.id].module}</td><td><span className={`sheet-level ${p.level.toLowerCase()}`}>{p.level}</span></td><td><Link to={`/problem/${p.id}?tab=editorial`}>Read</Link></td><td><Link to={`/playground?problem=${p.id}`}>Solve →</Link></td></tr>)}{!visible.length&&<tr><td colSpan={6}>No matching problems. Try a different filter.</td></tr>}</tbody></table></RememberedRegion><p className="muted">Completion follows the roadmap checklist, not automated grading.</p></section>
}
