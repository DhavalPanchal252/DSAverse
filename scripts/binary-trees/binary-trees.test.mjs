import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json')
test('Binary Trees Part 1: all 8 traversal source files uniquely map to complete installed lessons',()=>{
 assert.equal(data.problems.length,8)
 assert.equal(sources.length,8)
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 // The module will grow in later milestones. Assert this exact subgroup only.
 const all=Object.values(editorials).filter(e=>e.module==='binary-trees'&&e.sourcePath?.startsWith('16_Binary_Trees/1_Traversal/'))
 assert.equal(all.length,8);assert.equal(new Set(all.map(e=>e.sourcePath)).size,8)
 for(const p of data.problems){
  const e=editorials[p.id]
  assert.deepEqual(e,data.editorials[p.id])
  assert.deepEqual(problems.find(x=>x.id===p.id),p)
  assert.equal(problemForSource(e.sourcePath)?.id,p.id)
  assert.equal(p.samples.length,3)
  assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3)
  assert.ok(p.starter.includes('TODO'))
 }
})
const fmt=a=>a.length?a.join(' '):'EMPTY'
function parseTree(input){
 const words=input.trim().split(/\s+/),t=Number(words.shift())
 assert.ok(Number.isInteger(t)&&t>=0&&t<=20001)
 assert.equal(words.length,t)
 // Slot queue instead of parent-pair consumption: each token fills one named slot.
 const holder={root:null},slots=[{node:holder,key:'root',depth:0}]
 let next=0,height=0
 for(const tok of words){
  assert.ok(next<slots.length,'excess tokens')
  const {node,key,depth}=slots[next++]
  if(tok==='null'){node[key]=null;continue}
  assert.match(tok,/^-?\d+$/)
  const value=Number(tok)
  assert.ok(Number.isInteger(value)&&value>=-2147483648&&value<=2147483647)
  const child={value,left:null,right:null}
  height=Math.max(height,depth+1)
  node[key]=child
  slots.push({node:child,key:'left',depth:depth+1},{node:child,key:'right',depth:depth+1})
 }
 return {root:holder.root,height}
}
function oracle(id,input){
 const {root,height}=parseTree(input)
 if(id==='bt-create-tree')return [root,root?.left,root?.right,root?.right?.left].map(p=>p?.value??'null').join(' ')
 if(id==='bt-recursive-orders')assert.ok(height<=512)
 // Independently traverse via a work list with named visit events. Unlike the
 // solutions' continuation frames, all three visits and both child calls are
 // created together. Depth buckets are filled in preorder, not by a BFS queue.
 const work=root?[{kind:'expand',p:root,depth:0}]:[]
 const pre=[],ino=[],post=[],levels=[]
 while(work.length){
  const {kind,p,depth}=work.pop()
  if(kind==='pre'){pre.push(p.value);(levels[depth]??=[]).push(p.value)}
  else if(kind==='in')ino.push(p.value)
  else if(kind==='post')post.push(p.value)
  else{
   work.push({kind:'post',p,depth})
   if(p.right)work.push({kind:'expand',p:p.right,depth:depth+1})
   work.push({kind:'in',p,depth})
   if(p.left)work.push({kind:'expand',p:p.left,depth:depth+1})
   work.push({kind:'pre',p,depth})
  }
 }
 assert.equal(pre.length,ino.length);assert.equal(ino.length,post.length)
 if(id==='bt-recursive-orders'||id==='bt-all-orders-one-stack')return 'PRE '+fmt(pre)+' | IN '+fmt(ino)+' | POST '+fmt(post)
 if(id==='bt-level-order')return levels.length?levels.map(fmt).join(' | '):'EMPTY'
 if(id==='bt-iterative-preorder')return fmt(pre)
 if(id==='bt-iterative-inorder')return fmt(ino)
 if(id==='bt-iterative-postorder-two-stacks'||id==='bt-iterative-postorder-one-stack')return fmt(post)
 throw Error(id)
}
test('Independent compact-slot parser, traversal event oracle and depth buckets agree with all 2,626 cases',()=>{
 let count=0
 for(const p of data.problems){
  const all=[...p.samples,...extra[p.id]],seen=new Set()
  for(const s of all){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(String(oracle(p.id,s.input)),s.expected,p.id),p.id+' fixture '+count)
   count++
  }
 }
 assert.equal(count,2626)
})
