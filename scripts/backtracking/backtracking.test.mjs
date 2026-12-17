import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const data=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'))
test('all remaining 18 advanced recursion files map to complete unique editorials',()=>{
 const batch=problems.filter(p=>Object.hasOwn(data.editorials,p.id));assert.equal(batch.length,18)
 const recursion=Object.values(editorials).filter(e=>e.module==='recursion');assert.equal(recursion.length,36)
 const indices=batch.map(p=>Number(editorials[p.id].sourcePath.split('/').at(-1).split('_')[0])).sort((a,b)=>a-b)
 assert.deepEqual(indices,Array.from({length:18},(_,i)=>i+10))
 for(const p of batch){const e=editorials[p.id];assert.equal(problemForSource(e.sourcePath)?.id,p.id);assert.equal(e.module,'recursion');assert.deepEqual(p,data.problems.find(x=>x.id===p.id));assert.deepEqual(e,data.editorials[p.id]);assert.equal(p.samples.length,3);assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})));assert.ok(e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space));assert.ok(e.dryRun.length>=3&&e.hints.length>=2&&e.mistakes.length>=2)}
})
test('enumeration output contracts preserve order, boundaries and multiplicity',()=>{
 const id='backtracking-all-target-subsequences'
 assert.ok(matchesProblemOutput('[ 1 1 ]\n[ 2 ]','[ 1 1 ] [ 2 ]',id))
 assert.ok(!matchesProblemOutput('[ 2 ] [ 1 1 ]','[ 1 1 ] [ 2 ]',id))
 assert.ok(!matchesProblemOutput('[ 1 1 2 ]','[ 1 1 ] [ 2 ]',id))
 assert.ok(!matchesProblemOutput('[ 0 ] [ ]','[ 0 ] [ 0 ] [ ]',id))
 assert.ok(!matchesProblemOutput('NONE','[ ]',id))
 assert.ok(!matchesProblemOutput('*\n***',' *\n***','cpp-basics-15'))
})
