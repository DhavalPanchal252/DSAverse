import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
registerHooks({resolve(specifier,context,next){if(context.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(specifier))return next(specifier+'.ts',context);return next(specifier,context)}})
const {buildSheet,stats}=await import('../../apps/web/src/roadmap/model.ts')
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json'),manifest=read('./all-dp-source-map.json')

const counts=[6, 7, 11, 11, 7, 8, 6, 2],group='19_DP/8_DP_Squares/'
test('Exact DP mappings and complete source inventory through this milestone',()=>{
 assert.equal(data.problems.length,2);assert.equal(sources.length,2);assert.equal(manifest.length,58)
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
 assert.ok(stats(rows,{}).ready>=58)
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
function oracle(i,input){
 const [r,c,...a]=input.trim().split(/\s+/).map(Number)
 assert.ok(r>=0&&c>=0&&r<=1000&&c<=1000&&a.length===r*c&&a.every(x=>x===0||x===1))
 if(!r||!c)return '0'
 if(r*c<=10000){
  if(i===0){
   let best=0
   for(let top=0;top<r;top++){
    const valid=new Uint8Array(c).fill(1)
    for(let bottom=top;bottom<r;bottom++){
     let run=0
     for(let j=0;j<c;j++){valid[j]&=a[bottom*c+j];run=valid[j]?run+1:0;best=Math.max(best,run*(bottom-top+1))}
    }
   }
   return String(best)
  }
  const z=Array.from({length:r+1},()=>new Int32Array(c+1));let count=0
  for(let x=1;x<=r;x++)for(let y=1;y<=c;y++)z[x][y]=a[(x-1)*c+y-1]+z[x-1][y]+z[x][y-1]-z[x-1][y-1]
  for(let x=0;x<r;x++)for(let y=0;y<c;y++)for(let k=1;k<=Math.min(r-x,c-y);k++)if(z[x+k][y+k]-z[x][y+k]-z[x+k][y]+z[x][y]===k*k)count++
  return String(count)
 }
 if(i===0){
  const h=new Int32Array(c),left=new Int32Array(c),right=new Int32Array(c).fill(c);let best=0
  for(let x=0;x<r;x++){
   let lo=0,hi=c
   for(let j=0;j<c;j++)if(a[x*c+j]){h[j]++;left[j]=Math.max(left[j],lo)}else{h[j]=0;left[j]=0;lo=j+1}
   for(let j=c-1;j>=0;j--)if(a[x*c+j]){right[j]=Math.min(right[j],hi);best=Math.max(best,h[j]*(right[j]-left[j]))}else{right[j]=c;hi=j}
  }
  return String(best)
 }
 const d=new Int32Array((r+1)*(c+1));let count=0
 for(let x=r-1;x>=0;x--)for(let y=c-1;y>=0;y--)if(a[x*c+y]){
  const j=x*(c+1)+y;d[j]=1+Math.min(d[j+1],d[j+c+1],d[j+c+2]);count+=d[j]
 }
 return String(count)
}
test('All 1,563 square DP fixtures agree with independent oracles',()=>{
 let count=0
 for(const [i,p] of data.problems.entries()){
  const seen=new Set()
  for(const s of [...p.samples,...extra[p.id]]){
   assert.ok(!seen.has(s.input),p.id);seen.add(s.input);assert.ok(matchesProblemOutput(oracle(i,s.input),s.expected,p.id),p.id+' fixture '+count);count++
  }
 }
 assert.equal(count,1563)
})
