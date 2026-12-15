import assert from 'node:assert/strict'
import test from 'node:test'
import {problems,matchesOutput,normalizeOutput} from '../../apps/web/src/arena/problems.ts'
import {MAX_SOURCE,MAX_INPUT,MAX_OUTPUT,COMPILE_TIMEOUT,RUN_TIMEOUT} from '../../apps/web/src/arena/protocol.ts'
test('output comparison tolerates whitespace but preserves case and tokens',()=>{
 assert.equal(normalizeOutput(' 1\r\n  2\t3 '),'1 2 3')
 assert.equal(matchesOutput('YES\n','YES'),true)
 assert.equal(matchesOutput('yes','YES'),false)
 assert.equal(matchesOutput('12','1 2'),false)
 assert.equal(matchesOutput('','0'),false)
})
test('sample answers independently agree with reference algorithms',()=>{
 const reference={
  'array-sum':(a)=>String(a.slice(1,1+a[0]).reduce((s,x)=>s+x,0)),
  'binary-search':(a)=>String(a.slice(1,1+a[0]).indexOf(a[a[0]+1])),
  'two-sum':(a)=>{const n=a[0],target=a[n+1];for(let i=1;i<=n;i++)for(let j=i+1;j<=n;j++)if(a[i]+a[j]===target)return 'YES';return 'NO'}
 }
 for(const p of problems.filter(p=>Object.hasOwn(reference,p.id))){assert.equal(p.samples.length,3);for(const s of p.samples)assert.equal(reference[p.id](s.input.trim().split(/\s+/).map(Number)),s.expected)}
})
test('resource limits are explicit',()=>{assert.equal(MAX_SOURCE,65536);assert.equal(MAX_INPUT,16384);assert.equal(MAX_OUTPUT,32768);assert.equal(COMPILE_TIMEOUT,180000);assert.equal(RUN_TIMEOUT,5000)})
