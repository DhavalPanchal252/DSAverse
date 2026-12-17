import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
registerHooks({resolve(specifier,context,next){if(context.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(specifier))return next(specifier+'.ts',context);return next(specifier,context)}})
const {buildSheet,stats}=await import('../../apps/web/src/roadmap/model.ts')
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json'),manifest=read('./all-dp-source-map.json')
const group='19_DP/4_DP_Strings/',one='19_DP/1_DP_1D/',two='19_DP/2_DP_2D_3D_Grids/',three='19_DP/3_DP_Subsequences/'
test('DP Part 4: exact eleven string mappings, previous twenty-four DP lessons and 58-file inventory',()=>{
 assert.equal(data.problems.length,11);assert.equal(sources.length,11);assert.equal(manifest.length,58)
 assert.equal(new Set(manifest.map(s=>s.path)).size,58)
 assert.ok(manifest.every(s=>/^[a-f0-9]{40}$/.test(s.sha)))
 assert.deepEqual(sources.map(s=>s.path).sort(),manifest.filter(s=>s.path.startsWith(group)).map(s=>s.path).sort())
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 const dp=Object.values(editorials).filter(e=>e.module==='dp')
 assert.deepEqual(dp.filter(e=>e.sourcePath?.startsWith(group)).map(e=>e.sourcePath).sort(),sources.map(s=>s.path).sort())
 assert.equal(dp.filter(e=>e.sourcePath?.startsWith(one)).length,6)
 assert.equal(dp.filter(e=>e.sourcePath?.startsWith(two)).length,7)
 assert.equal(dp.filter(e=>e.sourcePath?.startsWith(three)).length,11)
 assert.equal(Object.values(editorials).filter(e=>e.module==='graphs'&&e.sourcePath?.startsWith('18_Graphs/')).length,58)
 const rows=buildSheet(manifest.map((s,i)=>({module:'dp',path:s.path,id:String(i+1).padStart(24,'0'),title:s.path.split('/').at(-1),bytes:100,lines:10}))).find(m=>m.module.slug==='dp').rows
 assert.equal(rows.length,58)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(group)&&r.problemId).length,11)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(one)&&r.problemId).length,6)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(two)&&r.problemId).length,7)
 assert.equal(rows.filter(r=>r.source?.path?.startsWith(three)&&r.problemId).length,11)
 assert.ok(stats(rows,{}).ready>=35)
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
const subseq=(s,t)=>{let i=0;for(const c of t)if(s[i]===c)i++;return i===s.length}
function lcsSuffix(a,b){
 const d=Array.from({length:a.length+1},()=>new Int32Array(b.length+1))
 for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)d[i][j]=a[i]===b[j]?1+d[i+1][j+1]:Math.max(d[i+1][j],d[i][j+1])
 return d[0][0]
}
function canonical(a,b,scs){
 const n=a.length,m=b.length
 // Direct recursive optimal strings on small cases; memoized prefix lengths otherwise.
 if(n+m<=32){
  const cache=new Map()
  function walk(i,j){
   if(i===0)return scs?b.slice(0,j):''
   if(j===0)return scs?a.slice(0,i):''
   const key=i*(m+1)+j
   if(cache.has(key))return cache.get(key)
   let result
   if(a[i-1]===b[j-1])result=walk(i-1,j-1)+a[i-1]
   else{
    const up=walk(i-1,j)+(scs?a[i-1]:''),left=walk(i,j-1)+(scs?b[j-1]:'')
    result=(scs?up.length<left.length:up.length>left.length)?up:left
   }
   cache.set(key,result);return result
  }
  return walk(n,m)
 }
 if(a===b)return a
 if(!a||!b)return scs?a+b:''
 if(![...new Set(a)].some(c=>b.includes(c)))return scs?a+b:''
 if(new Set(a+b).size===1)return scs?(a.length>=b.length?a:b):(a.length<=b.length?a:b)
 throw Error('unexpected large reconstruction fixture')
}
function oracle(i,input){
 const parts=input.trim().split(/\s+/),single=i===3||i===4
 assert.equal(parts.length,single?1:2)
 const a=parts[0]==='-'?'':parts[0],b=single||parts[1]==='-'?'':parts[1]
 assert.match(a,/^[a-z]*$/);assert.match(b,i===10?/^[a-z?*]*$/:/^[a-z]*$/)
 assert.ok(a.length<=1000&&b.length<=1000)
 const n=a.length,m=b.length
 if(i===0)return String(lcsSuffix(a,b))
 if(i===1||i===7){
  const s=canonical(a,b,i===7),L=lcsSuffix(a,b)
  if(i===1){assert.equal(s.length,L);assert.ok(subseq(s,a)&&subseq(s,b))}
  else{assert.equal(s.length,n+m-L);assert.ok(subseq(a,s)&&subseq(b,s))}
  return s||'EMPTY'
 }
 if(i===2){
  // Search every matching diagonal, count consecutive equal positions (no table).
  let max=0
  for(let offset=1-m;offset<n;offset++){
   let len=0
   for(let j=Math.max(0,-offset);j<m&&j+offset<n;j++){
    len=a[j+offset]===b[j]?len+1:0;max=Math.max(max,len)
   }
  }
  return String(max)
 }
 if(i===3||i===4){
  // Independent LPS interval recurrence.
  const d=Array.from({length:n},()=>new Int32Array(n))
  for(let start=n-1;start>=0;start--){
   d[start][start]=1
   for(let end=start+1;end<n;end++)d[start][end]=a[start]===a[end]?2+(d[start+1]?.[end-1]??0):Math.max(d[start+1][end],d[start][end-1])
  }
  const L=n?d[0][n-1]:0
  return String(i===3?L:n-L)
 }
 if(i===5||i===6)return String(n+m-2*lcsSuffix(a,b))
 if(i===8){
  // Exact BigInt suffix counts; only reduce final result.
  let prev=Array(m+1).fill(0n);prev[m]=1n
  for(let x=n-1;x>=0;x--){
   const row=prev.slice()
   for(let y=m-1;y>=0;y--)if(a[x]===b[y])row[y]+=prev[y+1]
   prev=row
  }
  return String(prev[0]%M)
 }
 if(i===9){
  // Full matrix using forward edit transitions rather than prefix recurrence.
  const d=Array.from({length:n+1},()=>new Int32Array(m+1).fill(n+m+1));d[0][0]=0
  for(let x=0;x<=n;x++)for(let y=0;y<=m;y++){
   const cost=d[x][y]
   if(x<n)d[x+1][y]=Math.min(d[x+1][y],cost+1)
   if(y<m)d[x][y+1]=Math.min(d[x][y+1],cost+1)
   if(x<n&&y<m)d[x+1][y+1]=Math.min(d[x+1][y+1],cost+Number(a[x]!==b[y]))
  }
  return String(d[n][m])
 }
 // Suffix-state wildcard automaton: advance on matches and expand star zero/one paths.
 const d=Array.from({length:n+1},()=>new Uint8Array(m+1));d[n][m]=1
 for(let x=n;x>=0;x--)for(let y=m-1;y>=0;y--){
  const p=b[y]
  if(p==='*')d[x][y]=d[x][y+1]||(x<n&&d[x+1][y])
  else if(x<n&&(p==='?'||a[x]===p))d[x][y]=d[x+1][y+1]
 }
 return d[0][0]?'YES':'NO'
}
test('All 3,489 string DP samples and fixtures agree with independent oracles',()=>{
 let count=0
 for(let i=0;i<data.problems.length;i++){
  const p=data.problems[i],seen=new Set()
  for(const s of [...p.samples,...extra[p.id]]){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(oracle(i,s.input),s.expected,p.id),p.id+' fixture '+count);count++
  }
 }
 assert.equal(count,3489)
})
