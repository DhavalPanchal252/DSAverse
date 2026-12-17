import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const data=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'))
const extra=JSON.parse(readFileSync(new URL('./extra-cases.json',import.meta.url),'utf8'))
const paths=['17_prefixToPostfix.cpp','18_nextGreatestElement.cpp','19_nextGreatestElementCirclular.cpp','20_nextSmallerElement.cpp','21_noOfNGE.cpp','22_trappingWater.cpp','23_sumofSubarrayMinimums.cpp','24_asteroidCollision.cpp','25_sumOfSubarrayRanges.cpp','26_removeKdigitToMakeMinimumNum.cpp','27_largestRectangleInHistogram.cpp','28_maximumRectangle.cpp','29_slidingWindowMaximum.cpp','30_stockSpanProblem.cpp','31_celebrityProblem.cpp','32_lruCache.cpp'].map(x=>'11_Stack_Queue/'+x)
test('Stacks & Queues Part 2: all 32 source files map once and new lessons are complete',()=>{
 assert.equal(data.problems.length,16)
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),paths)
 const all=Object.values(editorials).filter(e=>e.module==='stack-queue'&&e.sourcePath)
 assert.equal(all.length,32);assert.equal(new Set(all.map(e=>e.sourcePath)).size,32)
 for(const p of data.problems){
  const e=editorials[p.id];assert.deepEqual(e,data.editorials[p.id]);assert.equal(e.module,'stack-queue')
  assert.deepEqual(problems.find(x=>x.id===p.id),p);assert.equal(problemForSource(e.sourcePath)?.id,p.id)
  assert.equal(p.samples.length,3);assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3)
  assert.ok(p.starter.includes('TODO'))
 }
})
const out=a=>a.length?a.join(' '):'NONE'
function oracle(id,input){
 const words=input.trim().split(/\s+/)
 const num=words.map(Number),n=num[0],a=num.slice(1,n+1),tail=num.slice(n+1)
 switch(id){
  case 'sq2-prefix-postfix':{
   const s=words[0];let p=0
   function visit(){const c=s[p++];assert.ok(c);return '+-*/^'.includes(c)?visit()+visit()+c:c}
   const result=visit();assert.equal(p,s.length);return result
  }
  case 'sq2-nge-subset':{
   const b=tail.slice(1,1+tail[0])
   return out(a.map(x=>{const j=b.indexOf(x);return j<0?'NONE':b.slice(j+1).find(y=>y>x)??'NONE'}))
  }
  case 'sq2-nge-circular':return out(a.map((x,i)=>[...a.slice(i+1),...a.slice(0,i)].find(y=>y>x)??'NONE'))
  case 'sq2-next-smaller':return out(a.map((x,i)=>a.slice(i+1).find(y=>y<x)??'NONE'))
  case 'sq2-count-greater':return out(tail.slice(1).map(i=>a.slice(i+1).filter(x=>x>a[i]).length))
  case 'sq2-rainwater':return String(a.reduce((s,x,i)=>s+Math.max(0,Math.min(Math.max(...a.slice(0,i+1)),Math.max(...a.slice(i)))-x),0))
  case 'sq2-subarray-minimums':
  case 'sq2-subarray-ranges':{
   let sum=0
   for(let i=0;i<n;i++){let lo=a[i],hi=a[i];for(let j=i;j<n;j++){lo=Math.min(lo,a[j]);hi=Math.max(hi,a[j]);sum+=id==='sq2-subarray-minimums'?lo:hi-lo}}
   return String(sum)
  }
  case 'sq2-asteroids':{
   let b=a.slice()
   for(;;){const j=b.findIndex((x,i)=>x>0&&b[i+1]<0);if(j<0)return out(b);const [x,y]=b.slice(j,j+2);b.splice(j,2,...(x>-y?[x]:x<-y?[y]:[]))}
  }
  case 'sq2-remove-k-digits':{
   const s=words[0],k=Number(words[1]);let start=0,result=''
   // Select the earliest smallest digit from each feasible next-position window.
   for(let left=s.length-k;left>0;left--){
    let best=start
    for(let j=start+1;j<=s.length-left;j++)if(s[j]<s[best])best=j
    result+=s[best];start=best+1
   }
   return result.replace(/^0+/,'')||'0'
  }
  case 'sq2-histogram':{
   let best=0
   for(let i=0;i<n;i++){let lo=a[i];for(let j=i;j<n;j++){lo=Math.min(lo,a[j]);best=Math.max(best,lo*(j-i+1))}}
   return String(best)
  }
  case 'sq2-maximal-rectangle':{
   const r=n,c=num[1],bits=words.slice(2).join('').split('').map(Number)
   const m=Array.from({length:r},(_,i)=>bits.slice(i*c,(i+1)*c))
   let best=0
   for(let top=0;top<r;top++){let good=Array(c).fill(1);for(let bottom=top;bottom<r;bottom++){let width=0;for(let j=0;j<c;j++){good[j]&=m[bottom][j];width=good[j]?width+1:0;best=Math.max(best,width*(bottom-top+1))}}}
   return String(best)
  }
  case 'sq2-window-max':{
   const k=tail[0]
   return out(k?Array.from({length:n-k+1},(_,i)=>Math.max(...a.slice(i,i+k))):[])
  }
  case 'sq2-stock-span':return out(a.map((x,i)=>{let j=i-1;while(j>=0&&a[j]<=x)--j;return i-j}))
  case 'sq2-celebrity':{
   for(let i=0;i<n;i++){let ok=true;for(let j=0;j<n;j++)if(i!==j&&(num[1+i*n+j]!==0||num[1+j*n+i]!==1))ok=false;if(ok)return String(i)}
   return '-1'
  }
  case 'sq2-lru-cache':{
   const cap=n,q=num[1],cache=new Map(),ans=[]
   let p=2
   for(let i=0;i<q;i++){
    const op=words[p++]
    if(op==='SIZE'){ans.push(cache.size);continue}
    const key=Number(words[p++])
    if(op==='GET'){
     if(!cache.has(key))ans.push('MISS')
     else{const v=cache.get(key);ans.push(v);cache.delete(key);cache.set(key,v)}
    }else if(op==='PUT'){
     const value=Number(words[p++])
     if(cap){if(cache.has(key))cache.delete(key);else if(cache.size===cap)cache.delete(cache.keys().next().value);cache.set(key,value)}
     ans.push('OK')
    }else throw Error(op)
   }
   assert.equal(p,words.length);return ans.join('\n')
  }
  default:throw Error(id)
 }
}
test('Independent brute-force, greedy-window and ordered-map oracles agree with all fixtures',()=>{
 let count=0
 for(const p of data.problems)for(const s of [...p.samples,...extra[p.id]]){
  assert.ok(matchesProblemOutput(oracle(p.id,s.input),s.expected,p.id),p.id+' '+s.input)
  count++
 }
 assert.equal(count,4384)
})
