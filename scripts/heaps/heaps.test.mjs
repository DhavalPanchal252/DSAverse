import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json')
test('Heaps: all 12 source files map to unique complete practice lessons',()=>{
 assert.equal(data.problems.length,12)
 assert.equal(sources.length,12)
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 const all=Object.values(editorials).filter(e=>e.module==='heaps'&&e.sourcePath)
 assert.equal(all.length,12);assert.equal(new Set(all.map(e=>e.sourcePath)).size,12)
 for(const p of data.problems){
  const e=editorials[p.id]
  assert.deepEqual(e,data.editorials[p.id])
  assert.deepEqual(problems.find(x=>x.id===p.id),p)
  assert.equal(problemForSource(e.sourcePath)?.id,p.id)
  assert.equal(p.samples.length,3)
  assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3)
  assert.ok(p.starter.includes('TODO'))
 }
})
const arrayIds=new Set(['kth-largest','kth-smallest','nearly-sorted','consecutive-groups','connect-ropes','top-k-frequent'])
const fmt=a=>a.length?a.join(' '):'EMPTY'
function oracle(id,input){
 const name=id.replace(/^heap-/,'')
 const w=input.trim().split(/\s+/)
 const nums=()=>w.map(Number)
 if(name==='binary-heap-initialization')return w[0]+' 0'
 if(name==='min-heap-insert'){
  const [cap,n,...a]=nums(),heap=[]
  assert.equal(a.length,n)
  for(const x of a.slice(0,cap)){
   heap.push(x)
   // Array-level heap order: repair only the ancestor chain of the new leaf.
   for(let i=heap.length-1;i>0;){
    const p=Math.floor((i-1)/2)
    if(heap[p]<=heap[i])break
    ;[heap[p],heap[i]]=[heap[i],heap[p]]
    i=p
   }
  }
  for(let i=1;i<heap.length;i++)assert.ok(heap[Math.floor((i-1)/2)]<=heap[i])
  assert.deepEqual([...heap].sort((a,b)=>a-b),a.slice(0,cap).sort((a,b)=>a-b))
  return [...Array(Math.max(0,n-cap)).fill('OVERFLOW'),fmt(heap)].join(' ')
 }
 if(arrayIds.has(name)){
  const n=Number(w[0]),a=w.slice(1,1+n).map(Number),k=Number(w[1+n])
  assert.equal(a.length,n)
  switch(name){
   case 'kth-largest':return a.sort((x,y)=>y-x)[k-1]
   case 'kth-smallest':return a.sort((x,y)=>x-y)[k-1]
   case 'nearly-sorted':{
    const sorted=a.map((v,i)=>({v,i})).sort((x,y)=>x.v-y.v||x.i-y.i)
    sorted.forEach((x,i)=>assert.ok(Math.abs(x.i-i)<=k))
    return fmt(sorted.map(x=>x.v))
   }
   case 'consecutive-groups':{
    if(n%k)return 'NO'
    // Use an independent sorted-array marking oracle.
    const sorted=[...a].sort((x,y)=>x-y),taken=Array(n).fill(false)
    for(let i=0;i<n;i++){
     if(taken[i])continue
     taken[i]=true;let seek=i+1
     for(let j=1;j<k;j++){
      const target=sorted[i]+j
      while(seek<n&&(taken[seek]||sorted[seek]<target))seek++
      if(seek===n||sorted[seek]!==target)return 'NO'
      taken[seek++]=true
     }
    }
    return 'YES'
   }
   case 'connect-ropes':{
    // Sort before each join rather than using a priority queue;
    // the generator also exhaustively tries all merge pairs for small fixtures.
    let total=0
    while(a.length>1){a.sort((x,y)=>x-y);const v=a.shift()+a.shift();total+=v;a.push(v)}
    return total
   }
   case 'top-k-frequent':{
    const freq=new Map()
    for(const x of a)freq.set(x,(freq.get(x)??0)+1)
    return fmt([...freq.keys()].sort((x,y)=>freq.get(y)-freq.get(x)||x-y).slice(0,k))
   }
  }
 }
 if(name==='merge-k-lists'){
  const k=Number(w[0]);let pos=1;const a=[]
  for(let i=0;i<k;i++){
   const n=Number(w[pos++]),row=w.slice(pos,pos+n).map(Number);pos+=n
   row.forEach((x,i)=>{if(i)assert.ok(row[i-1]<=x)})
   a.push(...row)
  }
  assert.equal(pos,w.length)
  return fmt(a.sort((x,y)=>x-y))
 }
 if(name==='task-scheduler'){
  const n=Number(w[0]),c=Number(w[1]),a=w.slice(2)
  assert.equal(a.length,n)
  if(!n)return 0
  const counts=new Map()
  for(const x of a)counts.set(x,(counts.get(x)??0)+1)
  const f=Math.max(...counts.values()),same=[...counts.values()].filter(v=>v===f).length
  // Independent frame formula, compared against the native cycle simulator.
  return Math.max(n,(f-1)*(c+1)+same)
 }
 if(name==='kth-largest-stream'){
  const [k,n,q,...values]=nums(),a=values.slice(0,n),b=values.slice(n),res=[]
  assert.equal(b.length,q)
  for(const x of b){a.push(x);a.sort((x,y)=>y-x);res.push(a.length<k?'NONE':a[k-1])}
  return fmt(res)
 }
 if(name==='median-stream'){
  const a=[],res=[];let pos=1
  for(let i=0;i<Number(w[0]);i++){
   const op=w[pos++]
   if(op==='ADD'){
    const v=Number(w[pos++]);let l=0,r=a.length
    while(l<r){const m=Math.floor((l+r)/2);if(a[m]<v)l=m+1;else r=m}
    a.splice(l,0,v)
   }else{
    assert.equal(op,'MEDIAN')
    const m=a.length
    res.push(m?((a[Math.floor(m/2)]+a[Math.floor((m-1)/2)])/2).toFixed(1):'NONE')
   }
  }
  assert.equal(pos,w.length)
  return fmt(res)
 }
 throw Error(name)
}
test('Independent sorting, frequency, schedule formula, and stream oracles agree with all 3,199 examples and fixtures',()=>{
 let count=0
 for(const p of data.problems){
  const all=[...p.samples,...extra[p.id]],seen=new Set()
  for(const s of all){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(String(oracle(p.id,s.input)),s.expected,p.id),p.id+' fixture '+count)
   count++
  }
 }
 assert.equal(count,3199)
})
