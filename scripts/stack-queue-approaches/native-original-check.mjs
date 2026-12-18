/** Compile exact detected source functions with GNU C++ extensions preserved.
 * Test selected defined-behavior cases, including documented incorrect results.
 * Intentionally do not execute uninitialized/out-of-bounds/overflow cases.
 */
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
const files=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/stack-queue.json',import.meta.url),'utf8')).files
const ns=id=>'src_'+id.replaceAll('-','_')
let count=0
let code='#include <bits/stdc++.h>\nusing namespace std;\n'
for(const [id,file] of Object.entries(files)){
 const source=file.code.split(/\bint main\s*\(/)[0].replace(/^#include[^\n]*\n/gm,'')
 code+='namespace '+ns(id)+' {\n'+source+'\n}\n'
 count+=file.functions.length
}
assert.equal(count,105)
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
`
const cases=[
 ['array stack bounds and sentinel','using namespace src_sq_array_stack;MyStack s(2);s.push(7);s.push(-1);cout<<s.isFull()<<" "<<s.peek()<<" "<<s.pop()<<" "<<s.pop()<<" "<<s.isEmpty()<<" "<<s.pop();','1 -1 -1 7 1 -1'],
 ['array stack overflow','using namespace src_sq_array_stack;MyStack s(1);s.push(3);s.push(9);cout<<s.peek()<<" "<<s.size();','Over Flow\n3 1'],
 ['circular wrap and reset','using namespace src_sq_circular_queue;MyQueue q(2);q.enqueue(3);q.enqueue(1);q.enqueue(9);q.dequeue();q.enqueue(8);cout<<q.getFront()<<" "<<q.getRear()<<" "<<q.size()<<" ";q.dequeue();q.dequeue();cout<<q.isEmpty()<<" "<<q.front<<" "<<q.rear;','1 8 2 1 -1 -1'],
 ['costly enqueue FIFO','using namespace src_sq_queue_stacks_push;MyQueue q;q.enqueue(1);q.enqueue(2);cout<<q.peek()<<" "<<q.dequeue()<<" ";q.enqueue(3);cout<<q.dequeue()<<" "<<q.dequeue()<<" "<<q.isEmpty();','1 1 2 3 1'],
 ['transfer-and-restore state','using namespace src_sq_queue_stacks_lazy;MyQueue q;q.enqueue(1);q.enqueue(2);q.enqueue(3);cout<<q.peek()<<" "<<q.st1.size()<<" "<<q.st2.size()<<" ";cout<<q.dequeue()<<" "<<q.st1.size()<<" "<<q.st2.size()<<" "<<q.peek();','1 3 0 1 2 0 2'],
 ['one queue LIFO','using namespace src_sq_stack_one_queue;MyStack s;s.push(1);s.push(2);cout<<s.top()<<" "<<s.pop()<<" ";s.push(3);cout<<s.pop()<<" "<<s.pop()<<" "<<s.isEmpty();','2 2 3 1 1'],
 ['two queues LIFO','using namespace src_sq_stack_two_queues;MyStack s;s.push(1);s.push(2);cout<<s.top()<<" "<<s.pop()<<" ";s.push(3);cout<<s.pop()<<" "<<s.pop()<<" "<<s.isEmpty()<<" "<<s.q2.empty();','2 2 3 1 1 1'],
 ['linked stack identity and deletion','using namespace src_sq_stack_linked;MyStack s;s.push(3);auto a=s.st;s.push(5);cout<<(s.st->next==a)<<" "<<s.pop()<<" "<<(s.st==a)<<" "<<s.top()<<" "<<s.size()<<" "<<s.pop()<<" "<<s.isEmpty();','1 5 1 3 1 3 1'],
 ['linked queue drain and reuse','using namespace src_sq_queue_linked;MyQueue q;q.enqueue(3);q.enqueue(5);cout<<q.dequeue()<<" "<<q.getFront()<<" "<<q.dequeue()<<" "<<q.isEmpty()<<" ";q.enqueue(-1);cout<<q.size()<<" "<<q.dequeue()<<" "<<q.isEmpty();','3 5 5 1 1 -1 1'],
 ['brackets nested','cout<<src_sq_balanced::isValid("([]{})")<<" "<<src_sq_balanced::isValid("([)]")<<" "<<src_sq_balanced::isValid("")<<" "<<src_sq_balanced::isValid("]");','1 0 1 0'],
 ['min pair repeated minimum','using namespace src_sq_min_stack_pair;MinStack s;s.push(5);s.push(2);s.push(2);cout<<s.minElement()<<" ";s.pop();cout<<s.minElement()<<" ";s.pop();cout<<s.top()<<" "<<s.minElement();','2 2 5 5'],
 ['encoded minimum extreme and restore','using namespace src_sq_min_stack_encoded;MinStack s;s.push(INT_MAX);s.push(INT_MIN);cout<<s.top()<<" "<<s.minElement()<<" "<<s.st.top()<<" ";s.pop();cout<<s.minElement()<<" "<<s.top();','-2147483648 -2147483648 -6442450943 2147483647 2147483647'],
 ['encoded repeated minimum','using namespace src_sq_min_stack_encoded;MinStack s;s.push(5);s.push(2);s.push(2);s.pop();cout<<s.minElement()<<" ";s.pop();cout<<s.minElement();','2 5'],
 ['postfix right associative','cout<<src_sq_infix_postfix::infixToPostfix("a^b^c")<<" "<<src_sq_infix_postfix::infixToPostfix("a-b-c");','abc^^ ab-c-'],
 ['prefix reversed associativity','cout<<src_sq_infix_prefix::infixToPrefix("a^b^c")<<" "<<src_sq_infix_prefix::infixToPrefix("a-b-c");','^a^bc --abc'],
 ['prefix infix','cout<<src_sq_prefix_infix::prefixToInfix("-a/bc");','(a-(b/c))'],
 ['postfix infix','cout<<src_sq_postfix_infix::postToInfix("abc/-");','(a-(b/c))'],
 ['postfix prefix','cout<<src_sq_postfix_prefix::postToPrefix("abc/-");','-a/bc'],
 ['prefix postfix','cout<<src_sq2_prefix_postfix::prefixToPostfix("-a/bc");','abc/-'],
 ['nge all three valid','using namespace src_sq2_nge_subset;vector<int>a{4,1,2},b{1,3,4,2};emit(bruteForce(a,b,3,4));cout<<"|";emit(better(a,b,3,4));cout<<"|";emit(optimal(a,b,3,4));','-1 3 -1|-1 3 -1|-1 3 -1'],
 ['nge absent better and optimal','using namespace src_sq2_nge_subset;vector<int>a{7},b{1,2};emit(bruteForce(a,b,1,2));cout<<"|";emit(better(a,b,1,2));cout<<"|";emit(optimal(a,b,1,2));','-1||2'],
 ['nge real minus one ambiguous','using namespace src_sq2_nge_subset;vector<int>a{-3,-1},b{-3,-1};emit(optimal(a,b,2,2));','-1 -1'],
 ['circular greater wrap','using namespace src_sq2_nge_circular;vector<int>a{1,2,1};emit(bruteForce(a,3));cout<<"|";emit(optimal(a,3));','2 -1 2|2 -1 2'],
 ['next smaller strict duplicates','using namespace src_sq2_next_smaller;vector<int>a{2,2,1};emit(bruteForce(a,3));cout<<"|";emit(optimal(a,3));','1 1 -1|1 1 -1'],
 ['greater suffix counts','using namespace src_sq2_count_greater;vector<int>a{3,1,4,2,5},q{0,1,4};emit(bruteForce(a,5,q,3));','2 3 0'],
 ['rainwater three methods','using namespace src_sq2_rainwater;vector<int>a{4,2,0,3,2,5};cout<<bruteForce(a,6)<<" "<<better(a,6)<<" "<<optimal(a,6);','9 9 9'],
 ['rainwater empty optimal','using namespace src_sq2_rainwater;vector<int>a;cout<<bruteForce(a,0)<<" "<<optimal(a,0);','0 0'],
 ['minimum contributions equal and signed','using namespace src_sq2_subarray_minimums;vector<int>a{2,2},b{-1,-2};cout<<bruteForce(a,2)<<" "<<optimal(a,2)<<" "<<bruteForce(b,2)<<" "<<optimal(b,2);','6 6 -5 -5'],
 ['minimum exact wide sum','using namespace src_sq2_subarray_minimums;vector<int>a{1000000000,1000000000,1000000000};cout<<optimal(a,3);','6000000000'],
 ['asteroids chain','using namespace src_sq2_asteroids;vector<int>a{10,2,-5};emit(optimal(a,3));','10'],
 ['asteroids equal annihilate','using namespace src_sq2_asteroids;vector<int>a{8,-8};emit(optimal(a,2));',''],
 ['ranges equal and signed','using namespace src_sq2_subarray_ranges;vector<int>a{2,2},b{-2,1};cout<<optimal(a,2)<<" "<<optimal(b,2);','0 3'],
 ['ranges wide','using namespace src_sq2_subarray_ranges;vector<int>a{-1000000000,1000000000,-1000000000};cout<<optimal(a,3);','6000000000'],
 ['remove digits ordinary','cout<<src_sq2_remove_k_digits::optimal("1432219",3)<<" "<<src_sq2_remove_k_digits::optimal("10200",1);','1219 200'],
 ['remove digits missing canonical zero','cout<<"["<<src_sq2_remove_k_digits::optimal("10",2)<<"] ["<<src_sq2_remove_k_digits::optimal("000",0)<<"]";','[] []'],
 ['histogram equal and wide','using namespace src_sq2_histogram;vector<int>a{2,2},b{1000000000,1000000000,1000000000};cout<<optimal(a,2)<<" "<<optimal(b,3);','4 3000000000'],
 ['histogram empty wrong sentinel','using namespace src_sq2_histogram;vector<int>a;cout<<optimal(a,0);','-2147483648'],
 ['max rectangle rows','using namespace src_sq2_maximal_rectangle;vector<vector<char>>a{{\'1\',\'0\',\'1\'},{\'1\',\'1\',\'1\'}};cout<<maximalRectangle(a);','3'],
 ['max rectangle zero columns','using namespace src_sq2_maximal_rectangle;vector<vector<char>>a(3);cout<<maximalRectangle(a);','0'],
 ['window maximum duplicate','using namespace src_sq2_window_max;vector<int>a{2,2,1,3};emit(bruteForce(a,4,2));cout<<"|";emit(optimal(a,4,2));','2 2 3|2 2 3'],
 ['window empty difference','using namespace src_sq2_window_max;vector<int>a;emit(bruteForce(a,0,0));cout<<"|";emit(optimal(a,0,0));','-2147483648|'],
 ['stock spans equality','using namespace src_sq2_stock_span;vector<int>a{5,5,5};emit(bruteForce(a,3));cout<<"|";emit(optimal(a,3));','1 2 3|1 2 3'],
 ['celebrity diagonal ignored','using namespace src_sq2_celebrity;vector<vector<int>>a{{1,1},{0,1}};cout<<bruteForce(a)<<" "<<optimal(a);','1 1'],
 ['celebrity empty','using namespace src_sq2_celebrity;vector<vector<int>>a;cout<<bruteForce(a)<<" "<<optimal(a);','-1 0'],
 ['LRU refresh and eviction','using namespace src_sq2_lru_cache;LRUCache c(2);c.put(1,10);c.put(2,20);auto first=c.mapp[1];cout<<c.get(1)<<" ";c.put(3,30);cout<<c.get(2)<<" "<<c.get(3)<<" "<<(c.mapp[1]==first)<<" "<<(c.head->next->prev==c.head&&c.tail->prev->next==c.tail);','10 -1 30 1 1'],
 ['LRU update and stored minus one','using namespace src_sq2_lru_cache;LRUCache c(1);c.put(5,-1);cout<<c.get(5)<<" "<<c.mapp.count(5)<<" ";c.put(5,9);cout<<c.get(5)<<" "<<c.mapp.size();','-1 1 9 1']
]
for(const [label,body,expected] of cases)code+='observed('+JSON.stringify(label)+',[&](){'+body+'},'+JSON.stringify(expected)+');\n'
code+='return 0;\n}\n'
const dir=mkdtempSync(join(tmpdir(),'dsaverse-stack-original-'))
try{
 const src=join(dir,'original.cpp'),exe=join(dir,process.platform==='win32'?'original.exe':'original')
 writeFileSync(src,code)
 // Compile the actual original functions; compiler warnings are not hidden.
 execFileSync(process.env.CXX||'g++',['-std=gnu++17','-O0',src,'-o',exe],{stdio:'inherit',timeout:60000})
 const result=execFileSync(exe,[],{encoding:'utf8',timeout:15000})
 process.stdout.write(result)
 console.log('Compiled '+count+' original functions; '+cases.length+' selected defined-behavior observations passed (including documented wrong results).')
}finally{rmSync(dir,{recursive:true,force:true})}
