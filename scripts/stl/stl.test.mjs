import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const data=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'))
const stl=problems.filter(p=>editorials[p.id]?.module==='stl')
test('all 22 STL source paths map to individual practice lessons',()=>{
 assert.equal(stl.length,22);assert.equal(new Set(stl.map(p=>editorials[p.id].sourcePath)).size,22)
 for(const p of stl){const e=editorials[p.id];assert.equal(problemForSource(e.sourcePath)?.id,p.id);assert.ok(e.sourcePath.startsWith('02_STL/'));assert.ok(e.approaches[0].steps.length>=3);assert.ok(e.hints.length&&e.mistakes.length&&e.dryRun.length);assert.ok(e.solution.includes('int main()'));assert.equal(p.samples.length,3);assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})));assert.deepEqual(p,data.problems.find(x=>x.id===p.id))}
})
test('STL uses token comparison while pattern grading stays exact',()=>{
 assert.ok(matchesProblemOutput('1 2\r\n3  ', '1 2 3','stl-vector'))
 assert.ok(!matchesProblemOutput('1 3 2','1 2 3','stl-vector'))
 assert.ok(!matchesProblemOutput('yes','YES','stl-unorderset'))
 assert.ok(!matchesProblemOutput('*\n***',' *\n***','cpp-basics-15'))
})
