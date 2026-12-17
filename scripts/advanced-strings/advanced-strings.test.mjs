import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
import {modules} from '../../apps/web/src/curriculum.ts'
registerHooks({resolve(specifier,context,next){if(context.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(specifier))return next(specifier+'.ts',context);return next(specifier,context)}})
const {buildSheet,stats}=await import('../../apps/web/src/roadmap/model.ts')
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json'),all=read('./all-source-map.json')
test('Final curriculum matches all 508 original source paths and 509 practice problems',()=>{
 assert.equal(data.problems.length,15);assert.equal(sources.length,15);assert.equal(all.length,508)
 assert.equal(new Set(all.map(s=>s.path)).size,508);assert.ok(all.every(s=>/^[a-f0-9]{40}$/.test(s.sha)))
 assert.deepEqual(sources,all.filter(s=>s.path.startsWith('20_Strings_Hard/')))
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 assert.equal(problems.length,509);assert.equal(new Set(problems.map(p=>p.id)).size,509)
 const linked=Object.entries(editorials).filter(([,e])=>e.sourcePath)
 assert.equal(linked.length,508)
 assert.deepEqual(linked.map(([,e])=>e.sourcePath).sort(),all.map(s=>s.path).sort())
 assert.deepEqual(Object.keys(editorials).filter(id=>!editorials[id].sourcePath),['array-sum'])
 const entries=all.map((s,i)=>{
  const m=modules.find(m=>s.path.startsWith(m.folder+'/'));assert.ok(m,s.path)
  return {module:m.slug,path:s.path,id:String(i+1).padStart(24,'0'),title:s.path.split('/').at(-1),bytes:100,lines:10}
 })
 const sheet=buildSheet(entries),rows=sheet.flatMap(m=>m.rows)
 assert.equal(sheet.length,20);assert.equal(rows.length,509);assert.equal(rows.filter(r=>r.source&&r.problemId).length,508)
 assert.deepEqual(stats(rows,{}),{total:509,done:0,ready:509,bookmarks:0})
 for(const m of sheet){
  assert.equal(m.rows.filter(r=>r.source).length,m.module.count,m.module.slug)
  assert.ok(m.rows.every(r=>r.problemId),m.module.slug)
 }
 for(const p of data.problems){
  const e=editorials[p.id];assert.deepEqual(e,data.editorials[p.id]);assert.deepEqual(problems.find(x=>x.id===p.id),p)
  assert.equal(problemForSource(e.sourcePath)?.id,p.id);assert.equal(p.samples.length,3)
  assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.length>=3&&e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3&&p.starter.includes('TODO'))
 }
})
const str=s=>s==='-'?'':s,txt=s=>s||'EMPTY',seq=a=>a.join(' ')||'EMPTY',rev=s=>[...s].reverse().join('')
function oracle(i,input){
 const tokens=input.trim().split(/\s+/),s=str(tokens[0])
 if(i===0){let balance=0,low=0;for(const c of s){balance+=c==='('?1:-1;low=Math.min(low,balance)}return String(balance-2*low)}
 if(i===1){
  let ans='1';for(let n=1;n<Number(s);n++)ans=ans.replace(/(.)\1*/g,x=>String(x.length)+x[0]);return ans
 }
 if(i===2){
  const q=+tokens[1],a=tokens.slice(2).map(Number);assert.equal(a.length,4*q)
  const out=[];for(let j=0;j<q;j++){const [l,r,u,v]=a.slice(j*4,j*4+4);out.push(s.slice(l,r+1)===s.slice(u,v+1)?'YES':'NO')}return seq(out)
 }
 if(i===3||i===9||i===10){
  const p=str(tokens[1]);if(i===10)return String(s.indexOf(p));if(!p)return '0'
  const out=[];for(let j=s.indexOf(p);j>=0;j=s.indexOf(p,j+1))out.push(j)
  return seq(out)
 }
 if(i===4){
  if(s.length>3000&&new Set(s).size===1)return txt(s.slice(1))
  let best=''
  for(let a=0;a<s.length;a++)for(let b=a+1;b<s.length;b++){
   let len=0;while(b+len<s.length&&s[a+len]===s[b+len])len++
   const w=s.slice(a,a+len);if(w.length>best.length||(w.length===best.length&&w<best))best=w
  }
  return txt(best)
 }
 if(i===5){
  const b=str(tokens[1]);if(!b)return '0';if(!s)return '-1'
  // Every match in a periodic stream has a representative in the first period.
  if(s.length*b.length>1000000){
   const q=Math.ceil(b.length/s.length);for(const k of [q,q+1])if(s.repeat(k).includes(b))return String(k);return '-1'
  }
  let best=Infinity
  for(let a=0;a<s.length;a++){let j=0;while(j<b.length&&s[(a+j)%s.length]===b[j])j++;if(j===b.length)best=Math.min(best,Math.ceil((a+j)/s.length))}
  return String(Number.isFinite(best)?best:-1)
 }
 if(i===6||i===13){
  if(s.length>3000&&new Set(s).size===1)return txt(s.slice(1))
  for(let n=s.length-1;n>0;n--)if(s.startsWith(s.slice(-n)))return s.slice(0,n)
  return 'EMPTY'
 }
 if(i===7){
  if(new Set(s).size===1)return String(Math.floor(s.length/2))
  const seen=new Set();for(let h=1;2*h<=s.length;h++)for(let j=0;j+2*h<=s.length;j++){let a=s.slice(j,j+h);if(a===s.slice(j+h,j+2*h))seen.add(a+a)}
  return String(seen.size)
 }
 if(i===8){
  if(!s)return 'EMPTY'
  if(new Set(s).size===1)return seq([0,...Array.from({length:s.length-1},(_,j)=>s.length-j-1)])
  return seq(Array.from({length:s.length},(_,i)=>{if(!i)return 0;let j=0;while(i+j<s.length&&s[j]===s[i+j])j++;return j}))
 }
 if(i===11){
  for(let k=1;k<s.length;k++)if(s.length%k===0&&s.slice(0,k).repeat(s.length/k)===s)return 'YES';return 'NO'
 }
 if(i===12){let k=s.length;while(k&&s.slice(0,k)!==rev(s.slice(0,k)))k--;return txt(rev(s.slice(k))+s)}
 if(new Set(s).size===1){
  let n=BigInt(s.length);return String((n<5n?0n:n*(n-1n)*(n-2n)*(n-3n)*(n-4n)/120n)%1000000007n)
 }
 let count=0
 for(let a=0;a<s.length;a++)for(let b=a+1;b<s.length;b++)for(let d=b+2;d<s.length;d++)for(let e=d+1;e<s.length;e++)if(s[a]===s[e]&&s[b]===s[d])count+=d-b-1
 return String(count%1000000007)
}
test('All 2,796 string fixtures agree with independent exact oracles',()=>{
 let count=0
 for(const [i,p] of data.problems.entries()){
  const seen=new Set()
  for(const f of [...p.samples,...extra[p.id]]){
   assert.ok(!seen.has(f.input),p.id);seen.add(f.input);const actual=oracle(i,f.input)
   assert.ok(matchesProblemOutput(actual,f.expected,p.id),p.id+' fixture '+count);count++
  }
 }
 assert.equal(count,2796)
})
test('Real polynomial hash collision is rejected in equality and Rabin–Karp tasks',()=>{
 const h=s=>[...s].reduce(([v,p],c)=>[(v+BigInt(c.charCodeAt(0)-96)*p)%1000000007n,p*31n%1000000007n],[0n,1n])[0]
 const a='vemtjico',b='fmrvwwxk';assert.notEqual(a,b);assert.equal(h(a),h(b))
 assert.ok(extra['astr-substring-hash'].some(f=>f.input.startsWith(a+b+'\n')&&f.expected==='NO'))
 assert.ok(extra['astr-rabin-karp'].some(f=>f.input===a+'\n'+b+'\n'&&f.expected==='EMPTY'))
})

test('The Arena no longer calls the obsolete sample-count comparator',()=>{
 const arena=readFileSync(new URL('../../apps/web/src/arena/CodingArena.tsx',import.meta.url),'utf8')
 assert.doesNotMatch(arena,/\bmatchesOutput\(r\.stdout,problem\.samples\[i\]\.expected\)/)
 assert.ok(arena.includes('matchesProblemOutput')||arena.includes('summarizeRun'),'Expected pattern-aware sample comparison or the audited shared model')
})
