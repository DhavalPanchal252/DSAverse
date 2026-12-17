import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
registerHooks({resolve(specifier,context,next){if(context.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(specifier))return next(specifier+'.ts',context);return next(specifier,context)}})
const {buildSheet,stats}=await import('../../apps/web/src/roadmap/model.ts')
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json'),manifest=read('./all-dp-source-map.json')

const counts=[6, 7, 11, 11, 7, 8, 6],group='19_DP/7_DP_MCM_Partition/'
test('Exact DP mappings and complete source inventory through this milestone',()=>{
 assert.equal(data.problems.length,6);assert.equal(sources.length,6);assert.equal(manifest.length,58)
 assert.equal(new Set(manifest.map(s=>s.path)).size,58)
 assert.ok(manifest.every(s=>/^[a-f0-9]{40}$/.test(s.sha)))
 assert.deepEqual(sources.map(s=>s.path).sort(),manifest.filter(s=>s.path.startsWith(group)).map(s=>s.path).sort())
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 const dp=Object.values(editorials).filter(e=>e.module==='dp')
 const rows=buildSheet(manifest.map((s,i)=>({module:'dp',path:s.path,id:String(i+1).padStart(24,'0'),title:s.path.split('/').at(-1),bytes:100,lines:10}))).find(m=>m.module.slug==='dp').rows
 assert.equal(rows.length,58)
 counts.forEach((n,i)=>{
  const pref='19_DP/'+(i+1)+'_'
  assert.equal(dp.filter(e=>e.sourcePath?.startsWith(pref)).length,n)
  assert.equal(rows.filter(r=>r.source?.path?.startsWith(pref)&&r.problemId).length,n)
 })
 assert.ok(stats(rows,{}).ready>=56)
 assert.equal(Object.values(editorials).filter(e=>e.module==='graphs'&&e.sourcePath?.startsWith('18_Graphs/')).length,58)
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
function oracle(i,input){
 const t=input.trim().split(/\s+/),v=t.map(Number),n=v[0],a=v.slice(1)
 if(i===0){
  assert.ok(n>=1&&n<=301&&a.length===n&&a.every(x=>x>=1&&x<=100000))
  if(n<3)return '0'
  if(a.every(x=>x===a[0]))return String(BigInt(n-2)*BigInt(a[0])**3n)
  // Enumerate adjacent matrix merges directly rather than split points for tiny cases.
  function merge(d){
   if(d.length<3)return 0n
   let best=null
   for(let k=1;k<d.length-1;k++){
    let val=BigInt(d[k-1])*BigInt(d[k])*BigInt(d[k+1])+merge(d.slice(0,k).concat(d.slice(k+1)))
    if(best===null||val<best)best=val
   }
   return best
  }
  return String(merge(a))
 }
 if(i===1){
  const L=n,c=a[0],cuts=a.slice(1);assert.equal(cuts.length,c);assert.equal(new Set(cuts).size,c);assert.ok(cuts.every(x=>x>0&&x<L))
  const p=[0,...cuts.sort((x,y)=>x-y),L],d=Array.from({length:p.length},()=>new Float64Array(p.length))
  for(let len=2;len<p.length;len++)for(let l=0;l+len<p.length;l++){
   const r=l+len;let best=Infinity
   for(let k=l+1;k<r;k++)best=Math.min(best,d[l][k]+d[k][r]+p[r]-p[l])
   d[l][r]=best
  }
  return String(d[0].at(-1))
 }
 if(i===2){
  assert.ok(n===a.length&&n>=0&&n<=300&&a.every(x=>x>=0&&x<=100000))
  if(!n)return '0'
  if(n>9&&a.every(x=>x===a[0])){const x=BigInt(a[0]);return String(BigInt(n-2)*x**3n+x*x+x)}
  const memo=new Map()
  function f(xs){
   if(!xs.length)return 0n
   const key=xs.join(',')
   if(memo.has(key))return memo.get(key)
   let best=0n
   xs.forEach((x,j)=>{const val=BigInt(xs[j-1]??1)*BigInt(x)*BigInt(xs[j+1]??1)+f(xs.slice(0,j).concat(xs.slice(j+1)));if(val>best)best=val})
   memo.set(key,best);return best
  }
  return String(f(a))
 }
 if(i===3){
  const s=t[0];if(s==='-')return '0';assert.match(s,/^[TF]([&|^][TF])*$/)
  const n=(s.length+1)/2
  if(n>20){
   assert.ok([...s].every((x,j)=>j%2?x==='|':x===s[0]))
   let c=1n;for(let k=1n;k<BigInt(n);k++)c=c*(4n*k-2n)/(k+1n)
   return String(s[0]==='T'?c%M:0n)
  }
  const memo=new Map()
  function f(l,r){
   if(l===r)return s[l]==='T'?[0n,1n]:[1n,0n]
   const key=l+':'+r;if(memo.has(key))return memo.get(key)
   const tally=[0n,0n]
   for(let k=l+1;k<r;k+=2)for(let u=0;u<2;u++)for(let w=0;w<2;w++){
    const q=s[k]==='&'?u&w:s[k]==='|'?u|w:u^w
    tally[q]+=f(l,k-1)[u]*f(k+1,r)[w]
   }
   memo.set(key,tally);return tally
  }
  return String(f(0,s.length-1)[1]%M)
 }
 if(i===4){
  const s=t[0]==='-'?'':t[0],N=s.length,d=new Int32Array(N+1).fill(N+1);d[0]=0
  // Discover palindromes by expanding around odd and even centers, then relax prefix edges.
  const edges=Array.from({length:N},()=>[])
  for(let c=0;c<N;c++)for(let parity=0;parity<2;parity++)for(let l=c,r=c+parity;l>=0&&r<N&&s[l]===s[r];l--,r++)edges[l].push(r+1)
  for(let j=0;j<N;j++)for(const k of edges[j])d[k]=Math.min(d[k],d[j]+1)
  return String(Math.max(0,d[N]-1))
 }
 const k=a.pop();assert.ok(n===a.length&&k>=1&&n*Math.min(n,k)<=10000000)
 const d=new Float64Array(n+1);d.fill(-Infinity);d[0]=0
 for(let j=1;j<=n;j++){
  let mx=a[j-1]
  for(let l=j-1;l>=Math.max(0,j-k);l--){mx=Math.max(mx,a[l]);d[j]=Math.max(d[j],d[l]+(j-l)*mx)}
 }
 return String(d[n])
}
test('All 750 partition DP fixtures agree with independent oracles',()=>{
 let count=0
 for(const [i,p] of data.problems.entries()){
  const seen=new Set()
  for(const s of [...p.samples,...extra[p.id]]){
   assert.ok(!seen.has(s.input),p.id);seen.add(s.input);assert.ok(matchesProblemOutput(oracle(i,s.input),s.expected,p.id),p.id+' fixture '+count);count++
  }
 }
 assert.equal(count,750)
})
