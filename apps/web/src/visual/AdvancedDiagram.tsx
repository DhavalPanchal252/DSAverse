import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import type { Frame } from './engine'
import type { AdvancedDetail } from './advanced'

type Detail<T extends AdvancedDetail['type']>=Extract<AdvancedDetail,{type:T}>
const cellClass=(frame:Frame,i:number)=>frame.active.includes(i)?'is-active':frame.done.includes(i)?'is-done':''
const cx=(...names:(string|false|undefined)[])=>names.filter(Boolean).join(' ')

function SmallCells({values,consumed=0,label}:{values:(number|string)[];consumed?:number;label:string}){
 return <div className="studio-small-cells" aria-label={label}>{values.length?values.map((v,i)=><span key={i} className={cx('studio-small-cell',i<consumed&&'is-consumed',consumed>0&&i===consumed&&'is-next')}>{v}</span>):<span className="studio-inline-empty">Empty</span>}</div>
}
export function SortingDiagram({frame,children}:{frame:Frame;children:ReactNode}){
 const d=frame.detail
 return <div className="studio-advanced-sort">
  {children}
  <div className="studio-sort-detail">
   {d?.type==='merge'?<>
    <div className="studio-detail-heading"><strong>Merge buffers</strong><span className="mono">Range [{d.lo}, {d.hi}] · write {d.k<=d.hi?d.k:'complete'}</span></div>
    <div className="studio-buffer-grid"><div><span>Left · next {d.i<d.left.length?d.i:'—'}</span><SmallCells values={d.left} consumed={d.i} label="Left merge buffer"/></div><div><span>Right · next {d.j<d.right.length?d.j:'—'}</span><SmallCells values={d.right} consumed={d.j} label="Right merge buffer"/></div></div>
   </>:d?.type==='partition'?<>
    <div className="studio-detail-heading"><strong>Three-way partition</strong><span className="mono">Pivot {d.pivot} · [{d.lo}, {d.hi}]</span></div>
    <div className="studio-partition-scroll"><div className="studio-partition-strip" aria-label="Current partition regions">{frame.cells.map((v,i)=>{
     const zone=i<d.lo||i>d.hi?'outside':i<d.lt?'less':i<d.i?'equal':i<=d.gt?'unknown':'greater'
     return <div key={i} className={cx('studio-partition-unit',`is-${zone}`)}><span className="studio-partition-value">{v}</span><small>{zone==='outside'?'—':zone==='less'?'<':zone==='equal'?'=':zone==='unknown'?'?':'>'}</small></div>
    })}</div></div>
    <div className="studio-detail-key"><span><i className="is-less"/>Smaller</span><span><i className="is-equal"/>Equal</span><span><i className="is-unknown"/>Unclassified</span><span><i className="is-greater"/>Greater</span></div>
   </>:<div className="studio-detail-heading"><strong>{frame.result!==undefined?'Sorting complete':'Active range'}</strong><span className="mono">{typeof frame.variables.lo==='number'?`[${frame.variables.lo}, ${frame.variables.hi}]`:'Full array'}</span></div>}
  </div>
 </div>
}
function WindowDiagram({frame,d}:{frame:Frame;d:Detail<'window'>}){
 const pair=d.deque===undefined
 return <div className="studio-advanced-body studio-window">
  <div className="studio-detail-heading"><strong>{pair?'Candidate interval':'Current window'}</strong><span className="mono">{d.right<d.left?'Empty':`[${d.left}, ${d.right}]`}</span></div>
  <div className="studio-advanced-scroll" tabIndex={0} aria-label={pair?'Two-pointer array':'Sliding window array'}><div className="studio-linear">
   {frame.cells.map((v,i)=>{
    const pointers=[i===d.left?'L':'',i===d.right?'R':''].filter(Boolean).join(' / ')
    return <div className={cx('studio-cell-wrap','studio-window-unit',(i<d.left||i>d.right)&&'is-excluded')} key={i}><span className="studio-pointer">{pointers}</span><div className={cx('studio-cell',cellClass(frame,i))}>{v}</div><span className="studio-index">{i}</span></div>
   })}
  </div></div>
  {!pair&&<div className="studio-window-lanes"><div><div className="studio-detail-heading"><strong>Monotonic deque</strong><span>Front → Back</span></div><div className="studio-small-cells" aria-label="Deque indices and values">{d.deque!.length?d.deque!.map((i,k)=><span key={i} className={cx('studio-deque-cell',k===0&&'is-front')}><b>{frame.cells[i]}</b><small>i={i}</small></span>):<span className="studio-inline-empty">Empty deque</span>}</div></div><div><div className="studio-detail-heading"><strong>Window maxima</strong><span>{d.output!.length} emitted</span></div><SmallCells values={d.output!} label="Window maxima output"/></div></div>}
  {pair&&<div className="studio-window-target"><span>Target <b className="mono">{frame.variables.target}</b></span><span>Current sum <b className="mono">{frame.variables.sum??'—'}</b></span></div>}
 </div>
}
function SubsetDiagram({frame,d}:{frame:Frame;d:Detail<'subsets'>}){
 return <div className="studio-advanced-body">
  <div className="studio-detail-heading"><strong>Choose or skip</strong><span className="mono">{d.decided}/{frame.cells.length} decisions</span></div>
  <div className="studio-advanced-scroll"><div className="studio-linear">{frame.cells.map((v,i)=><div key={i} className={cx('studio-cell-wrap',i<d.decided&&!d.chosen.includes(i)&&'is-excluded')}><span className="studio-pointer">{d.chosen.includes(i)?'take':i<d.decided?'skip':'open'}</span><div className={cx('studio-cell',d.chosen.includes(i)&&'is-done',frame.active.includes(i)&&'is-active')}>{v}</div><span className="studio-index">{i}</span></div>)}</div></div>
  <div className="studio-window-lanes"><div><div className="studio-detail-heading"><strong>Current selection</strong><span>Sum {frame.variables.sum}</span></div><SmallCells values={d.chosen.map(i=>frame.cells[i])} label="Selected values"/></div><div><div className="studio-detail-heading"><strong>Recently recorded sums</strong><span>{d.count} / {2**frame.cells.length}</span></div><SmallCells values={d.recent} label="Last eight collected sums"/></div></div>
 </div>
}
function QueensDiagram({frame,d}:{frame:Frame;d:Detail<'queens'>}){
 const preview=frame.result!==undefined&&d.lastSolution!==null,queens=preview?d.lastSolution!:d.queens
 return <div className="studio-queens">
  <div className="studio-detail-heading"><strong>{preview?'Last recorded arrangement':'Search board'}</strong><span className="mono">{d.count} solution{d.count===1?'':'s'}</span></div>
  <div className="studio-chessboard" role="img" aria-label={`${d.n} by ${d.n} chessboard. ${queens.map((c,r)=>`Row ${r+1} column ${c+1}`).join('; ')||'No queens placed'}${d.conflicts.length?'; candidate conflicts with placed queens':''}`} style={{gridTemplateColumns:`repeat(${d.n}, minmax(0, 1fr))`,width:`${Math.min(d.n*38,228)}px`}}>
   {Array.from({length:d.n*d.n},(_,i)=>{
    const row=Math.floor(i/d.n),col=i%d.n,queen=queens[row]===col
    return <div key={i} className={cx('studio-square',(row+col)%2===1&&'is-dark',queen&&'is-queen',!preview&&d.candidate===i&&'is-candidate',!preview&&d.conflicts.includes(i)&&'is-conflict',!preview&&d.candidate===i&&d.conflicts.length>0&&'is-rejected')} title={`Row ${row+1}, column ${col+1}`}>{queen?'♛':!preview&&d.candidate===i&&d.conflicts.length?'×':''}</div>
   })}
  </div>
  <div className="studio-detail-key"><span><i className="is-equal"/>Queen</span><span><i className="is-unknown"/>Candidate</span><span><i className="is-conflict"/>Conflict</span>{preview&&<span>Search finished; board reset.</span>}</div>
 </div>
}
function HeapDiagram({frame,d}:{frame:Frame;d:Detail<'heap'>}){
 const n=frame.cells.length,maxDepth=n?Math.floor(Math.log2(n)):0,height=64+60*maxDepth
 const points=frame.cells.map((_,i)=>{const level=Math.floor(Math.log2(i+1));return {x:24+592*((i-(2**level-1)+.5)/2**level),y:30+level*60}})
 return <div className="studio-advanced-body studio-heap">
  <div className="studio-detail-heading"><strong>{d.phase==='sifting'?'Restoring heap order':d.phase==='settled'?'Heap order satisfied':'Min-heap'}</strong><span className="mono">Root {frame.cells[0]??'—'}</span></div>
  {n>0?<div className="studio-heap-tree-scroll"><svg className="studio-heap-tree" viewBox={`0 0 640 ${height}`} role="img" aria-label={`Heap tree in level order: ${frame.cells.join(', ')}`}>
   {points.slice(1).map((p,i)=>{const parent=points[Math.floor(i/2)];return <line key={i} x1={parent.x} y1={parent.y} x2={p.x} y2={p.y} className={cx('studio-edge',frame.active.includes(i+1)&&frame.active.includes(Math.floor(i/2))&&'is-active')}/>})}
   {points.map((p,i)=><g key={i}><circle cx={p.x} cy={p.y} r={maxDepth===4?15:19} className={cx('studio-node',cellClass(frame,i))}/><text x={p.x} y={p.y+4} className="studio-heap-node-label">{frame.cells[i]}</text><text x={p.x} y={p.y+28} className="studio-heap-index">{i}</text></g>)}
  </svg></div>:<div className="studio-heap-empty">Empty heap</div>}
  <div className="studio-window-lanes"><div><div className="studio-detail-heading"><strong>Heap array</strong><span>Level order</span></div><SmallCells values={frame.cells} label="Heap array"/></div><div><div className="studio-detail-heading"><strong>Extracted minima</strong><span>{d.removed.length}</span></div><SmallCells values={d.removed} label="Extracted minima"/></div></div>
 </div>
}
function MatrixDiagram({frame,d}:{frame:Frame;d:Detail<'matrix'>}){
 const scroll=useRef<HTMLDivElement>(null),current=useRef<HTMLTableCellElement>(null)
 useEffect(()=>{
  const area=scroll.current,cell=current.current
  if(!area||!cell)return
  const a=area.getBoundingClientRect(),c=cell.getBoundingClientRect(),rowHeader=cell.parentElement?.firstElementChild?.getBoundingClientRect().width??0
  if(c.left<a.left+rowHeader)area.scrollLeft-=a.left+rowHeader-c.left
  else if(c.right>a.right)area.scrollLeft+=c.right-a.right
  if(c.top<a.top+32)area.scrollTop-=a.top+32-c.top
  else if(c.bottom>a.bottom)area.scrollTop+=c.bottom-a.bottom
 },[d.row,d.column])
 return <div className="studio-advanced-body studio-matrix">
  <div className="studio-detail-heading"><strong>DP state table</strong><span className="mono">dp[{d.row}][{d.column}]</span></div>
  <div ref={scroll} className="studio-matrix-scroll" tabIndex={0} aria-label="Scrollable dynamic programming table">
   <table><thead><tr><th scope="col">{d.rows[0]==='0 items'?'Item / capacity':'i / j'}</th>{d.columns.map((c,j)=><th scope="col" key={j} className={j===d.column?'is-axis':''}><span>{c}</span>{c!==String(j)&&<small>{j}</small>}</th>)}</tr></thead><tbody>{d.rows.map((r,i)=><tr key={i}><th scope="row" className={i===d.row?'is-axis':''}>{r}</th>{d.columns.map((_,j)=>{
    const index=i*d.columns.length+j,active=i===d.row&&j===d.column,dependency=d.dependencies.includes(index)
    return <td key={j} ref={active?current:undefined} className={cx('studio-matrix-cell',frame.done.includes(index)&&'is-filled',dependency&&'is-dependency',active&&'is-current')} aria-label={`dp[${i}][${j}]: ${frame.cells[index]}${active?', current state':''}${dependency?', dependency':''}`}>{frame.cells[index]}</td>
   })}</tr>)}</tbody></table>
  </div>
  <div className="studio-detail-key"><span><i className="is-unknown"/>Current</span><span><i className="is-dependency"/>Dependency</span><span><i className="is-equal"/>Computed</span></div>
 </div>
}
export function AdvancedDiagram({frame}:{frame:Frame}){
 const d=frame.detail
 if(!d)return null
 switch(d.type){
  case 'window':return <WindowDiagram frame={frame} d={d}/>
  case 'subsets':return <SubsetDiagram frame={frame} d={d}/>
  case 'queens':return <QueensDiagram frame={frame} d={d}/>
  case 'heap':return <HeapDiagram frame={frame} d={d}/>
  case 'matrix':return <MatrixDiagram frame={frame} d={d}/>
  default:return null
 }
}
