import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const data=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'))
test('nine Mathematics lessons retain original source paths and complete editorial contracts',()=>{
 const maths=problems.filter(p=>editorials[p.id]?.module==='maths')
 assert.equal(maths.length,9)
 assert.equal(new Set(maths.map(p=>editorials[p.id].sourcePath)).size,9)
 for(const p of maths){const e=editorials[p.id];assert.equal(problemForSource(e.sourcePath)?.id,p.id);assert.ok(e.sourcePath.startsWith('03_MATHS/'));assert.deepEqual(p,data.problems.find(x=>x.id===p.id));assert.deepEqual(e,data.editorials[p.id]);assert.equal(p.samples.length,3);assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})));assert.ok(e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space));assert.ok(e.dryRun.length>=3&&e.hints.length>=2&&e.mistakes.length>=2)}
})
test('Mathematics output contracts preserve case and order without breaking patterns',()=>{
 assert.ok(matchesProblemOutput('1 2 3 4 6 12\r\n','1 2 3 4 6 12','maths-divisors'))
 assert.ok(!matchesProblemOutput('1 3 2 4 6 12','1 2 3 4 6 12','maths-divisors'))
 assert.ok(!matchesProblemOutput('yes','YES','maths-prime'))
 assert.ok(!matchesProblemOutput('','0','maths-reverse-number'))
 assert.ok(!matchesProblemOutput('*\n***',' *\n***','cpp-basics-15'))
})
