import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const data=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'))
const extra=JSON.parse(readFileSync(new URL('./extra-cases.json',import.meta.url),'utf8'))
const expectedPaths=['1_node.cpp','2_convertArrayToList.cpp','3_lengthOfList.cpp','4_searchInList.cpp','5_deletion.cpp','6_insertion.cpp','7_middleElement.cpp','8_reverseLL.cpp','9_detectCycle.cpp','10_startingPointInLoopLL.cpp','11_lengthOfLoopLL.cpp','12_palindromLL.cpp','13_evenOddLL.cpp','14_removeNthNodeFromEndLL.cpp','15_deleteMiddleElementLL.cpp','16_sortLL.cpp'].map(x=>'10_Linked_List/1_singlyLinkedList/'+x)
test('Linked Lists Part 1: exact source coverage and complete structured lessons',()=>{
 assert.equal(data.problems.length,16)
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),expectedPaths)
 assert.equal(new Set(expectedPaths).size,16)
 for(const p of data.problems){
  const e=editorials[p.id];assert.deepEqual(e,data.editorials[p.id]);assert.equal(e.module,'linked-lists')
  assert.deepEqual(problems.find(x=>x.id===p.id),p)
  assert.equal(problemForSource(e.sourcePath)?.id,p.id)
  assert.equal(p.samples.length,3);assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3)
  assert.ok(e.solution.includes('delete'));assert.ok(p.starter.includes('TODO'))
 }
})
const yn=b=>b?'YES':'NO',output=a=>a.length?a.join(' '):'NONE'
function oracle(id,input){
 const tokens=input.trim().split(/\s+/)
 if(id==='ll-node')return Number(tokens[0])+' NULL'
 const n=Number(tokens[0]),a=tokens.slice(1,n+1).map(Number),t=tokens.slice(n+1),k=Number(t[0])
 switch(id){
  case 'll-array-to-list': return output(a)
  case 'll-length': return String(a.length)
  case 'll-search': return yn(a.some(x=>x===k))
  case 'll-delete': {
   const [op,v]=t
   const i=op==='FRONT'?0:op==='BACK'?a.length-1:op==='POS'?Number(v):a.findIndex(x=>x===Number(v))
   return output(a.filter((_,j)=>j!==i))
  }
  case 'll-insert': {
   const [op,u,v]=t
   let index=op==='FRONT'?0:op==='BACK'?n:op==='POS'?Number(u):a.findIndex(x=>x===Number(u))
   if(op==='AFTER'&&index>=0)index++
   if(index<0||index>n)return output(a)
   const x=Number(v??u);return output([...a.slice(0,index),x,...a.slice(index)])
  }
  case 'll-middle': return n?String(a[Math.floor(n/2)]):'NONE'
  case 'll-reverse': return output(a.reverse())
  case 'll-cycle': return yn(k>=0)
  case 'll-cycle-entry': return String(k)
  case 'll-cycle-length': return String(k>=0?n-k:0)
  case 'll-palindrome': return yn(a.every((x,i)=>x===a[n-1-i]))
  case 'll-odd-even': return output([...a.filter((_,i)=>i%2===0),...a.filter((_,i)=>i%2===1)])
  case 'll-remove-nth': return output(a.filter((_,i)=>k<1||k>n||i!==n-k))
  case 'll-delete-middle': return output(a.filter((_,i)=>i!==Math.floor(n/2)))
  case 'll-sort': return output(a.sort((x,y)=>x-y))
  default: throw Error(id)
 }
}
test('Independent array-based oracles agree with all public and extra linked-list fixtures',()=>{
 let count=0
 for(const p of data.problems)for(const s of [...p.samples,...extra[p.id]]){
  assert.ok(matchesProblemOutput(oracle(p.id,s.input),s.expected,p.id),p.id+' '+s.input)
  count++
 }
 assert.equal(count,7525)
})
