import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
registerHooks({resolve(specifier,context,next){if(context.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(specifier))return next(specifier+'.ts',context);return next(specifier,context)}})
const {buildSheet,stats}=await import('../../apps/web/src/roadmap/model.ts')
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json'),manifest=read('./all-dp-source-map.json')
const group='19_DP/3_DP_Subsequences/',one='19_DP/1_DP_1D/',two='19_DP/2_DP_2D_3D_Grids/'
test('DP Part 3: exact eleven subsequence mappings, previous thirteen DP lessons and 58-file inventory',()=>{
 assert.equal(data.problems.length,11);assert.equal(sources.length,11);assert.equal(manifest.length,58)
 assert.equal(new Set(manifest.map(s=>s.path)).size,58)
 assert.ok(manifest.every(s=>/^[a-f0-9]{40}$/.test(s.sha)))
 assert.deepEqual(sources.map(s=>s.path).sort(),manifest.filter(s=>s.path.startsWith(group)).map(s=>s.path).sort())
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 const dp=Object.values(editorials).filter(e=>e.module==='dp')
 assert.deepEqual(dp.filter(e=>e.sourcePath?.startsWith(group)).map(e=>e.sourcePath).sort(),sources.map(s=>s.path).sort())
 assert.equal(dp.filter(e=>e.sourcePath?.startsWith(one)).length,6)
 assert.equal(dp.filter(e=>e.sourcePath?.startsWith(two)).length,7)
 assert.equal(Object.values(editorials).filter(e=>e.module==='graphs'&&e.sourcePath?.startsWith('18_Graphs/')).length,58)
 const rows=buildSheet(manifest.map((s,i)=>({module:'dp',path:s.path,id:String(i+1).padStart(24,'0'),title:s.path.split('/').at(-1),bytes:100,lines:10}))).find(m=>m.module.slug==='dp').rows
 assert.equal(rows.length,58)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(group)&&r.problemId).length,11)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(one)&&r.problemId).length,6)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(two)&&r.problemId).length,7)
 assert.ok(stats(rows,{}).ready>=24)
 for(const p of data.problems){
  const e=editorials[p.id]
  assert.deepEqual(e,data.editorials[p.id]);assert.deepEqual(problems.find(x=>x.id===p.id),p)
  assert.equal(problemForSource(e.sourcePath)?.id,p.id);assert.equal(p.samples.length,3)
  assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.length>=3&&e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3&&p.starter.includes('TODO'))
 }
})
const M=1000000007n
const int=s=>{assert.match(s,/^-?\d+$/);const n=Number(s);assert.ok(Number.isSafeInteger(n));return n}
function oracle(i,input){
 const t=input.trim().split(/\s+/).map(int),n=t[0]
 assert.ok(n>=0&&n<=(i===10?2000:i===7||i===8?100:200))
 if(i<=5){
  const a=t.slice(1,n+1),k=t.at(-1),total=a.reduce((s,x)=>s+x,0)
  assert.equal(t.length,n+1+([0,3,4,5].includes(i)?1:0))
  assert.ok(a.every(x=>x>=0&&x<=20000)&&total<=20000)
  if([0,3,4,5].includes(i))assert.ok(k>=(i===5?-20000:0)&&k<=20000)
  // BigInt generating-function coefficients for signed assignments,
  // with independent direct enumeration on small instances.
  const d=new Map()
  if(n<=10){
   function visit(j,s){
    if(j===n){d.set(s,(d.get(s)??0n)+1n);return}
    visit(j+1,s);visit(j+1,s+a[j])
   }
   visit(0,0)
  }else{
   d.set(0,1n)
   for(const x of a){
    const old=[...d]
    for(const [s,v] of old)d.set(s+x,(d.get(s+x)??0n)+v)
   }
  }
  if(i===0)return d.has(k)?'YES':'NO'
  if(i===1)return total%2===0&&d.has(total/2)?'YES':'NO'
  if(i===2)return String(Math.min(...[...d.keys()].map(s=>Math.abs(total-2*s))))
  if(i===3)return String((d.get(k)??0n)%M)
  // Independently check the difference using each reachable sum, not a truncated target formula.
  let result=0n;for(const [s,v] of d)if(s-(total-s)===k)result+=v
  return String(result%M)
 }
 if(i===6||i===9){
  const W=t[1],w=t.slice(2,2+n),v=t.slice(2+n);assert.ok(W>=0&&W<=20000)
  assert.equal(t.length,2+2*n);assert.ok(w.every(x=>x>=1&&x<=20000));assert.ok(v.every(x=>Math.abs(x)<=1e9))
  // Whole previous/current rows, independent of in-place loop direction.
  let old=new Float64Array(W+1)
  for(let j=n-1;j>=0;j--){
   const cur=old.slice()
   for(let s=w[j];s<=W;s++)cur[s]=Math.max(old[s],v[j]+(i===6?old:cur)[s-w[j]])
   old=cur
  }
  return String(old[W])
 }
 if(i===7||i===8){
  const a=t.slice(1,n+1),k=t.at(-1);assert.equal(t.length,n+2);assert.ok(k>=0&&k<=20000&&a.every(x=>x>=1&&x<=20000));assert.equal(new Set(a).size,n)
  if(i===7){
   // Amount-first shortest-path relaxation.
   const d=new Int32Array(k+1);d.fill(k+1);d[0]=0
   for(let s=1;s<=k;s++)for(const x of a)if(x<=s)d[s]=Math.min(d[s],d[s-x]+1)
   return String(d[k]>k?-1:d[k])
  }
  // Full suffix rows, exact BigInt counts, reduce only final answer.
  let prev=Array(k+1).fill(0n);prev[0]=1n
  for(let j=n-1;j>=0;j--){
   const row=prev.slice()
   for(let s=a[j];s<=k;s++)row[s]+=row[s-a[j]]
   prev=row
  }
  return String(prev[k]%M)
 }
 assert.equal(t.length,n+1);const a=t.slice(1);assert.ok(a.every(x=>Math.abs(x)<=1e9))
 // Enumerate first piece recursively on small examples; tabulate exact-fill by piece type on large ones.
 if(n<=12){
  function walk(s){if(s===0)return 0;let best=-Infinity;for(let j=1;j<=s;j++)best=Math.max(best,a[j-1]+walk(s-j));return best}
  return String(walk(n))
 }
 let prev=new Float64Array(n+1).fill(-Infinity);prev[0]=0
 for(let j=1;j<=n;j++){
  const row=prev.slice()
  for(let s=j;s<=n;s++)row[s]=Math.max(row[s],a[j-1]+row[s-j])
  prev=row
 }
 return String(prev[n])
}
test('All 1,778 subsequence DP samples and fixtures agree with independent oracles',()=>{
 let count=0
 for(let i=0;i<data.problems.length;i++){
  const p=data.problems[i],seen=new Set()
  for(const s of [...p.samples,...extra[p.id]]){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(oracle(i,s.input),s.expected,p.id),p.id+' fixture '+count);count++
  }
 }
 assert.equal(count,1778)
})
