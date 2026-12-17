import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput,isPatternProblem} from '../../apps/web/src/arena/problems.ts'
const data=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'))
const cases=JSON.parse(readFileSync(new URL('./pattern-cases.json',import.meta.url),'utf8'))
const basics=problems.filter(p=>editorials[p.id]?.module==='basics')
test('31 original Basics source paths resolve to unique complete lessons',()=>{
 assert.equal(basics.length,31);assert.equal(new Set(basics.map(p=>editorials[p.id].sourcePath)).size,31)
 for(const p of basics){const e=editorials[p.id];assert.equal(problemForSource(e.sourcePath)?.id,p.id);assert.equal(p.samples.length,3);assert.equal(e.examples.length,3);assert.ok(e.solution.includes('int main()'));assert.ok(e.dryRun.length&&e.hints.length&&e.mistakes.length);assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})));assert.ok(data.problems.some(x=>x.id===p.id))}
})
test('pattern samples match separately generated full-range expected outputs',()=>{
 const patterns=basics.filter(p=>isPatternProblem(p.id));assert.equal(patterns.length,23)
 for(const p of patterns)for(const s of p.samples){const e=cases[p.id].find(c=>c.input===s.input);assert.ok(e);assert.equal(s.expected,e.expected)}
})
test('pattern grading preserves row breaks and indentation',()=>{
 const id='cpp-basics-15',expected='  *\n ***\n*****'
 assert.ok(matchesProblemOutput('  *  \r\n ***\r\n*****\r\n',expected,id))
 assert.ok(!matchesProblemOutput('*\n***\n*****',expected,id))
 assert.ok(!matchesProblemOutput('  * *** *****',expected,id))
 assert.ok(!matchesProblemOutput('\n'+expected,expected,id))
 assert.ok(matchesProblemOutput('1\n2','1 2','array-sum'))
})
