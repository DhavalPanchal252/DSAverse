import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json')
test('Sliding Window: all 13 source paths map uniquely to complete installed lessons',()=>{
 assert.equal(data.problems.length,13)
 assert.equal(sources.length,13)
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 const all=Object.values(editorials).filter(e=>e.module==='sliding-window'&&e.sourcePath)
 assert.equal(all.length,13);assert.equal(new Set(all.map(e=>e.sourcePath)).size,13)
 assert.ok(problems.length>=302)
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
const arrays=new Set(['longest-at-most-sum','card-points','max-ones','two-fruit-types','binary-sum','nice-subarrays','exact-k-distinct'])
function oracle(id,input){
 const name=id.replace(/^window-/,'')
 const lines=input.replace(/\r\n/g,'\n').split('\n')
 let a,k,t
 if(arrays.has(name)){
  a=lines[1].trim()?lines[1].trim().split(/\s+/).map(Number):[]
  assert.equal(a.length,Number(lines[0]))
  k=Number(lines[2])
 }else{a=lines[0];k=Number(lines[1]);t=lines[1]}
 const n=a.length
 // Independently check the closed forms of large stress cases, avoiding quadratic enumeration.
 if(n>1000){
  const constant=[...a].every(x=>x===a[0]),tri=n*(n+1)/2
  switch(name){
   case 'longest-at-most-sum':assert.ok(constant&&a[0]>0);return Math.min(n,Math.floor(k/a[0]))
   case 'card-points':assert.ok(constant);return a[0]*k
   case 'unique-substring':assert.ok(constant);return 1
   case 'max-ones':assert.ok(constant&&a[0]===0);return k
   case 'two-fruit-types':assert.ok(new Set(a).size<=2);return n
   case 'k-distinct-substring':assert.ok(new Set(a).size<=k);return n
   case 'character-replacement':assert.ok(constant);return n
   case 'binary-sum':assert.ok(constant&&a[0]===0&&k===0);return tri
   case 'nice-subarrays':assert.ok(constant&&a[0]%2===0&&k===0);return tri
   case 'all-three-characters':assert.ok([...a].every((c,i)=>c==='abc'[i%3]));return (n-1)*(n-2)/2
   case 'exact-k-distinct':assert.ok(constant&&k===1);return tri
   case 'minimum-substring':assert.equal(a,'a'.repeat(n-2)+'BC');return t==='ABC'?'NONE':'aBC'
   case 'minimum-subsequence':assert.equal(a,'a'.repeat(n-1)+'b');assert.equal(t,'a'.repeat(99)+'b');return t
  }
 }
 if(name==='card-points'){
  const sum=x=>x.reduce((s,v)=>s+v,0)
  let best=-Infinity
  for(let l=0;l<=k;l++)best=Math.max(best,sum(a.slice(0,l))+sum(a.slice(n-k+l)))
  return best
 }
 let best=0,count=0,min=null
 for(let l=0;l<n;l++)for(let r=l+1;r<=n;r++){
  const w=a.slice(l,r),size=r-l
  const freq=new Map()
  for(const x of w)freq.set(x,(freq.get(x)??0)+1)
  let ok
  switch(name){
   case 'longest-at-most-sum':ok=w.reduce((s,v)=>s+v,0)<=k;break
   case 'max-ones':ok=w.filter(v=>v===0).length<=k;break
   case 'two-fruit-types':ok=freq.size<=2;break
   case 'unique-substring':ok=freq.size===size;break
   case 'k-distinct-substring':ok=freq.size<=k;break
   case 'character-replacement':ok=size-Math.max(...freq.values())<=k;break
   case 'binary-sum':ok=w.reduce((s,v)=>s+v,0)===k;break
   case 'nice-subarrays':ok=w.filter(v=>v%2!==0).length===k;break
   case 'all-three-characters':ok=freq.has('a')&&freq.has('b')&&freq.has('c');break
   case 'exact-k-distinct':ok=freq.size===k;break
   case 'minimum-substring':{
    ok=true
    for(const c of t){const remaining=(freq.get(c)??0)-1;freq.set(c,remaining);if(remaining<0)ok=false}
    break
   }
   case 'minimum-subsequence':{
    // Distinct implementation from the production prefix DP: repeatedly find the next occurrence.
    let index=0;ok=true
    for(const c of t){const next=w.indexOf(c,index);if(next<0){ok=false;break}index=next+1}
    break
   }
   default:throw Error(name)
  }
  if(ok){count++;best=Math.max(best,size);if(min===null||size<min.length)min=w}
 }
 if(['binary-sum','nice-subarrays','all-three-characters','exact-k-distinct'].includes(name))return count
 if(['minimum-substring','minimum-subsequence'].includes(name))return min??'NONE'
 return best
}
test('Independent interval enumeration and large-case closed forms agree with all 2,985 cases',()=>{
 let count=0
 for(const p of data.problems){
  const all=[...p.samples,...extra[p.id]],seen=new Set()
  for(const s of all){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(String(oracle(p.id,s.input)),s.expected,p.id),p.id+' fixture '+count)
   count++
  }
 }
 assert.equal(count,2985)
})
