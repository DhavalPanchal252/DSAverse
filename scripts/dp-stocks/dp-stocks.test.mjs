import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
registerHooks({resolve(specifier,context,next){if(context.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(specifier))return next(specifier+'.ts',context);return next(specifier,context)}})
const {buildSheet,stats}=await import('../../apps/web/src/roadmap/model.ts')
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json'),manifest=read('./all-dp-source-map.json')
const group='19_DP/5_DP_Stocks/',one='19_DP/1_DP_1D/',two='19_DP/2_DP_2D_3D_Grids/',three='19_DP/3_DP_Subsequences/',four='19_DP/4_DP_Strings/'
test('DP Part 5: exact seven stock mappings, previous thirty-five DP lessons and 58-file inventory',()=>{
 assert.equal(data.problems.length,7);assert.equal(sources.length,7);assert.equal(manifest.length,58)
 assert.equal(new Set(manifest.map(s=>s.path)).size,58)
 assert.ok(manifest.every(s=>/^[a-f0-9]{40}$/.test(s.sha)))
 assert.deepEqual(sources.map(s=>s.path).sort(),manifest.filter(s=>s.path.startsWith(group)).map(s=>s.path).sort())
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 const dp=Object.values(editorials).filter(e=>e.module==='dp')
 assert.deepEqual(dp.filter(e=>e.sourcePath?.startsWith(group)).map(e=>e.sourcePath).sort(),sources.map(s=>s.path).sort())
 assert.equal(dp.filter(e=>e.sourcePath?.startsWith(one)).length,6)
 assert.equal(dp.filter(e=>e.sourcePath?.startsWith(two)).length,7)
 assert.equal(dp.filter(e=>e.sourcePath?.startsWith(three)).length,11)
 assert.equal(dp.filter(e=>e.sourcePath?.startsWith(four)).length,11)
 assert.equal(Object.values(editorials).filter(e=>e.module==='graphs'&&e.sourcePath?.startsWith('18_Graphs/')).length,58)
 const rows=buildSheet(manifest.map((s,i)=>({module:'dp',path:s.path,id:String(i+1).padStart(24,'0'),title:s.path.split('/').at(-1),bytes:100,lines:10}))).find(m=>m.module.slug==='dp').rows
 assert.equal(rows.length,58)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(group)&&r.problemId).length,7)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(one)&&r.problemId).length,6)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(two)&&r.problemId).length,7)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(three)&&r.problemId).length,11)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(four)&&r.problemId).length,11)
 assert.ok(stats(rows,{}).ready>=42)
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
function oracle(i,input){
 const t=input.trim().split(/\s+/).map(int),n=t[0]
 assert.ok(n>=0&&n<=100000);assert.equal(t.length,n+1+([4,6].includes(i)?1:0))
 const a=t.slice(1,1+n);assert.ok(a.every(x=>x>=0&&x<=1e9))
 const k=i===0?1:[2,3].includes(i)?2:i===4?t.at(-1):Math.floor(n/2)
 const fee=i===6?t.at(-1):0,gap=i===5?1:0
 if(i===4)assert.ok(k>=0&&k<=100000&&(k>=Math.floor(n/2)||n*k<=5000000))
 if(i===6)assert.ok(fee>=0&&fee<=1e9)
 if(n<=13){
  // Enumerate legal ordered action sequences, with optional gap and explicit completion.
  let best=0
  function search(j,left,open,value,cool){
   if(j===n){if(open===null)best=Math.max(best,value);return}
   search(j+1,left,open,value,false)
   if(open===null){if(left>0&&!cool)search(j+1,left,a[j],value,false)}
   else search(j+1,left-1,null,value+a[j]-open-fee,Boolean(gap))
  }
  search(0,k,null,0,false);return String(best)
 }
 if(i===5||i===6){
  // State is completed score after the prefix; maintain a separate maximum
  // start credit, derived from completed scores before the permitted start.
  const d=new Float64Array(n+1)
  let credit=-Infinity
  for(let j=0;j<n;j++){
   d[j+1]=Math.max(d[j],credit+a[j]-fee)
   credit=Math.max(credit,d[Math.max(0,j-gap)]-a[j])
  }
  return String(d[n])
 }
 if(i===1||k>=Math.floor(n/2)){
  // Positive adjacent differences telescope to disjoint rising runs;
  // no pair cap can bind here.
  let best=0;for(let j=1;j<n;j++)best+=Math.max(0,a[j]-a[j-1])
  return String(best)
 }
 // A full DP row per pair limit; for each end, accumulate the best previous
 // completed score minus start value. Uses prefix order, not action parity.
 let prev=new Float64Array(n+1)
 for(let c=1;c<=k;c++){
  const cur=new Float64Array(n+1);let credit=-Infinity
  for(let j=0;j<n;j++){
   cur[j+1]=Math.max(cur[j],credit+a[j])
   credit=Math.max(credit,prev[j]-a[j])
  }
  prev=cur
 }
 return String(prev[n])
}
test('All 2,209 stock DP samples and fixtures agree with independent completed-pair oracles',()=>{
 let count=0
 for(let i=0;i<data.problems.length;i++){
  const p=data.problems[i],seen=new Set()
  for(const s of [...p.samples,...extra[p.id]]){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(oracle(i,s.input),s.expected,p.id),p.id+' fixture '+count);count++
  }
 }
 assert.equal(count,2209)
 // Same objective must produce identical scores using alternative state mappings.
 const testcases=[...data.problems[2].samples,...extra[data.problems[2].id]]
 for(const s of testcases)assert.equal(oracle(2,s.input),oracle(3,s.input))
})
