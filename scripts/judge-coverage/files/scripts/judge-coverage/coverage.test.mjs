import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm,readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createHash} from 'node:crypto'
import {expandedPrivateIds,initialPrivateIds,privateIds,registryKey,validatePrivateRegistry,parsePrivateRegistry} from '../../apps/api/src/judge/registry.ts'
import {problems,matchesProblemOutput,editorials} from '../../apps/web/src/arena/problems.ts'
import {checkerFor,checkOutput,expectedFor,canonicalInput,generateCases} from '../../apps/judge/contracts.mjs'
import {buildPrivateRelease,loadPrivateRelease,validateSuite,suiteFile} from '../../apps/judge/private-release.mjs'
const byId=new Map(problems.map(p=>[p.id,p]))
const out=(id,input,expected)=>assert.equal(expectedFor(id,input),expected,id)
const line=(...rows)=>rows.join('\n')+'\n'
const hash=s=>createHash('sha256').update(s).digest('hex')
async function temporary(fn){const root=await mkdtemp(join(tmpdir(),'dsa-coverage-test-'));try{return await fn(root)}finally{await rm(root,{recursive:true,force:true})}}
test('exact additive enrollment and every new public catalog example, including pattern checker parity',()=>{
 assert.equal(initialPrivateIds.length,36);assert.equal(expandedPrivateIds.length,70);assert.equal(privateIds.length,106)
 assert.equal(new Set(privateIds).size,106)
 for(const id of initialPrivateIds)assert.ok(privateIds.includes(id))
 let samples=0
 for(const id of expandedPrivateIds){
  const p=byId.get(id);assert.ok(p,id);assert.ok(editorials[id]?.solution,id)
  assert.ok(p.samples.length>=3,id)
  for(const s of p.samples){samples++;assert.ok(checkOutput(id,expectedFor(id,s.input),s.expected),id);assert.ok(matchesProblemOutput(expectedFor(id,s.input),s.expected,id),id)}
  const expected=checkerFor(id)==='pattern'?'pattern':'tokens'
  assert.equal(expected,/^cpp-basics-(09|1[0-9]|2[0-9]|3[01])$/.test(id)?'pattern':'tokens')
 }
 assert.equal(samples,210)
 assert.equal(problems.length,509)
 assert.throws(()=>expectedFor('ll-node','1\n'))
})
test('line-sensitive deduplication preserves significant whitespace, empty lines and line boundaries',()=>{
 for(const id of ['strings-anagram','strings-isomorphic','strings-rotation']){
  assert.notEqual(canonicalInput('a b\nab\n',id),canonicalInput('a  b\nab\n',id))
  assert.notEqual(canonicalInput('\na\n',id),canonicalInput('a\n\n',id))
  assert.equal(canonicalInput('a b\r\nab\r\n',id),canonicalInput('a b\nab\n',id))
 }
 out('strings-anagram',line('a b','ab '),'YES')
 out('strings-anagram',line('a  b','a b'),'NO')
 out('strings-isomorphic',line('aa','  '),'YES')
 out('strings-rotation',line('',''),'YES')
 out('strings-rotation',line('',' '),'NO')
 out('strings-common-prefix',line(0),'NONE')
 out('strings-common-prefix',line(2,'abc',''),'NONE')
 out('strings-exact-k-distinct',line('',0),'0')
 assert.throws(()=>expectedFor('strings-anagram','only one line'))
 assert.throws(()=>expectedFor('strings-common-prefix',line(2,'abc')))
 assert.throws(()=>expectedFor('strings-largest-odd',line('01')))
 assert.throws(()=>expectedFor('strings-parentheses-depth',line(')(')))
})
test('numeric precision, format, inclusive bounds, STL ordering and recursion edge checks',()=>{
 const table=[
  ['cpp-basics-02','2147483647 9223372036854775807 A -0.125 1000','2147483647\n9223372036854775807\nA\n-0.125\n1000.000000000'],
  ['cpp-basics-02','-2147483648 -9223372036854775808 z 0.875 -0','-2147483648\n-9223372036854775808\nz\n0.875\n-0.000000000'],
  ['cpp-basics-03',line('a  b','hi there'),'a  b\nhi\nhi there'],
  ['cpp-basics-05','1 2 3 4 5 6 7 8 9 10 11','2\n7\n10'],
  ['stl-iterator-end','4 -3 0 5 7 0','7'],
  ['stl-iterator-end','4 -3 0 5 7 3','-3'],
  ['stl-lower-bound','3 2 2 8 8','8 NONE'],
  ['stl-multisets','5 1 1 2 2 3 1 2','1 3'],
  ['stl-multisets','4 2 2 2 2 2 2','EMPTY'],
  ['stl-pairs','2 -1000000 -1000000 2 3 0','-1000000 -1000000 -2000000'],
  ['stl-queue','2 8 3 -2','8\n1 1'],
  ['stl-sort-2','4 0 2 3 2 -1 1 5 1','5 1\n-1 1\n3 2\n0 2'],
  ['stl-vector-insert','1 4 1 3 -1','4\n4 -1 -1 -1'],
  ['stl-vector-erase','3 1 2 3 1 1','1 2 3'],
  ['stl-vector-erase','3 1 2 3 0 3','EMPTY'],
  ['stl-permutation','aab','aab\naba\nbaa'],
  ['recursion-reverse-stack','3 1 2 3','1 2 3'],
  ['recursion-sort-stack','3 -1 2 0','2 0 -1'],
  ['recursion-sort-stack','0','EMPTY'],
  ['recursion-binary-strings','3','010\n011\n101\n110\n111'],
  ['sorting-recursive-selection','5 1000000000 -1000000000 0 2 -2','-1000000000 -2 0 2 1000000000'],
  ['strings-frequency-sort',line('A1a1'),'11Aa'],
  ['strings-longest-palindrome',line('babad'),'bab'],
  ['strings-largest-odd',line('4206'),'NONE']
 ]
 for(const [id,input,want] of table)out(id,input,want)
 for(const [id,input] of [
  ['cpp-basics-02','0 9223372036854775808 A 0 0'],['cpp-basics-02','0 1 A 0.1 0'],['cpp-basics-21','10'],
  ['cpp-basics-23','27'],['stl-vector-erase','3 1 2 3 3 1'],['stl-vector-insert','1 8 2 1 3'],['stl-vector-insert','1 8 1 0 3'],
  ['stl-unorderset','1 8 2 8'],['stl-iterator-end','1 8 1'],['stl-queue','1 7 9'],['stl-permutation','abcdefg'],
  ['recursion-sort-stack','2 1'],['recursion-binary-strings','13'],['sorting-recursive-bubble','2 1000000001 0'],
  ['strings-roman-to-int',line('IIII')],['strings-exact-k-distinct',line('abc',27)],['strings-reverse-words',line('a\tb')],
  ['strings-largest-odd',line('a2')],['strings-remove-outer-parentheses',line('(()')]
 ])assert.throws(()=>expectedFor(id,input),id)
})
test('all twenty-three patterns keep geometry and reject lost indentation or row boundaries',()=>{
 for(const id of privateIds.filter(id=>/^cpp-basics-(09|1[0-9]|2[0-9]|3[01])$/.test(id))){
  const limit=id==='cpp-basics-21'?9:/^cpp-basics-2[3-7]$/.test(id)?26:10
  for(let n=1;n<=limit;n++){
   const e=expectedFor(id,String(n)),lines=e.split('\n')
   const rows=id==='cpp-basics-28'?2*n:['cpp-basics-18','cpp-basics-19','cpp-basics-29','cpp-basics-31'].includes(id)?2*n-1:n
   assert.equal(lines.length,rows,id)
   assert.ok(checkOutput(id,lines.map(x=>x+'  ').join('\r\n')+'\r\n',e))
   if(lines.length>1)assert.equal(checkOutput(id,lines.join(' '),e),false,id)
  }
 }
 for(const id of ['cpp-basics-16','cpp-basics-17','cpp-basics-18','cpp-basics-26','cpp-basics-28','cpp-basics-29','cpp-basics-30']){
  const e=expectedFor(id,'4')
  assert.equal(checkOutput(id,e.replace(/ +/g,''),e),false,id)
 }
 out('cpp-basics-31','2','2 2 2\n2 1 2\n2 2 2')
 out('cpp-basics-26','3','  A\n ABA\nABCBA')
 out('cpp-basics-27','4','D\nC D\nB C D\nA B C D')
})
test('independent exhaustive comparisons for strings, ties and whitespace',()=>{
 const words=[]
 function build(s){words.push(s);if(s.length<4)for(const c of 'abc')build(s+c)}
 build('')
 const rank=s=>{const m=new Map();return [...s].map(c=>{if(!m.has(c))m.set(c,m.size);return m.get(c)}).join(',')}
 const rotation=(a,b)=>a.length===b.length&&(a===''||Array.from({length:a.length},(_,i)=>a.slice(i)+a.slice(0,i)).includes(b))
 for(const a of words){
  for(const b of words){
   out('strings-isomorphic',line(a,b),rank(a)===rank(b)?'YES':'NO')
   out('strings-rotation',line(a,b),rotation(a,b)?'YES':'NO')
   out('strings-anagram',line(a,b),[...a].sort().join('')===[...b].sort().join('')?'YES':'NO')
  }
  const subs=[];for(let i=0;i<a.length;i++)for(let j=i+1;j<=a.length;j++)subs.push(a.slice(i,j))
  for(let k=0;k<=4;k++)out('strings-exact-k-distinct',line(a,k),String(subs.filter(s=>new Set(s).size===k).length))
  const beauty=subs.reduce((total,s)=>{const f=[...new Set(s)].map(c=>s.split(c).length-1);return total+Math.max(...f)-Math.min(...f)},0)
  out('strings-beauty-sum',line(a),String(beauty))
  const pal=subs.filter(s=>s===[...s].reverse().join('')).sort((a,b)=>b.length-a.length)[0]??'NONE'
  out('strings-longest-palindrome',line(a),pal)
 }
})
test('Roman numerals 1–3999 and signed integer parsing are independently verified',()=>{
 const thousands=['','M','MM','MMM'],hundreds=['','C','CC','CCC','CD','D','DC','DCC','DCCC','CM'],tens=['','X','XX','XXX','XL','L','LX','LXX','LXXX','XC'],ones=['','I','II','III','IV','V','VI','VII','VIII','IX']
 for(let n=1;n<=3999;n++)out('strings-roman-to-int',line(thousands[Math.floor(n/1000)]+hundreds[Math.floor(n/100)%10]+tens[Math.floor(n/10)%10]+ones[n%10]),String(n))
 for(const id of ['strings-atoi','recursion-atoi']){
  for(const [s,e] of [['','0'],['  -0042!','-42'],['+','0'],['- 2','0'],['--1','0'],['0','0'],['2147483648','2147483647'],['-2147483649','-2147483648'],['0'.repeat(199)+'1','1'],['-'.padEnd(200,'9'),'-2147483648']])out(id,line(s),e)
 }
})
test('edge coverage, random variation, mutant rejection and transport-safe sizes',()=>{
 for(const id of expandedPrivateIds){
  const p=byId.get(id)
  const cases=generateCases(id,p.samples)
  assert.ok(cases.length>=4&&cases.length<=12,id)
  assert.equal(new Set(cases.map(c=>canonicalInput(c.input,id))).size,cases.length,id)
  for(const c of cases){
   assert.ok(Buffer.byteLength(c.input)<=16384,id);assert.ok(Buffer.byteLength(c.expected)<=32768,id)
   assert.equal(c.expected,expectedFor(id,c.input),id)
  }
 }
 const mutants={
  'stl-iterator-end':i=>String(i.trim().split(/\s+/).map(Number).slice(1,-1)[Number(i.trim().split(/\s+/).at(-1))]),
  'stl-vector-erase':i=>{const v=i.trim().split(/\s+/).map(Number),n=v[0],a=v.slice(1,n+1),l=v[n+1],r=v[n+2];return [...a.slice(0,l),...a.slice(r+1)].join(' ')||'EMPTY'},
  'strings-isomorphic':i=>{const [a,b]=i.split('\n');return new Set(a).size===new Set(b).size?'YES':'NO'},
  'strings-anagram':i=>{const [a,b]=i.split('\n');return [...new Set(a)].sort().join('')===[...new Set(b)].sort().join('')?'YES':'NO'},
  'strings-longest-palindrome':i=>i.trim().split('').reverse().join(''),
  'strings-atoi':i=>String(parseInt(i,10)||0),
  'cpp-basics-02':i=>{const a=i.trim().split(/\s+/);return [a[0],String(Number(a[1])),a[2],Number(a[3]).toFixed(3),Number(a[4]).toFixed(9)].join('\n')}
 }
 for(const [id,mutant] of Object.entries(mutants)){
  const cases=generateCases(id,byId.get(id).samples)
  assert.ok(cases.some(c=>!checkOutput(id,mutant(c.input),c.expected)),id)
 }
 for(const id of ['stl-vector-insert','stl-unorderset','stl-map','strings-largest-odd','strings-isomorphic','strings-anagram','strings-rotation','strings-atoi','strings-exact-k-distinct']){
  const cases=generateCases(id,byId.get(id).samples)
  assert.ok(cases.some(c=>c.input.length>2000),id)
 }
 assert.notDeepEqual(generateCases('strings-longest-palindrome'),generateCases('strings-longest-palindrome'))
})
test('full 106-problem pinned release fits existing heartbeat limit; old 36 release still loads; line-tampering fails closed',async()=>temporary(async root=>{
 const full=join(root,'full'),legacy=join(root,'legacy')
 const report=await buildPrivateRelease(full,problems),loaded=await loadPrivateRelease(full)
 assert.equal(report.problemCount,106)
 assert.equal(loaded.registry.length,106)
 const raw=await readFile(join(full,'registry.json'),'utf8')
 assert.equal(parsePrivateRegistry(raw).length,106)
 assert.ok(Buffer.byteLength(JSON.stringify({runnerId:'r'.repeat(64),suites:loaded.registry}))<24000)
 assert.equal(await registryKey(loaded.registry),await registryKey(loaded.registry.slice().reverse()))
 const old=await buildPrivateRelease(legacy,problems,initialPrivateIds)
 assert.equal(old.problemCount,36);assert.equal((await loadPrivateRelease(legacy)).registry.length,36)
 const r=loaded.registry.find(x=>x.problemId==='strings-anagram')
 const suite=JSON.parse(await readFile(join(full,suiteFile(r)),'utf8'))
 for(const mutate of [s=>s.cases[0].input='missing second line',s=>s.cases[0].expected='WRONG',s=>{s.cases[1]={...s.cases[0]}},s=>s.checker='pattern']){
  const altered=structuredClone(suite);mutate(altered);const text=JSON.stringify(altered)
  assert.throws(()=>validateSuite(text,{...r,digest:hash(text)}))
 }
 assert.equal(validatePrivateRegistry([{...r,problemId:'ll-node'}]),null)
 assert.equal(validatePrivateRegistry([{...r,totalCases:13}]),null)
}))

test('full-size exact-k reference count exceeds signed 32-bit without increasing transport caps',()=>{
 out('strings-exact-k-distinct',line('a'.repeat(100000),1),'5000050000')
})
