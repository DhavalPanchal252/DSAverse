import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const data=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'))
const extra=JSON.parse(readFileSync(new URL('./extra-cases.json',import.meta.url),'utf8'))
const paths=['1_decimalToBinary.cpp','2_binaryToDecimal.cpp','3_complements.cpp','4_operators.cpp','5_swapTwoNumbers.cpp','6_checkIthBitSet.cpp','7_checkEvenOdd.cpp','8_checkNumberIsPow2.cpp','9_setKthBit.cpp','10_clearKthBit.cpp','11_toggleKthBit.cpp','12_setRightMostUnset.cpp','13_unsetRIghtMostSet.cpp','14_CountTheNumberofSetBits.cpp','15_MinimumBitFlipstoConvertNumber.cpp'].map(x=>'12_bit_Manipulation/'+x)
test('Bit Manipulation Part 1: exact unique source links and complete lessons',()=>{
 assert.equal(data.problems.length,15)
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),paths)
 assert.equal(new Set(paths).size,paths.length)
 for(const p of data.problems){
  const e=editorials[p.id];assert.deepEqual(e,data.editorials[p.id]);assert.equal(e.module,'bit-manipulation')
  assert.deepEqual(problems.find(x=>x.id===p.id),p);assert.equal(problemForSource(e.sourcePath)?.id,p.id)
  assert.equal(p.samples.length,3);assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3)
  assert.ok(p.starter.includes('TODO'))
 }
})
const modulus=4294967296n,max=modulus-1n
const bitString=n=>n.toString(2).padStart(32,'0')
const fromBits=s=>BigInt('0b'+s)
const yes=b=>b?'YES':'NO'
function oracle(id,input){
 const tokens=input.trim().split(/\s+/),a=BigInt(tokens[0]),b=BigInt(tokens[1]??'0'),k=Number(b)
 const s=bitString(a)
 switch(id){
  case 'bit-decimal-binary':return a.toString(2)
  case 'bit-binary-decimal':return String(fromBits(tokens[0]))
  case 'bit-complements':return [max-a,(modulus-a)%modulus].join(' ')
  case 'bit-operators':{
   const y=bitString(b),shift=BigInt(tokens[2]),bits=[...s]
   const and=fromBits(bits.map((x,i)=>x==='1'&&y[i]==='1'?'1':'0').join(''))
   const or=fromBits(bits.map((x,i)=>x==='1'||y[i]==='1'?'1':'0').join(''))
   const xor=fromBits(bits.map((x,i)=>x!==y[i]?'1':'0').join(''))
   return [and,or,xor,max-a,(a*2n**shift)%modulus,a/(2n**shift)].join(' ')
  }
  case 'bit-xor-swap':return b+' '+a
  case 'bit-check-bit':return yes(s[31-k]==='1')
  case 'bit-even-odd':return a%2n===0n?'EVEN':'ODD'
  case 'bit-power-of-two':return yes(a>0n&&/^10*$/.test(a.toString(2)))
  case 'bit-set-bit':case 'bit-clear-bit':case 'bit-toggle-bit':{
   const pos=31-k
   const digit=id==='bit-set-bit'?'1':id==='bit-clear-bit'?'0':s[pos]==='0'?'1':'0'
   return String(fromBits(s.slice(0,pos)+digit+s.slice(pos+1)))
  }
  case 'bit-set-rightmost-unset':{
   const pos=s.lastIndexOf('0');return String(pos<0?a:fromBits(s.slice(0,pos)+'1'+s.slice(pos+1)))
  }
  case 'bit-clear-rightmost-set':{
   const pos=s.lastIndexOf('1');return String(pos<0?a:fromBits(s.slice(0,pos)+'0'+s.slice(pos+1)))
  }
  case 'bit-popcount':return String([...s].filter(x=>x==='1').length)
  case 'bit-min-bit-flips':return String([...s].filter((x,i)=>x!==bitString(b)[i]).length)
  default:throw Error(id)
 }
}
test('Independent 32-bit string and BigInt oracles agree with all boundary and randomized fixtures',()=>{
 let count=0
 for(const p of data.problems)for(const s of [...p.samples,...extra[p.id]]){
  assert.ok(matchesProblemOutput(oracle(p.id,s.input),s.expected,p.id),p.id+' '+s.input)
  count++
 }
 assert.equal(count,8007)
})
