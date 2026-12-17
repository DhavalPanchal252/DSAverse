import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
registerHooks({resolve(specifier,context,next){if(context.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(specifier))return next(specifier+'.ts',context);return next(specifier,context)}})
const {buildSheet,stats}=await import('../../apps/web/src/roadmap/model.ts')
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json'),manifest=read('./all-dp-source-map.json')
const group='19_DP/6_DP_LIS/',one='19_DP/1_DP_1D/',two='19_DP/2_DP_2D_3D_Grids/',three='19_DP/3_DP_Subsequences/',four='19_DP/4_DP_Strings/',five='19_DP/5_DP_Stocks/'
test('DP Part 6: exact eight LIS mappings, previous forty-two DP lessons and 58-file inventory',()=>{
 assert.equal(data.problems.length,8);assert.equal(sources.length,8);assert.equal(manifest.length,58)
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
 assert.equal(dp.filter(e=>e.sourcePath?.startsWith(five)).length,7)
 assert.equal(Object.values(editorials).filter(e=>e.module==='graphs'&&e.sourcePath?.startsWith('18_Graphs/')).length,58)
 const rows=buildSheet(manifest.map((s,i)=>({module:'dp',path:s.path,id:String(i+1).padStart(24,'0'),title:s.path.split('/').at(-1),bytes:100,lines:10}))).find(m=>m.module.slug==='dp').rows
 assert.equal(rows.length,58)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(group)&&r.problemId).length,8)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(one)&&r.problemId).length,6)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(two)&&r.problemId).length,7)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(three)&&r.problemId).length,11)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(four)&&r.problemId).length,11)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(five)&&r.problemId).length,7)
 assert.ok(stats(rows,{}).ready>=50)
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
function lengths(a){
 // Binary-search minimal tails; record the length of the best chain ending at each input.
 const d=[],out=[]
 for(const x of a){
  let lo=0,hi=d.length
  while(lo<hi){const mid=(lo+hi)>>1;if(d[mid]<x)lo=mid+1;else hi=mid}
  d[lo]=x;out.push(lo+1)
 }
 return {len:d.length,ends:out}
}
function enumerated(a,valid){
 let best=0,count=0n,idx=[]
 const prefer=(x,y)=>{for(let j=x.length-1;j>=0;j--)if(x[j]!==y[j])return x[j]<y[j];return false}
 function walk(i,cur){
  if(i===a.length){
   if(!cur.length||!valid(cur.map(j=>a[j])))return
   if(cur.length>best){best=cur.length;count=1n;idx=cur.slice()}
   else if(cur.length===best){count++;if(prefer(cur,idx))idx=cur.slice()}
   return
  }
  walk(i+1,cur);cur.push(i);walk(i+1,cur);cur.pop()
 }
 walk(0,[])
 return {best,count,idx}
}
const strict=s=>s.every((x,j)=>j===0||s[j-1]<x)
const div=s=>s.every((x,j)=>j===0||x%s[j-1]===0)
function isBitonic(s){
 let j=1
 while(j<s.length&&s[j-1]<s[j])j++
 if(j<2||j===s.length)return false
 for(;j<s.length;j++)if(s[j-1]<=s[j])return false
 return true
}
function oracle(i,input){
 const t=input.trim().split(/\s+/),n=int(t[0]);assert.equal(t.length,n+1)
 assert.ok(n>=0&&n<=(i===2?100000:i===5?1000:2000))
 if(i===5){
  const a=t.slice(1).sort((x,y)=>x.length-y.length)
  assert.ok(a.every(x=>/^[a-z]{1,32}$/.test(x)))
  // Compare predecessor relations by matching all shorter characters in order.
  let best=0;const d=new Int32Array(n).fill(1)
  for(let j=0;j<n;j++){
   for(let k=0;k<j;k++){
    if(a[j].length!==a[k].length+1)continue
    let p=0;for(const ch of a[j])if(ch===a[k][p])p++
    if(p===a[k].length)d[j]=Math.max(d[j],d[k]+1)
   }
   best=Math.max(best,d[j])
  }
  return String(best)
 }
 const a=t.slice(1).map(int)
 assert.ok(a.every(x=>x>=(i===4?1:-1e9)&&x<=1e9))
 if(i===4){assert.equal(new Set(a).size,n);a.sort((x,y)=>x-y)}
 if(i<=2){
  if(n<=13)return String(enumerated(a,strict).best)
  // For large binary-search fixtures, independently use Fenwick maximum.
  if(i===2){
   const rank=new Map([...new Set(a)].sort((x,y)=>x-y).map((v,j)=>[v,j+1]))
   const d=new Int32Array(rank.size+1);let best=0
   for(const x of a){
    let k=rank.get(x),L=0
    for(let j=k-1;j>0;j-=j&-j)L=Math.max(L,d[j])
    L++;best=Math.max(best,L)
    for(;k<d.length;k+=k&-k)d[k]=Math.max(d[k],L)
   }
   return String(best)
  }
  return String(lengths(a).len)
 }
 if(i===3||i===4){
  const valid=i===3?strict:div
  if(!n)return 'EMPTY'
  if(n<=13){const q=enumerated(a,valid);return q.idx.map(j=>a[j]).join(' ')||'EMPTY'}
  let d
  if(i===3)d=lengths(a).ends
  else{
   d=Array(n).fill(1)
   for(let j=0;j<n;j++)for(let k=0;k<j;k++)if(a[j]%a[k]===0)d[j]=Math.max(d[j],d[k]+1)
  }
  // Backtrack by scanning earlier lengths, no parent array required.
  let j=d.indexOf(Math.max(...d)),ans=[a[j]]
  while(d[j]>1){
   let k=0
   while(k<j&&(d[k]!==d[j]-1||!(i===3?a[k]<a[j]:a[j]%a[k]===0)))k++
   assert.ok(k<j);j=k;ans.push(a[j])
  }
  ans.reverse();assert.ok(valid(ans));return ans.join(' ')
 }
 if(i===6){
  if(n<=13)return String(enumerated(a,isBitonic).best)
  const up=lengths(a).ends,down=lengths(a.slice().reverse()).ends.reverse()
  let best=0;for(let j=0;j<n;j++)if(up[j]>1&&down[j]>1)best=Math.max(best,up[j]+down[j]-1)
  return String(best)
 }
 if(n<=13)return String(enumerated(a,strict).count%M)
 // Count using suffix-start lengths and exact BigInt counts rather than forward endpoints.
 const len=new Int32Array(n).fill(1),count=Array(n).fill(1n);let best=0
 for(let j=n-1;j>=0;j--){
  for(let k=j+1;k<n;k++){
   if(a[j]>=a[k])continue
   if(len[k]+1>len[j]){len[j]=len[k]+1;count[j]=count[k]}
   else if(len[k]+1===len[j])count[j]+=count[k]
  }
  best=Math.max(best,len[j])
 }
 let total=0n;for(let j=0;j<n;j++)if(len[j]===best)total+=count[j]
 return String(total%M)
}
test('All 1,620 LIS samples and fixtures agree with independent oracles',()=>{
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
