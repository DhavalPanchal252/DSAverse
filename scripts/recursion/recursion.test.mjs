import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const data=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'))
test('all 18 recursion exercises retain exact original paths and complete learning contracts',()=>{
 const batch=problems.filter(p=>data.editorials[p.id]);assert.equal(batch.length,18)
 assert.equal(new Set(batch.map(p=>editorials[p.id].sourcePath)).size,18)
 assert.equal(batch.filter(p=>editorials[p.id].sourcePath.startsWith('04_Recursion/1_Basic/')).length,9)
 for(const p of batch){const e=editorials[p.id];assert.equal(problemForSource(e.sourcePath)?.id,p.id);assert.equal(e.module,'recursion');assert.deepEqual(p,data.problems.find(x=>x.id===p.id));assert.deepEqual(e,data.editorials[p.id]);assert.equal(p.samples.length,3);assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})));assert.ok(e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space));assert.ok(e.dryRun.length>=3&&e.hints.length>=2&&e.mistakes.length>=2)}
})
test('recursion practice comparison preserves token order and duplicate multiplicity',()=>{
 assert.ok(matchesProblemOutput('a\naa\na\n','a aa a','recursion-power-set'))
 assert.ok(!matchesProblemOutput('a aa','a a aa','recursion-power-set'))
 assert.ok(!matchesProblemOutput('11 10 01','01 10 11','recursion-binary-strings'))
 assert.ok(!matchesProblemOutput('0.125','0.12500000','recursion-power'))
 assert.ok(!matchesProblemOutput('*\n***',' *\n***','cpp-basics-15'))
})
