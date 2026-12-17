import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
registerHooks({resolve(specifier,context,next){if(context.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(specifier))return next(specifier+'.ts',context);return next(specifier,context)}})
const {buildSheet,stats}=await import('../../apps/web/src/roadmap/model.ts')
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json'),manifest=read('./all-dp-source-map.json')
test('DP Part 1: exact six 1D source mappings, 58-file DP inventory, and original 58 graph lessons',()=>{
 assert.equal(data.problems.length,6);assert.equal(sources.length,6);assert.equal(manifest.length,58)
 assert.equal(new Set(manifest.map(s=>s.path)).size,58)
 assert.ok(manifest.every(s=>/^[a-f0-9]{40}$/.test(s.sha)))
 assert.deepEqual(sources.map(s=>s.path).sort(),manifest.filter(s=>s.path.startsWith('19_DP/1_DP_1D/')).map(s=>s.path).sort())
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 const one=Object.values(editorials).filter(e=>e.module==='dp'&&e.sourcePath?.startsWith('19_DP/1_DP_1D/'))
 assert.equal(one.length,6);assert.deepEqual(one.map(e=>e.sourcePath).sort(),sources.map(s=>s.path).sort())
 assert.equal(Object.values(editorials).filter(e=>e.module==='graphs'&&e.sourcePath?.startsWith('18_Graphs/')).length,58)
 const rows=buildSheet(manifest.map((s,i)=>({module:'dp',path:s.path,id:String(i+1).padStart(24,'0'),title:s.path.split('/').at(-1),bytes:100,lines:10}))).find(m=>m.module.slug==='dp').rows
 assert.equal(rows.length,58)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith('19_DP/1_DP_1D/')&&r.problemId).length,6)
 // Remaining folders may become ready in subsequent milestones.
 assert.ok(stats(rows,{}).ready>=6)
 for(const p of data.problems){
  const e=editorials[p.id]
  assert.deepEqual(e,data.editorials[p.id]);assert.deepEqual(problems.find(x=>x.id===p.id),p)
  assert.equal(problemForSource(e.sourcePath)?.id,p.id);assert.equal(p.samples.length,3)
  assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.length>=3&&e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3&&p.starter.includes('TODO'))
 }
})
const int=s=>{assert.match(s,/^-?\d+$/);const n=Number(s);assert.ok(Number.isSafeInteger(n));return n}
function fib(n){
 // BigInt full table, independent of Python fast doubling and C++ rolling variables.
 const d=[0n,1n];for(let i=2;i<=n;i++)d.push(d[i-1]+d[i-2])
 return d[n].toString()
}
function ways(n){
 // Direct combinatorial sum of placements of j two-step moves.
 let result=0n
 for(let j=0;j<=Math.floor(n/2);j++){
  let c=1n
  for(let q=1;q<=j;q++)c=c*BigInt(n-j-q+1)/BigInt(q)
  result+=c
 }
 return result.toString()
}
function frog(a,k){
 // Compute shortest distance TO destination in reverse order instead of from start.
 const n=a.length,d=new Float64Array(n)
 for(let i=n-2;i>=0;--i){
  let best=Infinity
  for(let j=i+1;j<=Math.min(i+k,n-1);++j)best=Math.min(best,Math.abs(a[i]-a[j])+d[j])
  d[i]=best
 }
 return String(d[0])
}
function pick(a,circle){
 if(a.length<=14){
  // Enumerate all legal sets with recursive include/exclude; directly test circular boundary.
  let best=0
  function search(i,last,first,value){
   if(i===a.length){best=Math.max(best,value);return}
   search(i+1,false,first,value)
   if(!last&&!(circle&&a.length>1&&i===a.length-1&&first))search(i+1,true,first||i===0,value+a[i])
  }
  search(0,false,false,0);return String(best)
 }
 // Full prefix tables using interval decomposition, no rolling state.
 function linear(begin,end){
  const d=new Float64Array(end-begin+1)
  if(begin<end)d[1]=Math.max(0,a[begin])
  for(let j=2;j<d.length;j++)d[j]=Math.max(d[j-1],d[j-2]+a[begin+j-1])
  return d.at(-1)
 }
 return String(circle?Math.max(linear(0,a.length-1),linear(1,a.length)):linear(0,a.length))
}
function oracle(i,input){
 const t=input.trim().split(/\s+/).map(int),n=t[0]
 if(i===0||i===1){assert.equal(t.length,1);assert.ok(n>=0&&n<=(i===0?92:91));return i===0?fib(n):ways(n)}
 assert.ok(n>=0&&n<=100000&&(i>=4||n>=1))
 assert.equal(t.length,1+n+(i===3?1:0));const a=t.slice(1,1+n)
 assert.ok(a.every(x=>x>=-1e9&&x<=1e9))
 if(i===2)return frog(a,2)
 if(i===3){const k=t.at(-1);assert.ok(k>=1&&k<=100000&&n*Math.min(n,k)<=10000000);return frog(a,k)}
 return pick(a,i===5)
}
test('All 3,283 1D DP samples and fixtures agree with exact-integer and independent DP oracles',()=>{
 let count=0
 for(let i=0;i<data.problems.length;i++){
  const p=data.problems[i],seen=new Set()
  for(const s of [...p.samples,...extra[p.id]]){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(oracle(i,s.input),s.expected,p.id),p.id+' fixture '+count);count++
  }
 }
 assert.equal(count,3283)
})
