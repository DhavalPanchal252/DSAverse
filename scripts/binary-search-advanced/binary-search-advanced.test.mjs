import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const data=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'))
test('Binary Search Part 2: exact mapping and 32 complete unique source entries',()=>{
 assert.equal(data.problems.length,15)
 const all=Object.values(editorials).filter(e=>e.module==='binary-search'&&e.sourcePath)
 assert.equal(all.length,32);assert.equal(new Set(all.map(e=>e.sourcePath)).size,32)
 assert.equal(problemForSource('08_Binary_Search/1_binarySearch.cpp')?.id,'binary-search')
 for(const p of data.problems){const e=editorials[p.id];assert.deepEqual(e,data.editorials[p.id]);assert.deepEqual(problems.find(x=>x.id===p.id),p);assert.equal(problemForSource(e.sourcePath)?.id,p.id);assert.equal(p.samples.length,3);assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})));assert.ok(e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space));assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3)}
})
function oracle(id,input){const t=input.trim().split(/\s+/).map(Number),[n,k]=t,a=t.slice(2);switch(id){
 case 'bouquets':{const m=k,z=t[2],v=t.slice(3);for(const day of [...new Set(v)].sort((a,b)=>a-b)){let run=0,count=0;for(const x of v){run=x<=day?run+1:0;if(run===z){count++;run=0}}if(count>=m)return day}return -1}
 case 'smallest-divisor':for(let d=1;d<=Math.max(...a);d++)if(a.reduce((s,x)=>s+Math.ceil(x/d),0)<=k)return d;return -1
 case 'ship-capacity':case 'book-allocation':case 'split-largest-sum':case 'painters-partition':{if(k>n&&id!=='ship-capacity')return -1;let best=Infinity;for(let mask=0;mask<2**(n-1);mask++){let groups=1,sum=a[0],max=0;for(let i=1;i<n;i++){if(mask&(1<<(i-1))){max=Math.max(max,sum);sum=0;groups++}sum+=a[i]}if(id==='ship-capacity'?groups<=k:groups===k)best=Math.min(best,Math.max(max,sum))}return best}
 case 'kth-missing':{let left=k;for(let i=1;;i++)if(!a.includes(i)&&!--left)return i}
 case 'aggressive-cows':{if(k<2||k>n)return -1;let best=0;for(let mask=0;mask<2**n;mask++){const v=a.filter((x,i)=>mask&(1<<i)).sort((a,b)=>a-b);if(v.length===k)best=Math.max(best,Math.min(...v.slice(1).map((x,i)=>x-v[i])))}return best}
 case 'gas-stations':{let best=Infinity;const gaps=a.slice(1).map((x,i)=>x-a[i]);function go(i,left,max){if(i===gaps.length-1){best=Math.min(best,Math.max(max,gaps[i]/(left+1)));return}for(let x=0;x<=left;x++)go(i+1,left-x,Math.max(max,gaps[i]/(x+1)))}go(0,k,0);return (Math.ceil(best*1e6)/1e6).toFixed(6)}
 case 'median-two-sorted':case 'kth-two-sorted':{const v=a.slice(0,n+k).sort((a,b)=>a-b);if(id==='kth-two-sorted'){const r=a[n+k];return v[r-1]??'NONE'}return ((v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2).toFixed(1)}
 case 'row-max-ones':{const counts=Array.from({length:n},(_,i)=>a.slice(i*k,(i+1)*k).reduce((s,x)=>s+x,0));const max=Math.max(...counts);return max?counts.indexOf(max):-1}
 case 'matrix-search':case 'matrix-search-ii':return a.slice(0,n*k).includes(a[n*k])?'YES':'NO'
 case 'matrix-peak':{const i=a.indexOf(Math.max(...a));return `${Math.floor(i/k)} ${i%k}`}
 default:throw Error(id)
}}
test('Independent public-sample oracles agree for all 15 lessons',()=>{for(const p of data.problems)for(const s of p.samples)assert.ok(matchesProblemOutput(String(oracle(p.id.slice(3),s.input)),s.expected,p.id),`${p.id}: ${s.input}`)})
