import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const data=read('./content.json'),extra=read('./extra-cases.json'),sources=read('./source-map.json')
test('Binary Search Trees: all 14 original source paths are uniquely mapped to complete installed lessons',()=>{
 assert.equal(data.problems.length,14);assert.equal(sources.length,14)
 assert.ok(sources.every(s=>/^[a-f0-9]{40}$/.test(s.sha)))
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),sources.map(s=>s.path))
 const all=Object.values(editorials).filter(e=>e.module==='bst')
 assert.equal(all.length,14);assert.equal(new Set(all.map(e=>e.sourcePath)).size,14)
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
const node=v=>({v,left:null,right:null})
function integer(s){assert.match(s,/^-?\d+$/);const x=Number(s);assert.ok(Number.isInteger(x)&&x>=-2147483648&&x<=2147483647);return x}
function parse(tokens){
 const n=Number(tokens[0]);assert.ok(Number.isInteger(n)&&n>=0&&n<=20001&&tokens.length>=n+1)
 const holder={root:null},slots=[[holder,'root']]
 for(let i=0;i<n;i++){
  assert.ok(i<slots.length,'invalid compact encoding')
  const [p,side]=slots[i],v=tokens[i+1]
  if(v==='null')continue
  const q=node(integer(v));p[side]=q;slots.push([q,'left'],[q,'right'])
 }
 return [holder.root,tokens.slice(n+1)]
}
function compact(root){
 if(!root)return 'EMPTY'
 const q=[root],out=[]
 for(let i=0;i<q.length;i++){
  const p=q[i]
  if(!p){out.push('null');continue}
  out.push(p.v);q.push(p.left,p.right)
 }
 while(out.at(-1)==='null')out.pop()
 return out.join(' ')
}
function inorder(root){
 const work=[[root,false]],out=[]
 while(work.length){
  const [p,visited]=work.pop()
  if(!p)continue
  if(visited)out.push(p)
  else work.push([p.right,false],[p,true],[p.left,false])
 }
 return out
}
function strictByBounds(root){
 const work=[[root,-Infinity,Infinity]]
 while(work.length){
  const [p,l,r]=work.pop();if(!p)continue
  if(!(l<p.v&&p.v<r))return false
  work.push([p.left,l,p.v],[p.right,p.v,r])
 }
 return true
}
function fromPre(seq){
 // Independent reconstruction using open bounds and a consumption pointer.
 const root={root:null},work=[[root,'root',-Infinity,Infinity]];let i=0
 while(work.length){
  const [p,side,lo,hi]=work.pop()
  if(i===seq.length||seq[i]<=lo||seq[i]>=hi)continue
  const q=node(seq[i++]);p[side]=q
  work.push([q,'right',q.v,hi],[q,'left',lo,q.v])
 }
 assert.equal(i,seq.length,'invalid preorder input')
 return root.root
}
function oracle(id,input){
 const tokens=input.trim().split(/\s+/)
 if(id==='bst-from-preorder'){
  const n=Number(tokens[0]),seq=tokens.slice(1).map(integer)
  assert.ok(n>=0&&n<=20001&&n===seq.length);assert.equal(new Set(seq).size,n)
  const root=fromPre(seq);assert.ok(strictByBounds(root))
  return compact(root)
 }
 let [root,args]=parse(tokens)
 const nodes=inorder(root),a=nodes.map(p=>p.v),n=a.length
 if(id==='bst-validate')return strictByBounds(root)?'YES':'NO'
 if(id==='bst-recover'){
  const v=[...a].sort((x,y)=>x-y)
  assert.equal(new Set(v).size,v.length)
  const wrong=v.filter((x,i)=>x!==a[i]).length;assert.ok(wrong===0||wrong===2)
  nodes.forEach((p,i)=>p.v=v[i]);assert.ok(strictByBounds(root))
  return compact(root)
 }
 assert.ok(strictByBounds(root),'input must be a strict BST')
 if(id==='bst-min-max'){assert.equal(args.length,0);return n?a[0]+' '+a[n-1]:'NONE NONE'}
 if(id==='bst-two-sum'){
  assert.equal(args.length,1);const target=BigInt(args[0]),seen=new Set()
  for(const x of a){const v=BigInt(x);if(seen.has(target-v))return 'YES';seen.add(v)}
  return 'NO'
 }
 if(id==='bst-lca'){
  assert.equal(args.length,2);const [a,b]=args.map(integer)
  const path=key=>{
   const result=[];let p=root
   while(p){result.push(p);if(p.v===key)return result;p=key<p.v?p.left:p.right}
   return []
  }
  const first=path(a),second=path(b)
  if(!first.length||!second.length)return 'NONE'
  let i=0
  while(i<first.length&&i<second.length&&first[i]===second[i])i++
  return String(first[i-1].v)
 }
 assert.equal(args.length,1);const k=integer(args[0])
 if(id==='bst-search')return a.includes(k)?'YES':'NO'
 if(id==='bst-floor')return String(a.filter(x=>x<=k).at(-1)??'NONE')
 if(id==='bst-ceil')return String(a.find(x=>x>=k)??'NONE')
 if(id==='bst-kth-smallest')return String(k>0?a[k-1]??'NONE':'NONE')
 if(id==='bst-kth-largest')return String(k>0?a[n-k]??'NONE':'NONE')
 if(id==='bst-predecessor-successor')return (a.filter(x=>x<k).at(-1)??'NONE')+' '+(a.find(x=>x>k)??'NONE')
 if(id==='bst-insert'){
  if(!root)return String(k)
  let p=root
  while(p.v!==k){
   const side=k<p.v?'left':'right'
   if(!p[side]){p[side]=node(k);break}
   p=p[side]
  }
  const want=[...new Set([...a,k])].sort((x,y)=>x-y)
  assert.deepEqual(inorder(root).map(q=>q.v),want)
  return compact(root)
 }
 if(id==='bst-delete'){
  // Indexed parent slots built by DFS; successor identified using the inorder sequence.
  const holder={root},work=[[holder,'root']],slots=new Map()
  while(work.length){
   const [p,side]=work.pop(),q=p[side]
   if(q){slots.set(q,[p,side]);work.push([q,'left'],[q,'right'])}
  }
  const idx=a.indexOf(k)
  if(idx>=0){
   let p=nodes[idx]
   if(p.left&&p.right){const succ=nodes[idx+1];p.v=succ.v;p=succ}
   const [parent,side]=slots.get(p);parent[side]=p.left??p.right
  }
  root=holder.root
  assert.deepEqual(inorder(root).map(q=>q.v),a.filter(x=>x!==k))
  assert.ok(strictByBounds(root))
  return compact(root)
 }
 throw Error(id)
}
test('Independent BST range, sorted-array, structural mutation and bound-based reconstruction oracles agree with every fixture',()=>{
 let count=0
 for(const p of data.problems){
  const seen=new Set()
  for(const s of [...p.samples,...extra[p.id]]){
   assert.ok(!seen.has(s.input),p.id+' duplicate fixture');seen.add(s.input)
   assert.ok(matchesProblemOutput(oracle(p.id,s.input),s.expected,p.id),p.id+' fixture '+count)
   count++
  }
 }
 assert.equal(count,6103)
})
