import type { Frame, Spec, Trace, TraceVariables } from './engine.ts'

/** Rich frame data belongs to the trace, never inferred from explanatory text. */
export type AdvancedDetail =
 | {type:'merge';lo:number;mid:number;hi:number;left:number[];right:number[];i:number;j:number;k:number}
 | {type:'partition';lo:number;hi:number;lt:number;i:number;gt:number;pivot:number}
 | {type:'window';left:number;right:number;deque?:number[];output?:number[]}
 | {type:'subsets';chosen:number[];decided:number;recent:number[];count:number}
 | {type:'queens';n:number;queens:number[];candidate:number|null;conflicts:number[];count:number;lastSolution:number[]|null}
 | {type:'heap';removed:number[];phase:'ready'|'sifting'|'settled'}
 | {type:'matrix';rows:string[];columns:string[];dependencies:number[];row:number;column:number}

const sortHint='2–12 integers, separated by commas (-99 to 99)'
export const advancedSpecs:Spec[]=[
 {id:'merge',name:'Merge sort',topic:'sorting',complexity:'O(n log n) · O(n) space',input:'42,18,76,31,58,24,65',hint:sortHint,description:'Split into smaller ranges, then merge sorted buffers back into the array.',code:['mergeSort(lo, hi):','  if lo >= hi: return','  mid = floor((lo+hi)/2)','  mergeSort(lo, mid); mergeSort(mid+1, hi)','  copy left and right halves','  while both buffers have values:','    write smaller next value into A[k++]','  copy remaining buffer values','return A']},
 {id:'quick',name:'Quick sort (three-way)',topic:'sorting',complexity:'O(n log n) avg · O(n²) worst · O(n) worst stack',input:'42,18,76,31,58,24,65',hint:sortHint,description:'Partition around a pivot into smaller, equal and greater values, then recurse on the outer ranges.',code:['quickSort(lo, hi):','  if lo >= hi: return','  pivot = A[lo]; lt = lo; i = lo; gt = hi','  while i <= gt: compare A[i] with pivot','    if A[i] < pivot: swap(A[lt++], A[i++])','    else if A[i] > pivot: swap(A[i], A[gt--])','    else: i++','  quickSort(lo, lt-1); quickSort(gt+1, hi)','return A']},
 {id:'two-pointers',name:'Two pointers — sorted two sum',topic:'arrays',complexity:'O(n) time · O(1) space',input:'-4,-1,2,5,8,12;7',hint:'Ascending array of 2–12 integers; target (-198 to 198)',description:'Move inward from opposite ends of a sorted array to find two distinct values with the target sum.',code:['left = 0; right = n-1','while left < right:','  sum = A[left] + A[right]','  if sum == target: return indices','  if sum < target: left++','  else: right--','return not found']},
 {id:'sliding-max',name:'Sliding window maximum',topic:'sliding-window',complexity:'O(n) time · O(k) deque + output',input:'1,3,-1,-3,5,3,6,7;3',hint:'2–12 integers; window size k (1 to n)',description:'Keep useful candidate indices in a decreasing deque to find the maximum of each window.',code:['deque = empty; output = empty','for right = 0 to n-1:','  left = max(0, right-k+1)','  remove expired front indices','  while back value <= A[right]: pop back','  push right into deque','  if right >= k-1: append A[deque.front]','return output']},
 {id:'subset-sums',name:'Backtracking — subset sums',topic:'recursion',complexity:'O(n·2ⁿ) incl. sorting · O(n) stack + output',input:'2,3,5',hint:'1–6 integers (-99 to 99); duplicates and negatives allowed',description:'Choose or skip each element, collect leaf sums, and undo choices as recursion returns.',code:['dfs(i, sum):','  if i == n: collect sum; return','  choose A[i]','  dfs(i+1, sum+A[i])','  undo choice','  skip A[i]; dfs(i+1, sum)','return sorted sums']},
 {id:'n-queens',name:'N-Queens backtracking',topic:'recursion',complexity:'O(n²·n!) upper bound · O(n) stack + output',input:'4',hint:'Board size n (1–6)',description:'Place one queen in each row, reject conflicting columns and diagonals, and undo placements to explore alternatives.',code:['search(row):','  if row == n: record arrangement; return','  for col = 0 to n-1:','    if conflicts with a queen: continue','    place queen at (row,col)','    search(row+1)','    remove queen and backtrack','return arrangements']},
 {id:'min-heap',name:'Min-heap operations',topic:'heaps',complexity:'O(log n) insert / extract · O(n) heap',input:'+8,+3,+10,+1,+5,-,+2,-',hint:'1–16 commands: +number inserts (-99 to 99), - extracts minimum',description:'Maintain a binary min-heap by sifting up after insertion and sifting down after removing the root.',code:['heap = empty','for command:','  if insert: append value','    compare child with parent; swap if smaller','  else if empty: report underflow','  else: remove root; move last to root','    compare children; select smaller child','    if child < parent: swap and continue','return heap']},
 {id:'knapsack',name:'0/1 knapsack table',topic:'dp',complexity:'O(nW) time · O(nW) table',input:'2,3,4,5;3,4,5,8;7',hint:'1–6 weights (1–12); values (-99 to 99); capacity (0–12)',description:'For each item and capacity, compare skipping the item with taking it once from the previous row.',code:['dp[0][c] = 0 for all c','for i = 1 to n:','  for c = 0 to W:','    skip = dp[i-1][c]','    if weight[i-1] <= c: take = value + dp[i-1][c-weight]','    dp[i][c] = max(skip, take if feasible)','return dp[n][W]']},
 {id:'lcs',name:'Longest common subsequence table',topic:'dp',complexity:'O(nm) time · O(nm) table',input:'ABCBD;BDCAB',hint:'Two strings of 0–8 ASCII letters/digits; separate with ; (use - for empty)',description:'Build a prefix table using diagonal matches or the larger of the top and left states.',code:['dp[0][j] = dp[i][0] = 0','for i = 1 to n:','  for j = 1 to m:','    if a[i-1] == b[j-1]: dp[i][j] = 1 + dp[i-1][j-1]','    else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])','return dp[n][m]']},
]
const arrayRange=(lo:number,hi:number)=>Array.from({length:Math.max(0,hi-lo+1)},(_,i)=>lo+i)
type ArrayParser=(s:string,min?:number,max?:number)=>number[]
type IntegerParser=(s:string,min:number,max:number)=>number
export function buildAdvancedTrace(id:string,raw:string,arrayInput:ArrayParser,integer:IntegerParser):Trace{
 const frames:Frame[]=[]
 let cells:(number|string)[]=[],done:number[]=[],operations=0,writes=0,kind:Trace['kind']='array'
 const emit=(line:number,message:string,active:number[],variables:TraceVariables,detail?:AdvancedDetail,result?:string)=>{
  frames.push({cells:[...cells],active:[...active],done:[...done],message,line,operations,writes,aux:'',variables:{...variables},detail:detail?structuredClone(detail):undefined,result})
 }
 const split=(length:number)=>{const p=raw.split(';');if(p.length!==length)throw Error('Check the input format and separate fields with semicolons.');return p}
 if(id==='merge'){
  cells=arrayInput(raw);const a=cells as number[]
  emit(0,'Start with the unsorted array.',[],{n:a.length})
  function sort(lo:number,hi:number,depth:number){
   if(lo>=hi)return
   const mid=Math.floor((lo+hi)/2)
   emit(2,`Split range [${lo}, ${hi}] at ${mid}.`,arrayRange(lo,hi),{lo,mid,hi,depth})
   sort(lo,mid,depth+1);sort(mid+1,hi,depth+1)
   const left=a.slice(lo,mid+1),right=a.slice(mid+1,hi+1);let i=0,j=0,k=lo
   const state=()=>({lo,mid,hi,i,j,k,depth})
   const detail=():AdvancedDetail=>({type:'merge',lo,mid,hi,left,right,i,j,k})
   emit(4,'Copy both sorted halves into temporary buffers.',arrayRange(lo,hi),state(),detail())
   while(i<left.length&&j<right.length){
    operations++
    emit(5,`Compare buffer values ${left[i]} and ${right[j]}.`,[k],state(),detail())
    const index=k++,value=left[i]<=right[j]?left[i++]:right[j++];a[index]=value;writes++
    emit(6,`Write ${value} at array index ${index}.`,[index],state(),detail())
   }
   while(i<left.length||j<right.length){
    const index=k++,value=i<left.length?left[i++]:right[j++];a[index]=value;writes++
    emit(7,`Copy remaining value ${value} to index ${index}.`,[index],state(),detail())
   }
   emit(7,`Range [${lo}, ${hi}] is merged.`,arrayRange(lo,hi),state(),detail())
  }
  sort(0,a.length-1,0);done=arrayRange(0,a.length-1);emit(8,'Array sorted.',[],{n:a.length},undefined,a.join(', '))
 }else if(id==='quick'){
  cells=arrayInput(raw);const a=cells as number[]
  emit(0,'Start with the unsorted array.',[],{n:a.length})
  function sort(lo:number,hi:number,depth:number){
   if(lo>hi)return
   if(lo===hi){done.push(lo);emit(1,`Single element at ${lo} is final.`,[lo],{lo,hi,depth});return}
   const pivot=a[lo];let lt=lo,i=lo,gt=hi
   const state=()=>({lo,hi,lt,i,gt,pivot,depth})
   const detail=():AdvancedDetail=>({type:'partition',lo,hi,lt,i,gt,pivot})
   const swap=(x:number,y:number)=>{if(x!==y){[a[x],a[y]]=[a[y],a[x]];writes+=2}}
   emit(2,`Choose pivot ${pivot} from index ${lo}.`,[lo],state(),detail())
   while(i<=gt){
    const current=i,value=a[i];operations++
    emit(3,`Compare ${value} with pivot ${pivot}.`,[i],state(),detail())
    if(value<pivot){const at=lt;swap(lt++,i++);emit(4,`Place ${value} in the smaller partition.`,[at,current],state(),detail())}
    else if(value>pivot){const at=gt;swap(i,gt--);emit(5,`Place ${value} in the greater partition; inspect the incoming value next.`,[current,at],state(),detail())}
    else{i++;emit(6,`Extend the equal partition with ${value}.`,[current],state(),detail())}
   }
   done.push(...arrayRange(lt,gt))
   emit(7,`Equal range [${lt}, ${gt}] is final. Recurse on the two outer ranges.`,arrayRange(lt,gt),state(),detail())
   sort(lo,lt-1,depth+1);sort(gt+1,hi,depth+1)
  }
  sort(0,a.length-1,0);done=arrayRange(0,a.length-1);emit(8,'Array sorted.',[],{n:a.length},undefined,a.join(', '))
 }else if(id==='two-pointers'){
  kind='window';const [input,targetRaw]=split(2),a=arrayInput(input),target=integer(targetRaw,-198,198)
  if(a.some((v,i)=>i>0&&v<a[i-1]))throw Error('Two pointers requires an ascending sorted array.')
  cells=a;let left=0,right=a.length-1
  const detail=():AdvancedDetail=>({type:'window',left,right})
  const state=()=>({left,right,target})
  emit(0,'Start at opposite ends of the sorted array.',[left,right],state(),detail())
  while(left<right){
   const sum=a[left]+a[right];operations++
   emit(2,`${a[left]} + ${a[right]} = ${sum}.`,[left,right],{...state(),sum},detail())
   if(sum===target){done=[left,right];emit(3,`Found a pair at indices ${left} and ${right}.`,[],{...state(),sum},detail(),`YES — indices ${left}, ${right}`);return {frames,kind}}
   if(sum<target){left++;emit(4,'Sum is too small; move left forward.',[left,right],state(),detail())}
   else{right--;emit(5,'Sum is too large; move right backward.',[left,right],state(),detail())}
  }
  emit(6,'Pointers met; no distinct pair exists.',[],state(),detail(),'NO')
 }else if(id==='sliding-max'){
  kind='window';const [input,kRaw]=split(2),a=arrayInput(input),k=integer(kRaw,1,a.length);cells=a
  const deque:number[]=[],output:number[]=[];let left=0,right=-1
  const detail=():AdvancedDetail=>({type:'window',left,right,deque,output})
  const state=()=>({k,left,right,'deque indices':deque.join(', ')||'empty','windows emitted':output.length})
  emit(0,'Start with an empty monotonic deque.',[],state(),detail())
  for(right=0;right<a.length;right++){
   left=Math.max(0,right-k+1);emit(2,`Extend window to index ${right}.`,[right],state(),detail())
   while(deque.length&&deque[0]<left){const expired=deque.shift()!;writes++;emit(3,`Remove expired index ${expired} from the front.`,[expired],state(),detail())}
   while(deque.length){const back=deque.at(-1)!;operations++
    emit(4,`Compare incoming ${a[right]} with back value ${a[back]}.`,[back,right],state(),detail())
    if(a[back]>a[right])break
    deque.pop();writes++;emit(4,`Remove dominated index ${back}.`,[back,right],state(),detail())
   }
   deque.push(right);writes++;emit(5,`Enqueue index ${right}.`,[right],state(),detail())
   if(right>=k-1){const index=deque[0];output.push(a[index]);writes++;done=[index];emit(6,`Maximum of [${left}, ${right}] is ${a[index]}.`,[],{...state(),maximum:a[index]},detail());done=[]}
  }
  right=a.length-1;emit(7,'Every complete window has a maximum.',[],state(),detail(),output.join(', '))
 }else if(id==='subset-sums'){
  kind='backtrack';const a=arrayInput(raw,1,6);cells=a
  const chosen:number[]=[],sums:number[]=[]
  const detail=(decided:number):AdvancedDetail=>({type:'subsets',chosen,decided,recent:sums.slice(-8),count:sums.length})
  const state=(i:number,sum:number)=>({i,sum,depth:i,chosen:chosen.map(j=>a[j]).join(', ')||'empty','sums collected':sums.length})
  emit(0,'Begin with the empty selection.',[],state(0,0),detail(0))
  function dfs(i:number,sum:number){
   operations++
   if(i===a.length){sums.push(sum);writes++;emit(1,`Record subset sum ${sum}.`,[],state(i,sum),detail(i));return}
   chosen.push(i);emit(2,`Choose ${a[i]} at index ${i}.`,[i],state(i,sum+a[i]),detail(i+1))
   dfs(i+1,sum+a[i]);chosen.pop();emit(4,`Undo choice at index ${i}.`,[i],state(i,sum),detail(i))
   emit(5,`Skip ${a[i]} at index ${i}.`,[i],state(i,sum),detail(i+1));dfs(i+1,sum)
  }
  dfs(0,0);const sorted=[...sums].sort((a,b)=>a-b);emit(6,`Collected all ${sums.length} subset sums, including duplicates.`,[],state(0,0),detail(0),sorted.join(', '))
 }else if(id==='n-queens'){
  kind='board';const n=integer(raw,1,6),queens:number[]=[],solutions:number[][]=[]
  const sync=()=>{cells=Array(n*n).fill('');for(let r=0;r<queens.length;r++)cells[r*n+queens[r]]='Q'}
  const detail=(candidate:number|null=null,conflicts:number[]=[]):AdvancedDetail=>({type:'queens',n,queens,candidate,conflicts,count:solutions.length,lastSolution:solutions.at(-1)??null})
  const state=(row:number,col:number|null=null)=>({n,row,col,placed:queens.length,arrangements:solutions.length})
  sync();emit(0,'Start with an empty chessboard.',[],state(0),detail())
  function search(row:number){
   if(row===n){solutions.push([...queens]);writes++;emit(1,`Record arrangement ${solutions.length}.`,[],state(row),detail());return}
   for(let col=0;col<n;col++){
    const index=row*n+col,conflicts=queens.flatMap((c,r)=>c===col||Math.abs(c-col)===row-r?[r*n+c]:[]);operations++
    if(conflicts.length){emit(3,`Reject row ${row+1}, column ${col+1}: a queen attacks this square.`,[index],state(row,col),detail(index,conflicts));continue}
    queens.push(col);sync();writes++;emit(4,`Place queen at row ${row+1}, column ${col+1}.`,[index],state(row,col),detail(index))
    search(row+1);queens.pop();sync();writes++;emit(6,`Remove queen at row ${row+1}, column ${col+1} to try another branch.`,[index],state(row,col),detail())
   }
  }
  search(0);emit(7,`Search complete: ${solutions.length} arrangements.`,[],state(0),detail(),solutions.length?solutions.map(s=>'[ '+s.map(c=>c+1).join(' ')+' ]').join('  |  '):'NONE')
 }else if(id==='min-heap'){
  kind='heap';const a:number[]=[],removed:number[]=[];cells=a
  const commands=raw.split(',').map(s=>s.trim())
  if(commands.length>16)throw Error('Use at most 16 commands.')
  const detail=(phase:'ready'|'sifting'|'settled'):AdvancedDetail=>({type:'heap',removed,phase})
  const state=(extra:TraceVariables={})=>({size:a.length,root:a[0]??null,...extra})
  const swap=(i:number,j:number)=>{[a[i],a[j]]=[a[j],a[i]];writes+=2}
  emit(0,'Start with an empty min-heap.',[],state(),detail('ready'))
  for(const command of commands){
   if(/^\+-?\d+$/.test(command)){
    const value=integer(command.slice(1),-99,99);a.push(value);writes++;let i=a.length-1
    emit(2,`Append ${value} at index ${i}.`,[i],state({command,i}),detail('sifting'))
    while(i>0){const parent=Math.floor((i-1)/2);operations++
     emit(3,`Compare child ${a[i]} and parent ${a[parent]}.`,[i,parent],state({command,i,parent}),detail('sifting'))
     if(a[parent]<=a[i])break
     const from=i;swap(i,parent);i=parent;emit(3,'Swap upward to restore heap order.',[from,i],state({command,i}),detail('sifting'))
    }
   }else if(command==='-'){
    if(!a.length){emit(4,'Underflow: the heap is empty.',[],state({command}),detail('settled'));continue}
    const min=a[0],last=a.pop()!;removed.push(min);writes++
    if(a.length){a[0]=last;writes++}
    emit(5,`Extract minimum ${min}${a.length?'; move last value to the root':''}.`,a.length?[0]:[],state({command,extracted:min}),detail('sifting'))
    let i=0
    while(2*i+1<a.length){
     const left=2*i+1,right=left+1;let child=left
     if(right<a.length){operations++;if(a[right]<a[left])child=right}
     operations++;emit(6,`Compare parent ${a[i]} with smaller child ${a[child]}.`,[i,child],state({command,i,child}),detail('sifting'))
     if(a[i]<=a[child])break
     const from=i;swap(i,child);i=child;emit(7,'Swap downward to restore heap order.',[from,i],state({command,i}),detail('sifting'))
    }
   }else throw Error('Use +number to insert or - to extract.')
   emit(1,'Command complete; min-heap order restored.',[],state({command}),detail('settled'))
  }
  emit(8,'All commands complete.',[],state(),detail('settled'),a.join(', ')||'(empty)')
 }else if(id==='knapsack'||id==='lcs'){
  kind='matrix';let rows:string[],columns:string[],weights:number[]=[],values:number[]=[],capacity=0,a='',b=''
  if(id==='knapsack'){
   const p=split(3);weights=arrayInput(p[0],1,6);values=arrayInput(p[1],1,6);capacity=integer(p[2],0,12)
   if(weights.length!==values.length||weights.some(w=>w<1||w>12))throw Error('Use the same number of weights and values; every weight must be 1–12.')
   rows=['0 items',...weights.map((w,i)=>`${i+1}: w=${w}, v=${values[i]}`)];columns=arrayRange(0,capacity).map(String)
  }else{
   const p=split(2).map(s=>s.trim()==='-'?'':s.trim());[a,b]=p
   if(!/^[A-Za-z0-9]{0,8}$/.test(a)||!/^[A-Za-z0-9]{0,8}$/.test(b))throw Error('Use up to 8 ASCII letters or digits per string (or - for empty).')
   rows=['∅',...a];columns=['∅',...b]
  }
  const width=columns.length,idx=(i:number,j:number)=>i*width+j,dp=Array(rows.length*width).fill('—') as (number|string)[]
  cells=dp
  for(let j=0;j<width;j++){const index=idx(0,j);dp[index]=0;done.push(index);writes++}
  if(id==='lcs')for(let i=1;i<rows.length;i++){const index=idx(i,0);dp[index]=0;done.push(index);writes++}
  const detail=(row:number,column:number,dependencies:number[]=[]):AdvancedDetail=>({type:'matrix',rows,columns,dependencies,row,column})
  emit(0,'Initialize the base cases to zero.',[...done],{rows:rows.length,columns:width},detail(0,0))
  for(let i=1;i<rows.length;i++)for(let j=id==='lcs'?1:0;j<width;j++){
   const index=idx(i,j);operations++
   if(id==='knapsack'){
    const weight=weights[i-1],value=values[i-1],skipIndex=idx(i-1,j),skip=Number(dp[skipIndex]),fits=weight<=j,takeIndex=fits?idx(i-1,j-weight):null,take=takeIndex===null?null:value+Number(dp[takeIndex]),deps=takeIndex===null?[skipIndex]:[skipIndex,takeIndex]
    const state={i,capacity:j,weight,value,skip,take}
    emit(fits?4:3,fits?`Compare skipping (${skip}) with taking (${take}).`:`Item weighs ${weight}; it does not fit capacity ${j}.`,[index],state,detail(i,j,deps))
    dp[index]=take===null?skip:Math.max(skip,take);done.push(index);writes++
    emit(5,`Store dp[${i}][${j}] = ${dp[index]}.`,[index],{...state,result:dp[index]},detail(i,j,deps))
   }else{
    const match=a[i-1]===b[j-1],deps=match?[idx(i-1,j-1)]:[idx(i-1,j),idx(i,j-1)]
    const state={i,j,'a[i-1]':a[i-1],'b[j-1]':b[j-1],match}
    emit(match?3:4,match?`Characters match: extend the diagonal state.`:'Characters differ: choose the larger top or left state.',[index],state,detail(i,j,deps))
    dp[index]=match?1+Number(dp[deps[0]]):Math.max(...deps.map(d=>Number(dp[d])));done.push(index);writes++
    emit(match?3:4,`Store dp[${i}][${j}] = ${dp[index]}.`,[index],{...state,result:dp[index]},detail(i,j,deps))
   }
  }
  const row=rows.length-1,column=width-1,result=dp[idx(row,column)]
  emit(id==='knapsack'?6:5,id==='knapsack'?`Maximum attainable value is ${result}.`:`Longest common subsequence length is ${result}.`,[idx(row,column)],{row,column,result},detail(row,column),String(result))
 }else throw Error('Unknown advanced algorithm.')
 return {frames,kind}
}
