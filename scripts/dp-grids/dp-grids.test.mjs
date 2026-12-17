import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
registerHooks({resolve(specifier,context,next){if(context.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(specifier))return next(specifier+'.ts',context);return next(specifier,context)}})
const {buildSheet,stats}=await import('../../apps/web/src/roadmap/model.ts')
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json'),manifest=read('./all-dp-source-map.json')
const group='19_DP/2_DP_2D_3D_Grids/',one='19_DP/1_DP_1D/'
test('DP Part 2: exact seven grid source mappings, previous six 1D lessons and 58-file inventory',()=>{
 assert.equal(data.problems.length,7);assert.equal(sources.length,7);assert.equal(manifest.length,58)
 assert.equal(new Set(manifest.map(s=>s.path)).size,58)
 assert.ok(manifest.every(s=>/^[a-f0-9]{40}$/.test(s.sha)))
 assert.deepEqual(sources.map(s=>s.path).sort(),manifest.filter(s=>s.path.startsWith(group)).map(s=>s.path).sort())
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 const dp=Object.values(editorials).filter(e=>e.module==='dp')
 assert.deepEqual(dp.filter(e=>e.sourcePath?.startsWith(group)).map(e=>e.sourcePath).sort(),sources.map(s=>s.path).sort())
 assert.equal(dp.filter(e=>e.sourcePath?.startsWith(one)).length,6)
 assert.equal(Object.values(editorials).filter(e=>e.module==='graphs'&&e.sourcePath?.startsWith('18_Graphs/')).length,58)
 const rows=buildSheet(manifest.map((s,i)=>({module:'dp',path:s.path,id:String(i+1).padStart(24,'0'),title:s.path.split('/').at(-1),bytes:100,lines:10}))).find(m=>m.module.slug==='dp').rows
 assert.equal(rows.length,58)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(group)&&r.problemId).length,7)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(one)&&r.problemId).length,6)
 assert.ok(stats(rows,{}).ready>=13)
 for(const p of data.problems){
  const e=editorials[p.id]
  assert.deepEqual(e,data.editorials[p.id]);assert.deepEqual(problems.find(x=>x.id===p.id),p)
  assert.equal(problemForSource(e.sourcePath)?.id,p.id);assert.equal(p.samples.length,3)
  assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.length>=3&&e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3&&p.starter.includes('TODO'))
 }
})
const M=1000000007
const int=s=>{assert.match(s,/^-?\d+$/);const n=Number(s);assert.ok(Number.isSafeInteger(n));return n}
const shape=(t,start,rows,width)=>{let p=start;const a=Array.from({length:rows},(_,i)=>{const w=width(i),row=t.slice(p,p+w);p+=w;assert.equal(row.length,w);assert.ok(row.every(x=>x>=-1e9&&x<=1e9));return row});assert.equal(p,t.length);return a}
function oracle(i,input){
 const t=input.trim().split(/\s+/).map(int),n=t[0]
 if(i===0){
  assert.ok(n>=0&&n<=100000)
  const a=shape(t,1,n,()=>3)
  // State excludes the adjacent activity; work from end of schedule.
  let d=[0,0,0,0]
  for(let j=n-1;j>=0;j--)d=Array.from({length:4},(_,x)=>Math.max(...a[j].map((v,k)=>k===x?-Infinity:v+d[k])))
  return String(d[3])
 }
 if(i===1){
  assert.equal(t.length,2);const c=t[1];assert.ok(n>=1&&n<=500&&c>=1&&c<=500)
  let ans=1n;for(let j=1;j<=n-1;j++)ans=ans*BigInt(c-1+j)/BigInt(j)
  return String(ans%BigInt(M))
 }
 if(i===4||i===5){
  assert.ok(n>=1&&n<=500);const a=shape(t,1,n,j=>i===4?j+1:n)
  // Use full suffix tables, valid children only.
  const d=a.map(row=>row.slice())
  for(let j=n-2;j>=0;j--)for(let k=0;k<d[j].length;k++){
   const lo=i===4?k:Math.max(0,k-1),hi=Math.min(d[j+1].length-1,k+1)
   d[j][k]+=Math.min(...d[j+1].slice(lo,hi+1))
  }
  return String(Math.min(...d[0]))
 }
 const c=t[1];assert.ok(n>=1&&c>=1&&n<=(i===6?70:500)&&c<=(i===6?70:500))
 const a=shape(t,2,n,()=>c)
 if(i===2){
  assert.ok(a.every(row=>row.every(x=>x===0||x===1)))
  // Exact BigInt suffix path counts, then modulo once.
  const d=Array.from({length:n},()=>Array(c).fill(0n))
  for(let j=n-1;j>=0;j--)for(let k=c-1;k>=0;k--){
   if(!a[j][k])d[j][k]=(j===n-1&&k===c-1)?1n:(d[j+1]?.[k]??0n)+(d[j]?.[k+1]??0n)
  }
  return String(d[0][0]%BigInt(M))
 }
 if(i===3){
  const d=a.map(row=>row.slice())
  for(let j=n-1;j>=0;j--)for(let k=c-1;k>=0;k--){
   if(j===n-1&&k===c-1)continue
   d[j][k]+=Math.min(d[j+1]?.[k]??Infinity,d[j]?.[k+1]??Infinity)
  }
  return String(d[0][0])
 }
 // Direct recursive path enumeration for tiny two-robot cases; memoized suffix for larger.
 const memo=new Map()
 function walk(j,x,y){
  const key=(j*c+x)*c+y
  if(memo.has(key))return memo.get(key)
  let score=a[j][x]+(x===y?0:a[j][y])
  if(j+1<n){let best=-Infinity;for(let u=Math.max(x-1,0);u<=Math.min(x+1,c-1);u++)for(let v=Math.max(y-1,0);v<=Math.min(y+1,c-1);v++)best=Math.max(best,walk(j+1,u,v));score+=best}
  if(n>4||c>4)memo.set(key,score)
  return score
 }
 return String(walk(0,0,c-1))
}
test('All 1,620 grid DP samples and fixtures agree with independent oracles',()=>{
 let count=0
 for(let i=0;i<data.problems.length;i++){
  const p=data.problems[i],seen=new Set()
  for(const s of [...p.samples,...extra[p.id]]){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(oracle(i,s.input),s.expected,p.id),p.id+' fixture '+count);count++
  }
 }
 assert.equal(count,1620)
})
