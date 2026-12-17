import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json')
test('Binary Trees Part 2: all 12 medium source files uniquely map to complete installed lessons',()=>{
 assert.equal(data.problems.length,12)
 assert.equal(sources.length,12)
 assert.ok(sources.every(s=>/^[a-f0-9]{40}$/.test(s.sha)))
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 const all=Object.values(editorials).filter(e=>e.module==='binary-trees'&&e.sourcePath?.startsWith('16_Binary_Trees/2_MediumProblems/'))
 assert.equal(all.length,12);assert.equal(new Set(all.map(e=>e.sourcePath)).size,12)
 for(const p of data.problems){
  const e=editorials[p.id]
  assert.deepEqual(e,data.editorials[p.id])
  assert.deepEqual(problems.find(x=>x.id===p.id),p)
  assert.equal(problemForSource(e.sourcePath)?.id,p.id)
  assert.equal(p.samples.length,3)
  assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.length>=2&&e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3)
  assert.ok(p.starter.includes('TODO'))
 }
})
const fmt=a=>a.length?a.join(' '):'EMPTY'
const group=a=>a.length?a.map(fmt).join(' | '):'EMPTY'
function parse(input){
 const tokens=input.trim().split(/\s+/);let i=0
 function tree(){
  const count=Number(tokens[i++]);assert.ok(Number.isInteger(count)&&count>=0&&count<=20001)
  assert.ok(i+count<=tokens.length)
  const holder={root:null},slots=[[holder,'root']]
  for(let k=0;k<count;k++){
   const tok=tokens[i++];assert.ok(k<slots.length,'invalid extra token')
   const [p,key]=slots[k]
   if(tok==='null'){p[key]=null;continue}
   assert.match(tok,/^-?\d+$/)
   const value=Number(tok);assert.ok(Number.isInteger(value)&&value>=-2147483648&&value<=2147483647)
   const child={value,left:null,right:null};p[key]=child
   slots.push([child,'left'],[child,'right'])
  }
  return holder.root
 }
 const one=tree(),two=i<tokens.length?tree():undefined
 assert.equal(i,tokens.length)
 return [one,two]
}
// Preorder with explicit nulls is a canonical structural representation.
function signature(root,mirror=false){
 const result=[],work=[root]
 while(work.length){
  const p=work.pop()
  if(!p){result.push('null');continue}
  result.push(p.value)
  if(mirror)work.push(p.left,p.right);else work.push(p.right,p.left)
 }
 return result.join(' ')
}
function oracle(id,input){
 const [root,second]=parse(input)
 if(id==='bt-identical'){assert.notEqual(second,undefined);return signature(root)===signature(second)?'YES':'NO'}
 assert.equal(second,undefined)
 if(id==='bt-symmetric')return signature(root)===signature(root,true)?'YES':'NO'
 if(!root)return {'bt-maximum-depth':'0','bt-balanced':'YES','bt-diameter':'0','bt-max-path-sum':'NONE'}[id]??'EMPTY'
 // DFS computes positions independently of the reference BFS ordering. Within a given
 // depth, left-first preorder has the same relative left-to-right order as BFS.
 const levels=[],columns=new Map(),leaves=[],nodes=[],todo=[[root,0,0]]
 while(todo.length){
  const [p,d,c]=todo.pop()
  nodes.push(p);
  (levels[d]??=[]).push(p.value)
  const points=columns.get(c)??[];points.push({d,v:p.value,order:nodes.length});columns.set(c,points)
  if(!p.left&&!p.right)leaves.push(p.value)
  if(p.right)todo.push([p.right,d+1,c+1])
  if(p.left)todo.push([p.left,d+1,c-1])
 }
 if(id==='bt-maximum-depth')return String(levels.length)
 if(id==='bt-zigzag')return group(levels.map((a,i)=>i%2?[...a].reverse():a))
 if(id==='bt-right-view')return fmt(levels.map(a=>a.at(-1)))
 if(id==='bt-boundary'){
  if(nodes.length===1)return String(root.value)
  function side(p,keys){
   const out=[]
   while(p&&(p.left||p.right)){out.push(p.value);p=p[keys[0]]??p[keys[1]]}
   return out
  }
  return fmt([root.value,...side(root.left,['left','right']),...leaves,...side(root.right,['right','left']).reverse()])
 }
 if(['bt-vertical-order','bt-top-view','bt-bottom-view'].includes(id)){
  const entries=[...columns].sort(([a],[b])=>a-b).map(([,a])=>a)
  if(id==='bt-vertical-order')return group(entries.map(a=>a.sort((a,b)=>a.d-b.d||a.v-b.v).map(x=>x.v)))
  for(const a of entries)a.sort((a,b)=>a.d-b.d||a.order-b.order)
  return fmt(entries.map(a=>id==='bt-top-view'?a[0].v:a.at(-1).v))
 }
 // Explicit postorder frame events keep child results available (no recursion).
 const done=new Map([[null,{height:0,down:0}]]),stack=[[root,false]]
 let balance=true,diameter=0,best=-Infinity
 while(stack.length){
  const [p,ready]=stack.pop()
  if(!p)continue
  if(!ready){stack.push([p,true],[p.right,false],[p.left,false]);continue}
  const l=done.get(p.left),r=done.get(p.right)
  balance&&=Math.abs(l.height-r.height)<=1
  diameter=Math.max(diameter,l.height+r.height)
  best=Math.max(best,p.value+Math.max(0,l.down)+Math.max(0,r.down))
  done.set(p,{height:1+Math.max(l.height,r.height),down:p.value+Math.max(0,l.down,r.down)})
 }
 if(id==='bt-balanced')return balance?'YES':'NO'
 if(id==='bt-diameter')return String(diameter)
 if(id==='bt-max-path-sum')return String(best)
 throw Error(id)
}
test('Independent slot parser, structural signatures, DFS coordinates and postorder events agree with all 4,551 fixtures',()=>{
 let count=0
 for(const p of data.problems){
  const seen=new Set()
  for(const s of [...p.samples,...extra[p.id]]){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(oracle(p.id,s.input),s.expected,p.id),p.id+' fixture '+count)
   count++
  }
 }
 assert.equal(count,4551)
})
