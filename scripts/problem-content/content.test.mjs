import test from 'node:test'
import assert from 'node:assert/strict'
import {problems,editorials,problemForSource,matchesOutput} from '../../apps/web/src/arena/problems.ts'
const references={
 'array-sum':(a)=>a.reduce((s,x)=>s+x,0),
 'binary-search':(a,t)=>a.indexOf(t),
 'two-sum':(a,t)=>a.some((x,i)=>a.slice(i+1).some(y=>x+y===t))?'YES':'NO',
 'largest-element':a=>Math.max(...a),
 'second-extrema':a=>{const d=[...new Set(a)].sort((x,y)=>x-y);return d.length<2?'NONE':`${d[1]} ${d.at(-2)}`},
 'is-sorted':a=>a.every((x,i)=>i===0||a[i-1]<=x)?'YES':'NO',
 'remove-duplicates':a=>[...new Set(a)].join(' '),
 'rotate-left-one':a=>[...a.slice(1),a[0]].join(' '),
 'move-zeroes':a=>[...a.filter(x=>x!==0),...a.filter(x=>x===0)].join(' '),
 'linear-search':(a,t)=>a.includes(t)?'YES':'NO',
 'max-subarray':a=>{let best=-Infinity;for(let i=0;i<a.length;i++){let sum=0;for(let j=i;j<a.length;j++){sum+=a[j];best=Math.max(best,sum)}}return best},
 'bubble-sort':a=>[...a].sort((x,y)=>x-y).join(' '),
 'selection-sort':a=>[...a].sort((x,y)=>x-y).join(' '),
 'insertion-sort':a=>[...a].sort((x,y)=>x-y).join(' ')
}
test('all practice problems have complete structured editorials',()=>{
 assert.equal(problems.length,509);assert.equal(Object.keys(editorials).length,problems.length)
 assert.equal(new Set(problems.map(p=>p.id)).size,problems.length)
 for(const p of problems){const e=editorials[p.id];assert.ok(e,p.id);for(const k of ['statement','input','output','constraints','solution'])assert.ok(e[k].trim(),`${p.id} ${k}`);for(const k of ['prerequisites','examples','hints','approaches','dryRun','mistakes'])assert.ok(e[k].length,`${p.id} ${k}`);for(const a of e.approaches){assert.ok(a.steps.length);assert.ok(a.time);assert.ok(a.space)}assert.ok(p.starter.includes('main(')||p.starter.includes('main ()'));assert.equal(p.samples.length,e.examples.length)}
})
test('sample contracts and independent expected outputs agree',()=>{
 for(const p of problems.filter(p=>Object.hasOwn(references,p.id)))for(const [i,s] of p.samples.entries()){const ex=editorials[p.id].examples[i];assert.equal(ex.input,s.input);assert.equal(ex.expected,s.expected);assert.ok(ex.explanation);const values=s.input.trim().split(/\s+/).map(Number),n=values[0],a=values.slice(1,n+1);assert.ok(matchesOutput(String(references[p.id](a,values[n+1])),s.expected),`${p.id} sample ${i+1}`)}
})
test('source links are unique and resolve to the correct curated problem',()=>{
 const linked=Object.entries(editorials).filter(([,e])=>e.sourcePath);assert.equal(linked.length,508);assert.equal(new Set(linked.map(([,e])=>e.sourcePath)).size,linked.length);for(const [id,e] of linked)assert.equal(problemForSource(e.sourcePath)?.id,id);assert.equal(problemForSource('missing.cpp'),undefined)
})
