import { advancedSpecs, buildAdvancedTrace } from './advanced.ts'
import type { AdvancedDetail } from './advanced.ts'
export type StateValue = number|string|boolean|null
export type TraceVariables = Record<string,StateValue>
/** Each frame owns its values. Locals are captured at the described trace event. */
export type Frame = { cells: (number|string)[]; active: number[]; done: number[]; message: string; line: number; operations: number; writes: number; aux: string; variables: TraceVariables; detail?: AdvancedDetail; result?: string }
export type Spec = { id:string; name:string; topic:string; complexity:string; input:string; hint:string; code:string[]; description:string }
export const specs: Spec[] = [
 {id:'bubble',name:'Bubble sort',topic:'sorting',complexity:'O(n²) worst · O(1) space',input:'42,18,76,31,58,24,65',hint:'2–12 integers, separated by commas (-99 to 99)',description:'Compare adjacent elements and move the largest remaining item to the end.',code:['for end = n-1 down to 1','  changed = false','  for j = 0 to end-1','    compare A[j], A[j+1]','    if A[j] > A[j+1]: swap; changed = true','  if not changed: break','return A']},
 {id:'selection',name:'Selection sort',topic:'sorting',complexity:'O(n²) · O(1) space',input:'42,18,76,31,58,24,65',hint:'2–12 integers, separated by commas (-99 to 99)',description:'Find the smallest remaining element and put it in its final position.',code:['for i = 0 to n-2','  min = i','  for j = i+1 to n-1','    if A[j] < A[min]: min = j','  if min != i: swap A[i], A[min]','return A']},
 {id:'insertion',name:'Insertion sort',topic:'sorting',complexity:'O(n²) worst · O(1) space',input:'42,18,76,31,58,24,65',hint:'2–12 integers, separated by commas (-99 to 99)',description:'Insert each new element into a sorted prefix by shifting larger values.',code:['for i = 1 to n-1','  key = A[i]; j = i-1','  while j >= 0','    if A[j] <= key: break','    A[j+1] = A[j]; j--','  A[j+1] = key','return A']},
 {id:'binary',name:'Binary search',topic:'binary-search',complexity:'O(log n) · O(1) space',input:'2,5,9,14,23,31,48;23',hint:'Sorted array of 2–12 integers; target (e.g. 2,5,9;5)',description:'Discard half of the remaining search interval at each comparison.',code:['low = 0; high = n-1','while low <= high','  mid = low + floor((high-low)/2)','  compare A[mid] with target','  if equal: return mid','  if A[mid] < target: low = mid+1','  else: high = mid-1','return -1']},
 {id:'stack',name:'Stack operations',topic:'stack-queue',complexity:'O(1) per operation (abstract stack)',input:'+4,+7,+9,-,+2,-,-',hint:'1–16 commands: +number pushes, - pops',description:'Last in, first out. The rightmost element is the top.',code:['start empty','for each command','  if push: append value','  else if empty: report underflow','  else: remove last element','return stack']},
 {id:'queue',name:'Queue operations',topic:'stack-queue',complexity:'O(1) with deque / linked queue',input:'+4,+7,+9,-,+2,-,-',hint:'1–16 commands: +number enqueues, - dequeues',description:'First in, first out. The leftmost element is the front.',code:['start empty','for each command','  if enqueue: append value','  else if empty: report underflow','  else: remove first element','return queue']},
 {id:'list',name:'Linked list operations',topic:'linked-lists',complexity:'O(n) search · O(1) head insertion',input:'+4,+7,+9,-7,+2,-8',hint:'1–16 commands: +number prepends, -number deletes first matching value (0–99)',description:'Follow next links to find a value, then reconnect the list after deletion.',code:['head = null','for each command','  if insert: new.next = head; head = new','  else: walk nodes from head','    compare node.value with target','    if found: reconnect previous link','return list']},
 {id:'factorial',name:'Recursion call stack',topic:'recursion',complexity:'O(n) time · O(n) stack',input:'5',hint:'An integer between 0 and 10',description:'Watch factorial calls descend to the base case, then return values up the stack.',code:['factorial(n):','  push call frame','  if n <= 1: return 1','  result = n * factorial(n-1)','  return result']},
 {id:'preorder',name:'Tree preorder',topic:'binary-trees',complexity:'O(n) time · O(h) stack',input:'8,4,12,2,6,10,14',hint:'1–15 integers, complete tree in level order',description:'Visit root, then left subtree, then right subtree.',code:['preorder(node):','  if node is null: return','  visit node','  preorder(node.left)','  preorder(node.right)']},
 {id:'inorder',name:'Tree inorder',topic:'binary-trees',complexity:'O(n) time · O(h) stack',input:'8,4,12,2,6,10,14',hint:'1–15 integers, complete tree in level order',description:'Visit left subtree, root, then right subtree. Output is sorted only for a BST.',code:['inorder(node):','  if node is null: return','  inorder(node.left)','  visit node','  inorder(node.right)']},
 {id:'bfs',name:'Graph BFS',topic:'graphs',complexity:'O(V+E) · O(V) auxiliary',input:'6;0-1,0-2,1-3,1-4,2-5,4-5;0',hint:'Vertex count (1–8); undirected edges u-v (comma separated); start vertex',description:'Explore neighbors layer by layer using a queue. Only reachable vertices are visited.',code:['mark start; enqueue start','while queue not empty','  dequeue u; visit u','  for each neighbor v of u','    if unseen: mark v; enqueue v','return visit order']},
 {id:'dfs',name:'Graph DFS',topic:'graphs',complexity:'O(V+E) · O(V) auxiliary',input:'6;0-1,0-2,1-3,1-4,2-5,4-5;0',hint:'Vertex count (1–8); undirected edges u-v (comma separated); start vertex',description:'Explore each branch recursively before backtracking. Only reachable vertices are visited.',code:['dfs(u):','  mark and visit u','  for each neighbor v of u','    if unseen: dfs(v)','  return']},
 {id:'dijkstra',name:'Dijkstra shortest paths',topic:'graphs',complexity:'O(V²+E) · O(V) auxiliary',input:'6;0-1:4,0-2:2,1-3:5,2-1:1,2-4:8,3-5:2,4-5:3;0',hint:'Vertex count (1–8); undirected edges u-v:weight (0–99); start vertex',description:'Finalize the closest unprocessed vertex, then relax its outgoing edges. Uses a linear minimum scan.',code:['dist[start] = 0; others = infinity','while reachable unprocessed vertices exist','  choose u with minimum distance','  finalize u','  for each edge u-v with weight w','    if dist[u]+w < dist[v]: update dist[v]','return distances']},
 {id:'fib',name:'Fibonacci tabulation',topic:'dp',complexity:'O(n) time · O(n) table',input:'10',hint:'An integer between 0 and 20',description:'Build a dynamic programming table from previously computed states.',code:['dp[0] = 0','if n >= 1: dp[1] = 1','for i = 2 to n','  dp[i] = dp[i-1] + dp[i-2]','return dp[n]']},
 ...advancedSpecs,
]
export type Graph = { n:number; edges: {u:number;v:number;w:number}[]; start:number }
export type Trace = {frames:Frame[]; graph?:Graph; kind:'array'|'tree'|'graph'|'linear'|'dp'|'call'|'window'|'backtrack'|'board'|'heap'|'matrix'}
const fail=(s:string):never=>{throw Error(s)}
function integer(s:string,min:number,max:number):number { const t=s.trim(); if(!/^-?\d+$/.test(t))return fail('Use whole numbers.');const n=Number(t);if(!Number.isSafeInteger(n)||n<min||n>max)return fail(`Enter values between ${min} and ${max}.`);return n }
export function arrayInput(s:string,min=2,max=12):number[]{const p=s.split(',');if(p.length<min||p.length>max)return fail(`Enter ${min}–${max} comma-separated integers.`);return p.map(x=>integer(x,-99,99))}
export function graphInput(s:string,weighted=false):Graph{const p=s.split(';');if(p.length!==3)return fail('Use vertex count; edges; start.');const n=integer(p[0],1,8),start=integer(p[2],0,n-1),edges:Graph['edges']=[],seen=new Set<string>();for(const item of p[1].trim()?p[1].split(','):[]){const m=item.trim().match(weighted?/^(\d+)-(\d+):(\d+)$/:/^(\d+)-(\d+)$/);if(!m)return fail(weighted?'Use edges like 0-1:4.':'Use edges like 0-1.');const u=integer(m[1],0,n-1),v=integer(m[2],0,n-1),w=weighted?integer(m[3],0,99):1;const key=[Math.min(u,v),Math.max(u,v)].join('-');if(u===v||seen.has(key))return fail('Self-loops and duplicate undirected edges are not supported.');seen.add(key);edges.push({u,v,w})}return {n,start,edges}}
export function buildTrace(id:string,raw:string):Trace {
 const spec=specs.find(s=>s.id===id)
 if(!spec)return fail('Unknown algorithm.')
 if(raw.length>400)return fail('Input is too long.')
 if(advancedSpecs.some(s=>s.id===id))return buildAdvancedTrace(id,raw,arrayInput,integer)
 let a:(number|string)[]=[],done:number[]=[],operations=0,writes=0,aux='',graph:Graph|undefined,kind:Trace['kind']='array'
 const frames:Frame[]=[]
 const emit=(line:number,message:string,active:number[]=[],variables:TraceVariables={},result?:string)=>{
  frames.push({cells:[...a],active:[...active],done:[...done],line,message,operations,writes,aux,variables:{...variables},result})
 }
 const prefix=(n:number)=>Array.from({length:n},(_,i)=>i)
 if(['bubble','selection','insertion'].includes(id)){
  a=arrayInput(raw)
  emit(0,'Start with the unsorted array.',[],{n:a.length})
  const swap=(i:number,j:number,line:number,variables:TraceVariables)=>{
   [a[i],a[j]]=[a[j],a[i]];writes+=2
   emit(line,`Swap positions ${i} and ${j}.`,[i,j],variables)
  }
  if(id==='bubble')for(let end=a.length-1;end>0;end--){
   let changed=false
   for(let j=0;j<end;j++){
    operations++
    emit(3,`Compare ${a[j]} and ${a[j+1]}.`,[j,j+1],{end,j,changed})
    if(Number(a[j])>Number(a[j+1])){changed=true;swap(j,j+1,4,{end,j,changed})}
   }
   done.push(end);emit(5,`Position ${end} is final.`,[],{end,changed})
   if(!changed){emit(5,'No swaps: the remaining prefix is sorted.',[],{end,changed});break}
  }
  if(id==='selection')for(let i=0;i<a.length-1;i++){
   let min=i;aux=`Minimum index: ${min}`;emit(1,`Start searching from ${i}.`,[i],{i,min})
   for(let j=i+1;j<a.length;j++){
    operations++
    if(Number(a[j])<Number(a[min])){
     const old=min;min=j;aux=`Minimum index: ${min}`;emit(3,`New minimum ${a[min]}.`,[old,j],{i,j,min})
    }else emit(3,`${a[j]} is not smaller than ${a[min]}.`,[min,j],{i,j,min})
   }
   if(min!==i)swap(i,min,4,{i,min})
   done.push(i);emit(4,`Position ${i} is final.`,[],{i,min})
  }
  if(id==='insertion'){
   done=[0]
   for(let i=1;i<a.length;i++){
    const key=a[i];let j=i-1;aux=`Held key: ${key}`;done=[]
    emit(1,`Hold ${key} outside the array.`,[i],{i,j,key})
    while(j>=0){
     operations++;emit(3,`Compare ${a[j]} with key ${key}.`,[j],{i,j,key})
     if(Number(a[j])<=Number(key))break
     const from=j;a[j+1]=a[j];writes++;j--
     emit(4,`Shift ${a[from]} right.`,[from,from+1],{i,j,key})
    }
    a[j+1]=key;writes++;done=prefix(i+1)
    emit(5,`Insert key at ${j+1}; prefix is sorted.`,[j+1],{i,j,key,'insert index':j+1})
   }
  }
  done=prefix(a.length);aux='';emit(spec.code.length-1,'Array sorted.',[],{n:a.length},a.join(', '))
 }else if(id==='binary'){
  const p=raw.split(';')
  if(p.length!==2)return fail('Use sorted array; target.')
  a=arrayInput(p[0])
  if(a.some((x,i)=>i>0&&Number(a[i-1])>Number(x)))return fail('Binary search requires an ascending sorted array.')
  const target=integer(p[1],-99,99);let low=0,high=a.length-1,found=-1
  aux=`low=${low}, high=${high}, target=${target}`;emit(0,'Initialize the search interval.',[],{low,high,target})
  while(low<=high){
   const mid=low+Math.floor((high-low)/2);operations++
   aux=`low=${low}, mid=${mid}, high=${high}, target=${target}`
   emit(3,`Compare ${a[mid]} with ${target}.`,[mid],{low,mid,high,target,'A[mid]':a[mid]})
   if(a[mid]===target){found=mid;done=[mid];emit(4,`Found at index ${mid}.`,[mid],{low,mid,high,target,found},String(mid));break}
   if(Number(a[mid])<target){low=mid+1;aux=`low=${low}, high=${high}`;emit(5,'Discard the left half including mid.',[],{low,high,target})}
   else{high=mid-1;aux=`low=${low}, high=${high}`;emit(6,'Discard the right half including mid.',[],{low,high,target})}
  }
  if(found<0)emit(7,'Target not found.',[],{low,high,target,found},'-1')
 }else if(['stack','queue','list'].includes(id)){
  kind='linear';const commands=raw.split(',').map(s=>s.trim())
  if(commands.length>16)return fail('Use at most 16 commands.')
  const state=(details:TraceVariables={}):TraceVariables=>({
   size:a.length,...(id==='stack'?{top:a.at(-1)??null}:id==='queue'?{front:a[0]??null,back:a.at(-1)??null}:{head:a[0]??null}),...details
  })
  emit(0,'Start with an empty structure.',[],state())
  for(const cmd of commands){
   const m=cmd.match(id==='list'?/^([+-])(\d+)$/:/^(\+)(-?\d+)$|^(-)$/)
   if(!m)return fail('Invalid command. Check the input format.')
   operations++;aux=`Command: ${cmd}`
   if(m[1]==='+'){
    const value=integer(m[2],id==='list'?0:-99,99)
    if(id==='list')a.unshift(value);else a.push(value)
    writes++;emit(2,`Insert ${value}.`,[id==='list'?0:a.length-1],state({command:cmd,value}))
   }else if(id==='list'){
    const target=integer(m[2],0,99);let i=0
    for(;i<a.length;i++){
     emit(4,`Compare node ${a[i]} with ${target}.`,[i],state({command:cmd,target,'node index':i,'node value':a[i]}))
     if(a[i]===target)break
    }
    if(i<a.length){a.splice(i,1);writes++;emit(5,`Delete ${target} and reconnect links.`,[],state({command:cmd,target,'deleted index':i}))}
    else emit(3,`${target} not found.`,[],state({command:cmd,target}))
   }else if(!a.length)emit(3,'Underflow: the structure is empty.',[],state({command:cmd}))
   else{
    const v=(id==='stack'?a.pop():a.shift())!
    writes++;emit(4,`Remove ${v}.`,[],state({command:cmd,removed:v}))
   }
  }
  aux='';emit(spec.code.length-1,'Operations completed.',[],state(),a.join(', ')||'(empty)')
 }else if(id==='factorial'){
  kind='call';const n=integer(raw,0,10)
  emit(0,`Calculate ${n}!.`,[],{n,depth:0})
  function fact(k:number):number{
   a.push(`f(${k})`);operations++;aux=''
   emit(1,`Call factorial(${k}).`,[a.length-1],{n:k,depth:a.length})
   let r=1
   if(k<=1)emit(2,'Base case returns 1.',[a.length-1],{n:k,depth:a.length,result:1})
   else{
    const child=fact(k-1);r=k*child;aux=`${k} × ${child} = ${r}`
    emit(3,'Multiply after the recursive return.',[a.length-1],{n:k,depth:a.length,'child result':child,result:r})
   }
   a.pop();writes++;aux='';emit(4,`Return ${r} to the caller.`,[],{n:k,depth:a.length,returned:r})
   return r
  }
  const result=fact(n);emit(4,'All calls returned.',[],{n,depth:0,result},String(result))
 }else if(id==='preorder'||id==='inorder'){
  kind='tree';a=arrayInput(raw,1,15);const order:(number|string)[]=[]
  emit(0,'Build a complete binary tree in level order.',[],{'node count':a.length})
  function visit(i:number){
   if(i>=a.length)return
   const state=()=>({'node index':i,'node value':a[i],depth:Math.floor(Math.log2(i+1)),order:order.join(' → ')||'empty'})
   const add=()=>{done.push(i);order.push(a[i]);operations++;aux=`Order: ${order.join(' → ')}`;emit(id==='preorder'?2:3,`Visit ${a[i]}.`,[i],state())}
   if(id==='preorder')add()
   emit(id==='preorder'?3:2,`Explore left child of ${a[i]}.`,[i],state());visit(2*i+1)
   if(id==='inorder')add()
   emit(4,`Explore right child of ${a[i]}.`,[i],state());visit(2*i+2)
  }
  visit(0);emit(4,'Traversal complete.',[],{'nodes visited':order.length,order:order.join(' → ')},order.join(', '))
 }else if(['bfs','dfs','dijkstra'].includes(id)){
  kind='graph';graph=graphInput(raw,id==='dijkstra')
  const {n,edges,start}=graph,adj=Array.from({length:n},()=>[] as {v:number;w:number}[])
  for(const e of edges){adj[e.u].push({v:e.v,w:e.w});adj[e.v].push({v:e.u,w:e.w})}
  adj.forEach(x=>x.sort((p,q)=>p.v-q.v));a=prefix(n)
  const seen=new Set<number>()
  if(id==='bfs'){
   const q=[start];seen.add(start);aux=`Queue: ${q.join(', ')}`
   const state=(extra:TraceVariables={}):TraceVariables=>({queue:q.join(', ')||'empty',discovered:seen.size,visited:done.length,...extra})
   emit(0,`Mark and enqueue ${start}.`,[start],state({start}))
   while(q.length){
    const u=q.shift()!;done.push(u);operations++;aux=`Queue: ${q.join(', ')||'empty'}`
    emit(2,`Dequeue and visit ${u}.`,[u],state({u}))
    for(const {v} of adj[u]){
     emit(3,`Inspect edge ${u}–${v}.`,[u,v],state({u,v}))
     if(!seen.has(v)){seen.add(v);q.push(v);aux=`Queue: ${q.join(', ')}`;emit(4,`Mark and enqueue ${v}.`,[v],state({u,v}))}
    }
   }
   emit(5,'Reachable traversal complete.',[],state({order:done.join(' → ')}),done.join(', '))
  }
  if(id==='dfs'){
   const stack:number[]=[]
   const state=(extra:TraceVariables={}):TraceVariables=>({'call stack':stack.join(' → ')||'empty',visited:done.length,...extra})
   emit(0,`Start DFS from ${start}.`,[],state({start}))
   function dfs(u:number){
    seen.add(u);done.push(u);stack.push(u);operations++;aux=`Call stack: ${stack.join(' → ')}`
    emit(1,`Visit ${u}.`,[u],state({u}))
    for(const {v} of adj[u]){emit(2,`Inspect edge ${u}–${v}.`,[u,v],state({u,v}));if(!seen.has(v))dfs(v)}
    stack.pop();aux=`Call stack: ${stack.join(' → ')||'empty'}`;emit(4,`Backtrack from ${u}.`,[u],state({u}))
   }
   dfs(start);emit(4,'Reachable traversal complete.',[],state({order:done.join(' → ')}),done.join(', '))
  }
  if(id==='dijkstra'){
   const dist=Array(n).fill(Infinity) as number[];dist[start]=0
   const sync=()=>{a=dist.map(v=>Number.isFinite(v)?v:'∞')}
   const state=(extra:TraceVariables={}):TraceVariables=>({start,finalized:done.length,...extra})
   sync();emit(0,`Initialize distance from ${start}.`,[],state())
   for(let i=0;i<n;i++){
    let u=-1
    for(let v=0;v<n;v++)if(!seen.has(v)&&(u<0||dist[v]<dist[u]))u=v
    if(u<0||!Number.isFinite(dist[u]))break
    seen.add(u);done.push(u);operations++;aux=''
    emit(3,`Finalize vertex ${u} at distance ${dist[u]}.`,[u],state({u,'dist[u]':dist[u]}))
    for(const {v,w} of adj[u]){
     if(seen.has(v))continue
     const candidate=dist[u]+w;aux=`Candidate: ${dist[u]} + ${w} = ${candidate}`
     emit(4,`Inspect edge ${u}–${v}.`,[u,v],state({u,v,w,candidate,'dist[v]':a[v]}))
     if(candidate<dist[v]){dist[v]=candidate;writes++;sync();emit(5,`Improve distance to ${v}.`,[v],state({u,v,w,candidate,'dist[v]':a[v]}))}
    }
   }
   aux='';emit(6,'Shortest distances finalized; ∞ means unreachable.',[],state(),a.join(', '))
  }
 }else if(id==='fib'){
  kind='dp';const n=integer(raw,0,20);a=Array(n+1).fill('—');a[0]=0;done=[0];writes++
  emit(0,'Initialize dp[0] = 0.',[0],{n,i:0,'dp[0]':0})
  if(n>=1){a[1]=1;done.push(1);writes++;emit(1,'Initialize dp[1] = 1.',[1],{n,i:1,'dp[1]':1})}
  for(let i=2;i<=n;i++){
   operations++;aux=`dp[${i-1}] + dp[${i-2}] = ${a[i-1]} + ${a[i-2]}`
   emit(2,'Read two previously computed states.',[i-2,i-1],{n,i,[`dp[${i-1}]`]:a[i-1],[`dp[${i-2}]`]:a[i-2]})
   a[i]=Number(a[i-1])+Number(a[i-2]);done.push(i);writes++
   emit(3,`Store dp[${i}] = ${a[i]}.`,[i],{n,i,[`dp[${i}]`]:a[i]})
  }
  emit(4,`Fibonacci(${n}) = ${a[n]}.`,[n],{n,result:a[n]},String(a[n]))
 }
 return {frames,graph,kind}
}
