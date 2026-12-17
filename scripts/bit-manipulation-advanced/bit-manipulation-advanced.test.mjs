import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const data=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'))
const extra=JSON.parse(readFileSync(new URL('./extra-cases.json',import.meta.url),'utf8'))
const paths=['16_singleNumber1.cpp','17_singleNumber2.cpp','18_singleNumber3.cpp','19_subsets.cpp','20_power.cpp','21_xorOfOneToN.cpp','22_xorOfRange.cpp','23_divideTwoInt.cpp','24_minOperationToMakeAlternativeBinary.cpp','25_FindUniqueBinaryString.cpp'].map(x=>'12_bit_Manipulation/'+x)
test('Bit Manipulation Part 2: all 25 source files uniquely mapped and new lessons complete',()=>{
 assert.equal(data.problems.length,10)
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),paths)
 const all=Object.values(editorials).filter(e=>e.module==='bit-manipulation'&&e.sourcePath)
 assert.equal(all.length,25);assert.equal(new Set(all.map(e=>e.sourcePath)).size,25)
 for(const p of data.problems){
  const e=editorials[p.id];assert.deepEqual(e,data.editorials[p.id]);assert.equal(e.module,'bit-manipulation')
  assert.deepEqual(problems.find(x=>x.id===p.id),p);assert.equal(problemForSource(e.sourcePath)?.id,p.id)
  assert.equal(p.samples.length,3);assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3)
  assert.ok(p.starter.includes('TODO'))
 }
})
// Independent bit-count parity for inclusive 0..n, not modulo-4 shortcuts.
function prefixByCounts(n){
 if(n<0n)return 0n
 let result=0n
 for(let j=0n;j<32n;j++){
  const block=2n**j,cycle=2n*block,rem=(n+1n)%cycle
  const count=((n+1n)/cycle)*block+(rem>block?rem-block:0n)
  if(count%2n) result+=block
 }
 return result
}
function oracle(id,input){
 const words=input.trim().split(/\s+/),n=Number(words[0]),a=words.slice(1,n+1).map(Number)
 switch(id){
  case 'bit2-single-number-i':case 'bit2-single-number-ii':case 'bit2-single-number-iii':{
   const counts=new Map()
   for(const x of a)counts.set(x,(counts.get(x)??0)+1)
   return [...counts].filter(([,c])=>c===1).map(([x])=>x).sort((x,y)=>x-y).join(' ')
  }
  case 'bit2-subsets':{
   let rows=[[]]
   for(const x of a)rows=rows.concat(rows.map(row=>[...row,x]))
   return rows.map(row=>row.length?row.join(' '):'EMPTY').join(' | ')
  }
  case 'bit2-binary-power':{
   const x=Number(words[0]),e=Number(words[1]),v=Math.pow(x,e)
   assert.ok(Number.isFinite(v))
   return Math.abs(v)<0.0000005?'0.000000':v.toFixed(6)
  }
  case 'bit2-xor-one-to-n':return String(prefixByCounts(BigInt(words[0])))
  case 'bit2-xor-range':return String(prefixByCounts(BigInt(words[1]))^prefixByCounts(BigInt(words[0])-1n))
  case 'bit2-divide-integers':{
   const q=BigInt(words[0])/BigInt(words[1])
   return String(q>2147483647n?2147483647n:q< -2147483648n?-2147483648n:q)
  }
  case 'bit2-alternating-binary':{
   const s=input.trim()
   const mismatch0=[...s].filter((c,i)=>c!==String(i%2)).length
   const mismatch1=[...s].filter((c,i)=>c!==String(1-i%2)).length
   return String(Math.min(mismatch0,mismatch1))
  }
  case 'bit2-unique-binary':{
   const rows=words.slice(1),answer=rows.map((r,i)=>r[i]==='0'?'1':'0').join('')
   assert.equal(rows.length,n);assert.equal(answer.length,n);assert.ok(!rows.includes(answer))
   return answer
  }
  default:throw Error(id)
 }
}
test('Independent frequency, recursive subset, numerical and bit-count oracles agree with all examples and fixtures',()=>{
 let count=0
 for(const p of data.problems)for(const s of [...p.samples,...extra[p.id]]){
  assert.ok(matchesProblemOutput(oracle(p.id,s.input),s.expected,p.id),p.id+' '+s.input)
  count++
 }
 assert.equal(count,3902)
})
