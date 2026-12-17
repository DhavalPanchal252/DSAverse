import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const data=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'))
const extra=JSON.parse(readFileSync(new URL('./extra-cases.json',import.meta.url),'utf8'))
const expectedPaths=[
 ...['17_sortLL0s1s2s.cpp','18_intersectionOfTwoLL.cpp','19_addOneToLL.cpp','20_addTwoLL.cpp','21_reverseLLinK_Groups.cpp','22_rotateLL.cpp','23_flattenLL.cpp','24_cloneLLRandomPointer.cpp'].map(x=>'10_Linked_List/1_singlyLinkedList/'+x),
 ...['1_doublyLinkedList.cpp','2_convertArrayToDLL.cpp','3_deletion.cpp','4_insertion.cpp','5_reverseDDL.cpp','6_deleteAllOccuaranceDLL.cpp','7_twoSumDLL.cpp','8_removeDuplicateSortedDLL.cpp'].map(x=>'10_Linked_List/2_doublyLinkedList/'+x)
]
test('Linked Lists Part 2: 16 complete lessons and all 32 linked-list sources mapped once',()=>{
 assert.equal(data.problems.length,16)
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),expectedPaths)
 const all=Object.values(editorials).filter(e=>e.module==='linked-lists'&&e.sourcePath)
 assert.equal(all.length,32);assert.equal(new Set(all.map(e=>e.sourcePath)).size,32)
 assert.equal(all.filter(e=>e.sourcePath.includes('/1_singlyLinkedList/')).length,24)
 assert.equal(all.filter(e=>e.sourcePath.includes('/2_doublyLinkedList/')).length,8)
 for(const p of data.problems){
  const e=editorials[p.id]; assert.deepEqual(e,data.editorials[p.id]);assert.equal(e.module,'linked-lists')
  assert.deepEqual(problems.find(x=>x.id===p.id),p);assert.equal(problemForSource(e.sourcePath)?.id,p.id)
  assert.equal(p.samples.length,3);assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3)
  assert.ok(e.solution.includes('delete'));assert.ok(p.starter.includes('TODO'))
 }
})
const out=a=>a.length?a.join(' '):'NONE'
const both=a=>out(a)+' | '+out([...a].reverse())
const digits=x=>[...String(x)].join(' ')
function oracle(id,input){
 const tokens=input.trim().split(/\s+/),n=Number(tokens[0]),a=tokens.slice(1,n+1).map(Number),t=tokens.slice(n+1),k=Number(t[0])
 switch(id){
  case 'll2-sort-012':return out([...a].sort((x,y)=>x-y))
  case 'll2-intersection':return String(Number(t[Number(t[0])+1]))
  case 'll2-add-one':return digits(BigInt(a.join(''))+1n)
  case 'll2-add-two':return digits(BigInt(a.join(''))+BigInt(t.slice(1,1+Number(t[0])).join('')))
  case 'll2-reverse-k':return out(a.flatMap((_,i)=>i%k===0?(i+k<=n?a.slice(i,i+k).reverse():a.slice(i)):[]))
  case 'll2-rotate':return out(a.map((_,i)=>a[(i+n-k%n)%n]))
  case 'll2-flatten':{
   const all=[];let pos=1
   for(let i=0;i<n;i++){const m=Number(tokens[pos++]);all.push(...tokens.slice(pos,pos+m).map(Number));pos+=m}
   return out(all.sort((x,y)=>x-y))
  }
  case 'll2-clone-random':return out(a.map((x,i)=>x+':'+Number(t[i])))
  case 'll2-dll-node':return n+' NULL NULL'
  case 'll2-array-to-dll':return both(a)
  case 'll2-dll-delete':{
   const [op,v]=t
   const i=op==='FRONT'?0:op==='BACK'?n-1:op==='POS'?Number(v):a.indexOf(Number(v))
   return both(a.filter((_,j)=>j!==i))
  }
  case 'll2-dll-insert':{
   const [op,u,v]=t
   const index=op==='FRONT'?0:op==='BACK'?n:op==='POS'?Number(u):a.indexOf(Number(u))
   if(index<0||index>n)return both(a)
   return both([...a.slice(0,index),Number(v??u),...a.slice(index)])
  }
  case 'll2-dll-reverse':return both([...a].reverse())
  case 'll2-dll-delete-all':return both(a.filter(x=>x!==k))
  case 'll2-dll-two-sum':{
   const outPairs=[]
   for(const x of new Set(a)){const y=k-x;if(x>y)continue;const i=a.indexOf(x),j=a.lastIndexOf(y);if(j>i)outPairs.push(x,y)}
   return out(outPairs)
  }
  case 'll2-dll-dedup':return both([...new Set(a)])
  default:throw Error(id)
 }
}
test('Independent array and BigInt oracles agree with every public and extra fixture',()=>{
 let count=0
 for(const p of data.problems)for(const s of [...p.samples,...extra[p.id]]){
  assert.ok(matchesProblemOutput(oracle(p.id,s.input),s.expected,p.id),p.id+' '+s.input)
  count++
 }
 assert.equal(count,7810)
})
