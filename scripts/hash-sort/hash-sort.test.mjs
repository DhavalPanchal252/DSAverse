import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const data=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'))
const expectedPaths=['05_Hashing/1_brute_force.cpp','05_Hashing/2_optimized_approach.cpp','05_Hashing/3_char_hashing.cpp','05_Hashing/4_optimized_approach.cpp','05_Hashing/5_using_map.cpp','05_Hashing/6_highestFreq.cpp','06_Sorting/1_selection.cpp','06_Sorting/2_bubble.cpp','06_Sorting/3_insertion.cpp','06_Sorting/4_merge.cpp','06_Sorting/5_quick.cpp','06_Sorting/6_bubble_recursion.cpp','06_Sorting/7_insertion_recursion.cpp','06_Sorting/8_selection_recursion.cpp']
test('all 14 hashing and sorting source paths map once; 11 new lessons are complete',()=>{
 const batch=problems.filter(p=>Object.hasOwn(data.editorials,p.id));assert.equal(batch.length,11)
 const covered=Object.values(editorials).filter(e=>['hashing','sorting'].includes(e.module));assert.deepEqual(covered.map(e=>e.sourcePath).sort(),expectedPaths.sort())
 for(const p of batch){const e=editorials[p.id];assert.equal(problemForSource(e.sourcePath)?.id,p.id);assert.deepEqual(p,data.problems.find(x=>x.id===p.id));assert.deepEqual(e,data.editorials[p.id]);assert.equal(p.samples.length,3);assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})));assert.ok(e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space));assert.ok(e.dryRun.length>=3&&e.hints.length>=2&&e.mistakes.length>=2)}
})
test('independent frequency and sorting sample oracles agree; order and duplicates matter',()=>{
 for(const p of data.problems)for(const s of p.samples){let result;const a=s.input.trim().split(/\s+/).map(Number);if(p.id.startsWith('sorting-'))result=a.slice(1).sort((x,y)=>x-y).join(' ');else if(p.id.includes('character')){const [line,tail,qs]=s.input.split('\n');const q=qs.split(' ');assert.equal(q.length,Number(tail));result=q.map(c=>[...line].filter(v=>v===c).length).join(' ')}else if(p.id==='hashing-frequency-extrema'){const v=a.slice(1),counts=[...new Set(v)].map(x=>[x,v.filter(y=>y===x).length]);const hi=[...counts].sort((x,y)=>y[1]-x[1]||x[0]-y[0])[0],lo=[...counts].sort((x,y)=>x[1]-y[1]||x[0]-y[0])[0];result=[...hi,...lo].join(' ')}else{const n=a[0],v=a.slice(1,n+1),q=a.slice(n+2);assert.equal(q.length,a[n+1]);result=q.map(x=>v.filter(y=>y===x).length).join(' ')}assert.ok(matchesProblemOutput(result,s.expected,p.id),`${p.id}: ${s.input}`)}
 assert.ok(!matchesProblemOutput('1 2','1 1 2','sorting-merge'))
 assert.ok(!matchesProblemOutput('2 1','1 2','sorting-quick'))
})
