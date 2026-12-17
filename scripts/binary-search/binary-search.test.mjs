import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const data=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'))
test('Binary Search part 1: 16 new source mappings and original binary search preserved',()=>{
 assert.equal(data.problems.length,16)
 assert.equal(problemForSource('08_Binary_Search/1_binarySearch.cpp')?.id,'binary-search')
 for(const p of data.problems){const e=editorials[p.id];assert.deepEqual(e,data.editorials[p.id]);assert.deepEqual(problems.find(x=>x.id===p.id),p);assert.equal(problemForSource(e.sourcePath)?.id,p.id);assert.equal(p.samples.length,3);assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})));assert.ok(e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space));assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3)}
 assert.equal(new Set(data.problems.map(p=>editorials[p.id].sourcePath)).size,16)
})
function oracle(id,input){const v=input.trim().split(/\s+/),n=Number(v[0]),a=v.slice(1,n+1).map(Number),k=Number(v[n+1]);const l=a.filter(x=>x<k).length,r=a.filter(x=>x<=k).length;switch(id){
 case 'lower-bound':case 'insert-position':return l
 case 'upper-bound':return r
 case 'floor':return a[r-1]??'NONE'
 case 'ceil':return a[l]??'NONE'
 case 'first-last':return l===r?'-1 -1':`${l} ${r-1}`
 case 'count-occurrences':return a.filter(x=>x===k).length
 case 'rotated-search':return a.indexOf(k)
 case 'rotated-duplicates':return a.includes(k)?'YES':'NO'
 case 'rotated-min':return Math.min(...a)
 case 'rotation-count':case 'peak':return a.indexOf(id==='peak'?Math.max(...a):Math.min(...a))
 case 'single-sorted':return a.find(x=>a.filter(y=>x===y).length===1)
 case 'integer-sqrt':{const x=BigInt(v[0]);let z=BigInt(Math.floor(Math.sqrt(Number(x))));while(z*z>x)z--;while((z+1n)**2n<=x)z++;return z}
 case 'nth-root':{const x=BigInt(v[0]),p=BigInt(v[1]);let z=BigInt(Math.round(Number(x)**(1/Number(p))));return z**p===x?z:-1}
 case 'koko':{if(k<n)return -1;for(let speed=1;speed<=Math.max(...a);speed++)if(a.reduce((s,x)=>s+Math.ceil(x/speed),0)<=k)return speed;return -1}
 default:throw Error(id)
}}
test('Independent public sample oracles agree for all 16 lessons',()=>{for(const p of data.problems)for(const s of p.samples)assert.ok(matchesProblemOutput(String(oracle(p.id.slice(3),s.input)),s.expected,p.id),`${p.id}: ${s.input}`)})
