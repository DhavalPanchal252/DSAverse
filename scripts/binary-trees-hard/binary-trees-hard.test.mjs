import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json')
test('Binary Trees Part 3: exact 15 source mappings and complete 35-file module',()=>{
 assert.equal(data.problems.length,15);assert.equal(sources.length,15)
 assert.ok(sources.every(s=>/^[a-f0-9]{40}$/.test(s.sha)))
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 const all=Object.values(editorials).filter(e=>e.module==='binary-trees')
 assert.equal(all.length,35);assert.equal(new Set(all.map(e=>e.sourcePath)).size,35)
 assert.equal(all.filter(e=>e.sourcePath.startsWith('16_Binary_Trees/3_HardProblems/')).length,15)
 for(const p of data.problems){
  const e=editorials[p.id]
  assert.deepEqual(e,data.editorials[p.id]);assert.deepEqual(problems.find(x=>x.id===p.id),p)
  assert.equal(problemForSource(e.sourcePath)?.id,p.id)
  assert.equal(p.samples.length,3)
  assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.length>=2&&e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3)
  assert.ok(p.starter.includes('TODO'))
 }
})
const fmt=a=>a.length?a.join(' '):'EMPTY'
const node=(v,parent=null)=>({v,left:null,right:null,parent})
function int(s){assert.match(s,/^-?\d+$/);const n=Number(s);assert.ok(Number.isInteger(n)&&n>=-2147483648&&n<=2147483647);return n}
function tree(tokens){
 const t=Number(tokens.shift());assert.ok(Number.isInteger(t)&&t>=0&&t<=20001)
 assert.ok(tokens.length>=t)
 const holder={root:null},slots=[[holder,'root',null]]
 for(let i=0;i<t;i++){
  const s=tokens.shift();assert.ok(i<slots.length)
  const [p,key,parent]=slots[i]
  if(s==='null')continue
  const q=node(int(s),parent);p[key]=q
  slots.push([q,'left',q],[q,'right',q])
 }
 return holder.root
}
function bfs(root){
 const q=root?[root]:[]
 for(let i=0;i<q.length;i++){const p=q[i];if(p.left)q.push(p.left);if(p.right)q.push(p.right)}
 return q
}
function compact(root,full=false){
 if(!root)return full?'#':'EMPTY'
 const q=[root],out=[]
 for(let i=0;i<q.length;i++){
  const p=q[i]
  if(!p){out.push(full?'#':'null');continue}
  out.push(p.v);q.push(p.left,p.right)
 }
 if(!full)while(out.at(-1)==='null')out.pop()
 return out.join(' ')
}
// Stack reconstruction based on matching traversal fronts rather than interval arithmetic.
function rebuild(inorder,sequence,post){
 if(!sequence.length)return null
 const seq=post?[...sequence].reverse():sequence
 const ino=post?[...inorder].reverse():inorder
 const first=post?'right':'left',second=post?'left':'right'
 const root=node(seq[0]),st=[root];let j=0
 for(const v of seq.slice(1)){
  let p=st.at(-1),side=first
  if(p.v===ino[j]){
   while(st.length&&st.at(-1).v===ino[j]){p=st.pop();j++}
   side=second
  }
  const q=node(v,p);p[side]=q;st.push(q)
 }
 return root
}
function dfs(root){
 const pre=[],ino=[],post=[],code=[],leaves=[],events=[[root,0]]
 while(events.length){
  const [p,state]=events.pop()
  if(!p){if(state===0)code.push('#');continue}
  if(state===0){
   pre.push(p.v);code.push(p.v);if(!p.left&&!p.right)leaves.push(p)
   events.push([p,2],[p.right,0],[p,1],[p.left,0])
  }else if(state===1)ino.push(p.v)
  else post.push(p.v)
 }
 return {pre,ino,post,code,leaves}
}
function ancestors(p){const a=[];while(p){a.push(p);p=p.parent}return a}
function oracle(id,input){
 const tokens=input.trim().split(/\s+/)
 if(id==='bt-build-pre-in'||id==='bt-build-in-post'){
  const n=Number(tokens.shift());assert.ok(Number.isInteger(n)&&n>=0&&n<=10000);assert.equal(tokens.length,2*n)
  const a=tokens.slice(0,n).map(int),b=tokens.slice(n).map(int),post=id==='bt-build-in-post'
  assert.equal(new Set(a).size,n);assert.equal(new Set(b).size,n)
  const root=rebuild(post?a:b,post?b:a,post),tr=dfs(root)
  assert.deepEqual(tr.ino,post?a:b);assert.deepEqual(post?tr.post:tr.pre,post?b:a)
  return compact(root)
 }
 const root=tree(tokens),nodes=bfs(root),tr=dfs(root)
 if(id==='bt-root-leaf-paths'){
  assert.ok(Number(input.trim().split(/\s+/)[0])<=601)
  return tr.leaves.length?tr.leaves.map(p=>fmt(ancestors(p).reverse().map(x=>x.v))).join(' | '):'EMPTY'
 }
 if(id==='bt-lca'){
  assert.equal(tokens.length,2);const [a,b]=tokens.map(int)
  if(!nodes[a]||!nodes[b])return 'NONE'
  const marked=new Set(ancestors(nodes[a]))
  return String(ancestors(nodes[b]).find(p=>marked.has(p)).v)
 }
 if(id==='bt-max-width'){
  const ranges=new Map(),work=root?[[root,0,0n]]:[]
  while(work.length){
   const [p,d,c]=work.pop();assert.ok(d<60)
   const a=ranges.get(d)
   if(a){if(c<a[0])a[0]=c;if(c>a[1])a[1]=c}else ranges.set(d,[c,c])
   if(p.left)work.push([p.left,d+1,2n*c])
   if(p.right)work.push([p.right,d+1,2n*c+1n])
  }
  let best=0n
  for(const [l,r] of ranges.values())if(r-l+1n>best)best=r-l+1n
  return String(best)
 }
 if(id==='bt-children-sum')return nodes.every(p=>!p.left&&!p.right||p.v===(p.left?.v??0)+(p.right?.v??0))?'YES':'NO'
 if(id==='bt-convert-children-sum'){
  const original=nodes.map(p=>p.v);assert.ok(original.every(x=>x>=0))
  for(const p of nodes){
   if(!p.left&&!p.right)continue
   if((p.left?.v??0)+(p.right?.v??0)<p.v){
    if(p.left)p.left.v=p.v
    if(p.right)p.right.v=p.v
   }
   // When child sum >= parent, parent can be updated only at the end:
   // its value cannot affect the child entry rule in this case.
  }
  for(const p of [...nodes].reverse())if(p.left||p.right)p.v=(p.left?.v??0)+(p.right?.v??0)
  assert.ok(nodes.every((p,i)=>p.v>=original[i]&&(!p.left&&!p.right||p.v===(p.left?.v??0)+(p.right?.v??0))))
  return fmt(dfs(root).ino)
 }
 if(id==='bt-distance-k'||id==='bt-spread-time'){
  const distance=id==='bt-distance-k';assert.equal(tokens.length,distance?2:1)
  const [a,k]=tokens.map(int)
  if(distance)assert.ok(k>=0&&k<=20001)
  if(!nodes[a])return distance?'EMPTY':'-1'
  const todo=[[nodes[a],null,0]],out=[];let max=0
  // DFS in neighbor priority order yields the same fixed-depth ordering as BFS in a tree.
  while(todo.length){
   const [p,prev,d]=todo.pop();max=Math.max(max,d)
   if(distance&&d===k){out.push(p.v);continue}
   for(const q of [p.parent,p.right,p.left])if(q&&q!==prev)todo.push([q,p,d+1])
  }
  return distance?fmt(out):String(max)
 }
 if(id==='bt-complete-count'){
  const full=compact(root,true).split(' '),first=full.indexOf('#')
  assert.ok(first<0||full.slice(first).every(v=>v==='#'))
  return String(nodes.length)
 }
 if(id==='bt-dfs-codec')return tr.code.join(' ')+' | '+compact(root)
 if(id==='bt-bfs-codec')return compact(root,true)+' | '+compact(root)
 if(id==='bt-morris-inorder')return fmt(tr.ino)+' | '+compact(root)
 if(id==='bt-morris-preorder')return fmt(tr.pre)+' | '+compact(root)
 if(id==='bt-flatten')return fmt(tr.pre)
 throw Error(id)
}
test('Independent structural, traversal, interval-free reconstruction and BigInt width oracle agrees with all 4,889 fixtures',()=>{
 let count=0
 for(const p of data.problems){
  const seen=new Set()
  for(const s of [...p.samples,...extra[p.id]]){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(oracle(p.id,s.input),s.expected,p.id),p.id+' fixture '+count)
   count++
  }
 }
 assert.equal(count,4889)
})
