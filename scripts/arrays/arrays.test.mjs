import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const data=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'))
const oldPaths=['1_largestElement.cpp','2_secondLargestSmallestEle.cpp','3_sortedArray.cpp','4_removeDup.cpp','5_leftRotatebyOne.cpp','7_movesZeroesToEnd.cpp','8_linearSearch.cpp','15_twoSum.cpp','18_maximumSubarraySum.cpp']
const newPaths=['6_leftRotatebyD.cpp','6_bubble_recursion.cpp','9_findUnionOfTwoSortedArray.cpp','10_findIntersectionOfTwoSortedArray.cpp','11_findMissingNumber.cpp','12_maximumConsecutiveOnes.cpp','13_numberThatAppearsOnes.cpp','14_longestSubarrayWithsum.cpp','16_sortArrayOf_0s_1s_2s.cpp','17_majorityElementHalf.cpp','19_profitMaximizeStockProce.cpp','20_alternativePosNeg.cpp','21_alternativePosNeg2.cpp','22_next_permutation.cpp','23_leaders.cpp','24_longestConsecutiveSequence.cpp']
test('Arrays Part 1 links 25 distinct source files and keeps standalone Array Sum',()=>{
 const previousPaths=new Set([...oldPaths,...newPaths].map(p=>'07_Arrays/'+p));const es=Object.values(editorials).filter(e=>e.module==='arrays'&&(!e.sourcePath||previousPaths.has(e.sourcePath)));assert.equal(es.length,26);assert.deepEqual(es.filter(e=>e.sourcePath).map(e=>e.sourcePath).sort(),[...oldPaths,...newPaths].map(p=>'07_Arrays/'+p).sort());assert.equal(es.filter(e=>!e.sourcePath).length,1);assert.ok(problems.some(p=>p.id==='array-sum'))
 for(const p of data.problems){const e=editorials[p.id];assert.deepEqual(e,data.editorials[p.id]);assert.deepEqual(problems.find(x=>x.id===p.id),p);assert.equal(problemForSource(e.sourcePath)?.id,p.id);assert.equal(p.samples.length,3);assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})));assert.ok(e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space));assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3)}
})
function oracle(id,input){const vals=input.trim().split(/\s+/).map(Number),n=vals[0],a=vals.slice(1,n+1),tail=vals[n+1],sorted=x=>[...x].sort((u,v)=>u-v),show=x=>x.length?x.join(' '):'NONE';switch(id){
 case 'rotate-left-d':return [...a.slice(tail%n),...a.slice(0,tail%n)].join(' ')
 case 'recursive-bubble-review':case 'sort-colors':return sorted(a).join(' ')
 case 'union':return show(sorted(new Set([...a,...vals.slice(n+2)])))
 case 'intersection':{const b=vals.slice(n+2);return show(a.filter(x=>{const j=b.indexOf(x);if(j<0)return false;b.splice(j,1);return true}))}
 case 'missing-number':return Array.from({length:n},(_,i)=>i+1).find(x=>!a.includes(x))
 case 'consecutive-ones':return Math.max(0,...a.join('').split('0').map(s=>s.length))
 case 'single-number':return a.find(x=>a.filter(y=>y===x).length===1)
 case 'longest-subarray-sum':{let best=0;for(let i=0;i<n;i++){let s=0;for(let j=i;j<n;j++){s+=a[j];if(s===tail)best=Math.max(best,j-i+1)}}return best}
 case 'majority-half':return a.find(x=>a.filter(y=>y===x).length>n/2)??'NONE'
 case 'stock-profit':return Math.max(0,...a.flatMap((x,i)=>a.slice(i+1).map(y=>y-x)))
 case 'alternate-balanced':case 'alternate-general':{const p=a.filter(x=>x>=0),m=a.filter(x=>x<0),r=[];while(p.length&&m.length)r.push(p.shift(),m.shift());return [...r,...p,...m].join(' ')}
 case 'next-permutation':{const permutations=[];function gen(prefix,remaining){if(!remaining.length){permutations.push(prefix);return}remaining.forEach((x,i)=>gen([...prefix,x],remaining.filter((_,j)=>i!==j)))}gen([],a);permutations.sort((x,y)=>{for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]-y[i];return 0});const distinct=[...new Set(permutations.map(x=>x.join(' ')))];return distinct[(distinct.indexOf(a.join(' '))+1)%distinct.length]}
 case 'leaders':return a.filter((x,i)=>a.slice(i+1).every(y=>x>y)).join(' ')
 case 'longest-consecutive':{const b=sorted(new Set(a));let best=0,run=0;for(let i=0;i<b.length;i++){run=i&&b[i]===b[i-1]+1?run+1:1;best=Math.max(run,best)}return best}
 default:throw Error(id)
}}
test('independent public sample oracles agree for all 16 lessons',()=>{for(const p of data.problems)for(const s of p.samples)assert.ok(matchesProblemOutput(String(oracle(p.id.slice(7),s.input)),s.expected,p.id),`${p.id}: ${s.input}`);assert.ok(!matchesProblemOutput('2','2 2','arrays-intersection'));assert.ok(!matchesProblemOutput('1','NONE','arrays-majority-half'))})
