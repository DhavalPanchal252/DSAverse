import type { KeyboardEvent, PointerEvent } from 'react'
export function Splitter({axis,value,onChange}:{axis:'horizontal'|'vertical';value:number;onChange:(n:number)=>void}){
 const min=axis==='vertical'?28:35,max=axis==='vertical'?58:70
 const clamp=(n:number)=>Math.max(min,Math.min(max,Math.round(n)))
 function key(e:KeyboardEvent<HTMLButtonElement>){const delta=axis==='vertical'?(e.key==='ArrowLeft'?-2:e.key==='ArrowRight'?2:0):(e.key==='ArrowUp'?-2:e.key==='ArrowDown'?2:0);if(delta||e.key==='Home'||e.key==='End'){e.preventDefault();onChange(clamp(e.key==='Home'?min:e.key==='End'?max:value+delta))}}
 function move(e:PointerEvent<HTMLButtonElement>){if(!e.currentTarget.hasPointerCapture(e.pointerId))return;const r=e.currentTarget.parentElement?.getBoundingClientRect();if(!r)return;onChange(clamp(axis==='vertical'?(e.clientX-r.left)/r.width*100:(e.clientY-r.top)/r.height*100))}
 return <button type="button" className={`arena-divider ${axis}`} role="separator" aria-label={axis==='vertical'?'Resize description and editor':'Resize editor and console'} aria-orientation={axis} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} onKeyDown={key} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);move(e)}} onPointerMove={move} onPointerUp={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)}}/>
}
