/** Compile exact detected source functions with GNU C++ extensions preserved.
 * Test selected defined-behavior cases, including documented incorrect results.
 * Intentionally do not execute uninitialized/out-of-bounds/overflow cases.
 */
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
const files=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/heaps.json',import.meta.url),'utf8')).files
const ns=id=>'src_'+id.replaceAll('-','_')
let count=0,demos=0
let code='#include <bits/stdc++.h>\nusing namespace std;\n'
for(const [id,file] of Object.entries(files)){
 const isDemo=false
 const source=(isDemo?file.code:file.code.split(/\bint main\s*\(/)[0]).replace(/^#include[^\n]*\n/gm,'')
 code+='namespace '+ns(id)+' {\n'+source+'\n}\n'
 count+=file.functions.length
}
assert.equal(count,25);assert.equal(demos,0)
code+=`
template <class F> void observed(const string& label,F f,const string& expected) {
  ostringstream captured;
  auto* old=cout.rdbuf(captured.rdbuf());
  f();
  cout.rdbuf(old);
  if(captured.str()!=expected){cerr<<label<<": got ["<<captured.str()<<"] expected ["<<expected<<"]"<<endl;exit(1);}
  cout<<"PASS "<<label<<endl;
}
void emit(const vector<int>& v){for(size_t i=0;i<v.size();i++){if(i)cout<<" ";cout<<v[i];}}
int main(){
static_assert(sizeof(int)==4 && CHAR_BIT==8, "Requires 32-bit int");
`
const cases=[
 ['raw heap initialization','using namespace src_heap_binary_heap_initialization;BinaryHeap h(5),z(0);cout<<h.capacity<<" "<<h.size<<" "<<z.capacity<<" "<<z.size;delete[] h.arr;delete[] z.arr;','5 0 0 0'],
 ['min heap insertion and overflow','using namespace src_heap_min_heap_insert;BinaryHeap h(4);for(int x:{4,3,1,2,0})h.insert(x);h.printHeap();delete[] h.arr;','Overflow\n1 2 3 4 '],
 ['min heap capacity zero','using namespace src_heap_min_heap_insert;BinaryHeap h(0);h.insert(9);cout<<h.size;delete[] h.arr;','Overflow\n0'],
 ['parent child index calculations','using namespace src_heap_min_heap_insert;BinaryHeap h(10);cout<<h.parent(5)<<" "<<h.left(2)<<" "<<h.right(2);delete[] h.arr;','2 5 6'],
 ['kth largest all three','using namespace src_heap_kth_largest;vector<int>a{3,2,1,5,6,4};cout<<findKthLargestMinHeap(a,2)<<" "<<findKthLargestMaxHeap(a,2)<<" "<<findKthLargestSorting(a,2)<<" ";emit(a);','5 5 5 3 2 1 5 6 4'],
 ['kth largest duplicates','using namespace src_heap_kth_largest;vector<int>a{8,8,-3,0};cout<<findKthLargestMinHeap(a,2)<<" "<<findKthLargestMaxHeap(a,4)<<" "<<findKthLargestSorting(a,1);','8 -3 8'],
 ['kth smallest both methods','using namespace src_heap_kth_smallest;vector<int>a{8,8,-3,0};cout<<kthSmallestMinHeap(a,2)<<" "<<kthSmallestMaxHeap(a,2)<<" "<<kthSmallestMinHeap(a,4)<<" "<<kthSmallestMaxHeap(a,1);','0 0 8 -3'],
 ['nearly sorted in-place','using namespace src_heap_nearly_sorted;vector<int>a{6,5,3,2,8,10,9};nearlySorted(a,3);emit(a);','2 3 5 6 8 9 10'],
 ['nearly sorted zero displacement','using namespace src_heap_nearly_sorted;vector<int>a{-3,-3,0,7};nearlySorted(a,0);emit(a);','-3 -3 0 7'],
 ['merge all values and relink','using namespace src_heap_merge_k_lists;vector<ListNode*> a{createList({1,4,5}),nullptr,createList({1,3,4}),createList({2,6})};auto b=mergeKListsBruteForce(a);printList(b);auto c=mergeKListsOptimal(a);printList(c);while(b){auto n=b->next;delete b;b=n;}while(c){auto n=c->next;delete c;c=n;}','1 -> 1 -> 2 -> 3 -> 4 -> 4 -> 5 -> 6\n1 -> 1 -> 2 -> 3 -> 4 -> 4 -> 5 -> 6\n'],
 ['merge empty heads','using namespace src_heap_merge_k_lists;vector<ListNode*>a{nullptr,nullptr};cout<<(mergeKListsBruteForce(a)==nullptr)<<" "<<(mergeKListsOptimal(a)==nullptr);','1 1'],
 ['cooldown methods normal','using namespace src_heap_task_scheduler;vector<char>a{65,65,65,66,66,66};cout<<leastIntervalHeap(a,2)<<" "<<leastIntervalMath(a,2)<<" "<<leastIntervalHeap(a,0);','8 8 6'],
 ['documented formula empty bug','using namespace src_heap_task_scheduler;vector<char>a;cout<<leastIntervalHeap(a,0)<<" "<<leastIntervalMath(a,0);','0 25'],
 ['groups with negatives and gaps','using namespace src_heap_consecutive_groups;vector<int>a{1,2,3,6,2,3,4,7,8},b{1,2,3,5},c{-3,-2,-1,-2,-1,0},d;cout<<isNStraightHand(a,3)<<" "<<isNStraightHand(b,2)<<" "<<isNStraightHand(c,3)<<" "<<isNStraightHand(d,2);','1 0 1 1'],
 ['ropes normal and empty','using namespace src_heap_connect_ropes;vector<int>a{4,3,2,6},b{10},c;cout<<minCost(a)<<" "<<minCost(b)<<" "<<minCost(c);','29 0 0'],
 ['rope accumulator can exceed int when all sums fit','using namespace src_heap_connect_ropes;vector<int>a{500000000,500000000,500000000,500000000};cout<<minCost(a);','4000000000'],
 ['documented top K tie order','using namespace src_heap_top_k_frequent;vector<int>a{4,-2,4,-2,0,0};emit(topKFrequentMaxHeap(a,2));cout<<"|";emit(topKFrequentMinHeap(a,2));','4 0|0 4'],
 ['top K rank extraction order','using namespace src_heap_top_k_frequent;vector<int>a{1,1,1,2,2,3};emit(topKFrequentMaxHeap(a,2));cout<<"|";emit(topKFrequentMinHeap(a,2));cout<<"|"<<topKFrequentMinHeap(a,0).size();','1 2|2 1|0'],
 ['stream rank standard','using namespace src_heap_kth_largest_stream;vector<int>a{4,5,8,2};KthLargest h(3,a);for(int x:{3,5,10,9,4})cout<<h.add(x)<<" ";','4 5 5 8 8 '],
 ['documented unavailable rank','using namespace src_heap_kth_largest_stream;vector<int>a;KthLargest h(3,a);for(int x:{-5,7,7,9})cout<<h.add(x)<<" ";','-5 -5 -5 7 '],
 ['median balance and safe extrema','using namespace src_heap_median_stream;MedianFinder h;h.addNum(INT_MIN);h.addNum(INT_MAX);cout<<fixed<<setprecision(1)<<h.findMedian()<<" ";h.addNum(3);cout<<h.findMedian()<<" ";MedianFinder g;g.addNum(INT_MAX);g.addNum(INT_MAX);cout<<g.findMedian();','-0.5 3.0 2147483647.0']
]
for(const [label,body,expected] of cases)code+='observed('+JSON.stringify(label)+',[&](){'+body+'},'+JSON.stringify(expected)+');\n'
code+='return 0;\n}\n'
const dir=mkdtempSync(join(tmpdir(),'dsaverse-heap-original-'))
try{
 const src=join(dir,'original.cpp'),exe=join(dir,process.platform==='win32'?'original.exe':'original')
 writeFileSync(src,code)
 // Compile the actual original functions; compiler warnings are not hidden.
 execFileSync(process.env.CXX||'g++',['-std=gnu++17','-O0',src,'-o',exe],{stdio:'inherit',timeout:60000})
 const result=execFileSync(exe,[],{encoding:'utf8',timeout:15000})
 process.stdout.write(result)
 console.log('Compiled '+count+' original functions and '+demos+' demonstrations; '+cases.length+' selected defined-behavior observations passed (including documented wrong results).')
}finally{rmSync(dir,{recursive:true,force:true})}
