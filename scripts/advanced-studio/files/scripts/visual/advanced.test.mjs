import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { specs,buildTrace } from '../../apps/web/src/visual/engine.ts'
import { advancedSpecs } from '../../apps/web/src/visual/advanced.ts'
import { studioPresets,validStudioState,initialStudioState,compareSorting,filterStudioSpecs } from '../../apps/web/src/visual/studio-model.ts'
import { studioLessonLinks,studioAlgorithmsForLesson } from '../../apps/web/src/visual/studio-links.ts'
import { problems,editorials } from '../../apps/web/src/arena/problems.ts'
let seed=145087
const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
const last=(id,raw)=>buildTrace(id,raw).frames.at(-1)
const heapOK=a=>a.every((v,i)=>i===0||a[Math.floor((i-1)/2)]<=v)
test('nine new specs, 40 extra presets, valid links and independent bounded frame snapshots',()=>{
 assert.equal(advancedSpecs.length,9);assert.equal(specs.length,23)
 let count=0
 for(const spec of advancedSpecs){
  const link=studioLessonLinks[spec.id];assert.ok(problems.some(p=>p.id===link.id)&&editorials[link.id]);assert.ok(studioAlgorithmsForLesson(link.id).includes(spec.id))
  assert.ok(filterStudioSpecs(spec.name).includes(spec))
  for(const p of studioPresets(spec)){
   count++
   const t=buildTrace(spec.id,p.value)
   assert.ok(t.frames.length>1&&t.frames.length<5000,spec.id)
   assert.notEqual(t.frames.at(-1).result,undefined)
   for(const [i,f] of t.frames.entries()){
    assert.ok(f.line>=0&&f.line<spec.code.length,spec.id)
    assert.ok([...f.active,...f.done].every(v=>Number.isInteger(v)&&v>=0&&v<f.cells.length),spec.id)
    if(i){
     const prev=t.frames[i-1];assert.notEqual(f.cells,prev.cells);assert.notEqual(f.variables,prev.variables)
     assert.ok(f.operations>=prev.operations&&f.writes>=prev.writes)
     if(f.detail&&prev.detail)assert.notEqual(f.detail,prev.detail)
    }
   }
   assert.ok(validStudioState(spec.id,{...initialStudioState(p.value),step:t.frames.length-1}))
  }
 }
 assert.equal(count,40)
})
test('merge and three-way quicksort match native numeric sorting for 240 varied arrays each',()=>{
 for(let k=0;k<240;k++){
  const a=Array.from({length:2+rand(11)},()=>rand(31)-15)
  for(const id of ['merge','quick']){
   const t=buildTrace(id,a.join(','))
   assert.deepEqual(t.frames.at(-1).cells,[...a].sort((a,b)=>a-b))
   assert.equal(t.frames.at(-1).done.length,a.length)
   for(const f of t.frames){
    const d=f.detail
    if(d?.type==='merge'){
     assert.ok(d.left.every((v,i)=>i===0||v>=d.left[i-1]));assert.ok(d.right.every((v,i)=>i===0||v>=d.right[i-1]))
     assert.equal(d.k-d.lo,d.i+d.j)
     assert.deepEqual(f.cells.slice(d.lo,d.k),[...d.left.slice(0,d.i),...d.right.slice(0,d.j)].sort((a,b)=>a-b))
    }
    if(d?.type==='partition'){
     assert.ok(f.cells.slice(d.lo,d.lt).every(v=>v<d.pivot))
     assert.ok(f.cells.slice(d.lt,d.i).every(v=>v===d.pivot))
     assert.ok(f.cells.slice(d.gt+1,d.hi+1).every(v=>v>d.pivot))
    }
   }
  }
 }
 const equal=last('quick','4,4,4,4,4,4');assert.equal(equal.operations,6);assert.equal(equal.writes,0)
 const t=buildTrace('merge','3,2,1,0')
 assert.equal(t.frames.at(-1).writes,8);assert.equal(t.frames.at(-1).operations,4)
 assert.equal(compareSorting('5,-2,5,1').length,5)
})
test('sorted two-pointer search matches brute-force pair existence and never reuses one index',()=>{
 for(let k=0;k<300;k++){
  const a=Array.from({length:2+rand(11)},()=>rand(19)-9).sort((x,y)=>x-y),target=rand(51)-25
  const found=a.some((v,i)=>a.slice(i+1).some(w=>v+w===target)),f=last('two-pointers',a.join(',')+';'+target)
  assert.equal(f.result.startsWith('YES'),found)
  if(found){const {left,right}=f.variables;assert.ok(left<right);assert.equal(a[left]+a[right],target)}
 }
 assert.throws(()=>buildTrace('two-pointers','5,1,4;5'),/ascending/)
})
test('monotonic sliding window matches brute-force maxima on 300 arrays and maintains deque invariants',()=>{
 for(let q=0;q<300;q++){
  const a=Array.from({length:2+rand(11)},()=>rand(21)-10),k=1+rand(a.length),trace=buildTrace('sliding-max',a.join(',')+';'+k)
  const expected=Array.from({length:a.length-k+1},(_,i)=>Math.max(...a.slice(i,i+k)))
  assert.deepEqual(trace.frames.at(-1).detail.output,expected)
  for(const f of trace.frames){
   const d=f.detail;if(!d?.deque)continue
   assert.ok(d.deque.every((v,i)=>i===0||v>d.deque[i-1]&&a[v]<a[d.deque[i-1]]))
   if(f.line===5||f.line===6||f.line===7)assert.ok(d.deque.every(v=>v>=d.left&&v<=d.right))
   if(f.line===6)assert.equal(d.output.at(-1),Math.max(...a.slice(d.left,d.right+1)))
  }
 }
})
test('choose/skip backtracking records exactly every index subset including duplicate sums',()=>{
 for(let k=0;k<70;k++){
  const a=Array.from({length:1+rand(6)},()=>rand(13)-6)
  const expected=Array.from({length:2**a.length},(_,mask)=>a.reduce((sum,v,i)=>sum+((mask>>i)&1?v:0),0)).sort((x,y)=>x-y)
  const trace=buildTrace('subset-sums',a.join(',')),leaves=trace.frames.filter(f=>f.line===1)
  assert.deepEqual(leaves.map(f=>f.variables.sum).sort((x,y)=>x-y),expected)
  assert.deepEqual(trace.frames.at(-1).result.split(', ').map(Number),expected)
  for(const f of trace.frames){const d=f.detail;if(d?.type==='subsets')assert.equal(d.chosen.reduce((s,i)=>s+a[i],0),f.variables.sum)}
  assert.deepEqual(trace.frames.at(-1).detail.chosen,[])
 }
})
test('N-Queens counts and every recorded board match known solutions for sizes 1–6',()=>{
 const counts=[0,1,0,0,2,10,4]
 for(let n=1;n<=6;n++){
  const trace=buildTrace('n-queens',String(n)),leaves=trace.frames.filter(f=>f.line===1)
  assert.equal(leaves.length,counts[n]);assert.equal(trace.frames.at(-1).detail.count,counts[n])
  const keys=new Set()
  for(const f of trace.frames){
   const d=f.detail;if(d?.type!=='queens')continue
   assert.equal(f.cells.filter(v=>v==='Q').length,d.queens.length)
   assert.ok(d.queens.every((col,r)=>d.queens.slice(0,r).every((other,k)=>other!==col&&Math.abs(other-col)!==r-k)))
   if(f.line===1){assert.equal(d.queens.length,n);keys.add(d.queens.join(','))}
   if(d.conflicts.length){assert.equal(f.line,3);assert.ok(d.conflicts.every(i=>f.cells[i]==='Q'))}
  }
  assert.equal(keys.size,counts[n]);assert.ok(trace.frames.at(-1).cells.every(v=>v===''))
  assert.equal(trace.frames.at(-1).detail.lastSolution?.length??0,counts[n]?n:0)
 }
})
test('min-heap agrees with a reference priority queue over 180 command sequences',()=>{
 for(let k=0;k<180;k++){
  const input=[],pending=[],expectedRemoved=[]
  for(let i=0;i<16;i++)if(rand(3)>0){const value=rand(31)-15;pending.push(value);input.push('+'+value)}
  else{input.push('-');if(pending.length){pending.sort((x,y)=>x-y);expectedRemoved.push(pending.shift())}}
  const trace=buildTrace('min-heap',input.join(',')),f=trace.frames.at(-1)
  assert.deepEqual([...f.cells].sort((x,y)=>x-y),pending.sort((x,y)=>x-y));assert.deepEqual(f.detail.removed,expectedRemoved)
  for(const frame of trace.frames)if(frame.detail.phase==='settled')assert.ok(heapOK(frame.cells))
 }
})
test('0/1 knapsack agrees with exhaustive subsets, supports negative values and highlights previous-row dependencies',()=>{
 for(let k=0;k<120;k++){
  const n=1+rand(6),weights=Array.from({length:n},()=>1+rand(8)),values=Array.from({length:n},()=>rand(31)-10),W=rand(13)
  let best=0
  for(let mask=0;mask<2**n;mask++){
   let w=0,v=0;for(let i=0;i<n;i++)if(mask>>i&1){w+=weights[i];v+=values[i]}
   if(w<=W)best=Math.max(best,v)
  }
  const trace=buildTrace('knapsack',weights.join(',')+';'+values.join(',')+';'+W)
  assert.equal(Number(trace.frames.at(-1).result),best)
  for(const f of trace.frames){const d=f.detail;if(d.dependencies.length)assert.ok(d.dependencies.every(index=>Math.floor(index/d.columns.length)===d.row-1&&f.done.includes(index)))}
 }
})
test('LCS length agrees with exhaustive subsequences on 120 short string pairs, including empty strings',()=>{
 const subsequence=(s,t)=>{let j=0;for(const c of t)if(c===s[j])j++;return j===s.length}
 for(let k=0;k<120;k++){
  const a=Array.from({length:rand(9)},()=> 'ABC'[rand(3)]).join(''),b=Array.from({length:rand(9)},()=> 'ABC'[rand(3)]).join('')
  let best=0
  for(let mask=0;mask<2**a.length;mask++){const s=[...a].filter((_,i)=>mask>>i&1).join('');if(subsequence(s,b))best=Math.max(best,s.length)}
  const trace=buildTrace('lcs',(a||'-')+';'+(b||'-'));assert.equal(Number(trace.frames.at(-1).result),best)
  for(const f of trace.frames){const d=f.detail;if(d.dependencies.length)assert.ok(d.dependencies.every(index=>f.done.includes(index)&&index<d.row*d.columns.length+d.column))}
 }
})
test('rejects invalid inputs while preserving previous-state contract, and UI exposes accessible rich renderers',()=>{
 for(const [id,input] of [['merge','3,'],['quick','100,1'],['two-pointers','1,2;199'],['sliding-max','1,2;0'],['sliding-max','1,2;3'],['subset-sums','1,2,3,4,5,6,7'],['n-queens','7'],['n-queens','0'],['min-heap','+'],['min-heap','++2'],['knapsack','0,2;1,2;4'],['knapsack','2,3;5;5'],['knapsack','2;5;13'],['lcs','ABCDEFGHI;B'],['lcs','ABC;B C']])assert.throws(()=>buildTrace(id,input),undefined,id)
 const ui=readFileSync(new URL('../../apps/web/src/visual/AdvancedDiagram.tsx',import.meta.url),'utf8')
 for(const token of ['Merge buffers','Three-way partition','Monotonic deque','Recently recorded sums','Last recorded arrangement','Heap array','DP state table','scope="col"','scope="row"','is-dependency','aria-label'])assert.ok(ui.includes(token),token)
})
