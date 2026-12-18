/** Compile exact detected source functions with GNU C++ extensions preserved.
 * Test selected defined-behavior cases, including documented incorrect results.
 * Intentionally do not execute uninitialized/out-of-bounds/overflow cases.
 */
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
const files=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/linked-lists.json',import.meta.url),'utf8')).files
const ns=id=>'src_'+id.replaceAll('-','_')
let count=0
let code='#include <bits/stdc++.h>\nusing namespace std;\n'
for(const [id,file] of Object.entries(files)){
 if(!file.code)continue
 const lines=file.code.split('\n')
 code+='namespace '+ns(id)+' {\n'
 const definition=file.code.match(/^class Node\s*\{[\s\S]*?^\};/m)
 if(!definition)throw Error('Missing node class '+id)
 code+=definition[0]+'\n'
 for(const f of file.functions){code+=lines.slice(f.start-1,f.end).join('\n')+'\n';count++}
 code+='}\n'
}
assert.equal(count,99)
code+=`
template <class F> void observed(const string& label,F f,const string& expected) {
  ostringstream captured;
  auto* old=cout.rdbuf(captured.rdbuf());
  f();
  cout.rdbuf(old);
  if(captured.str()!=expected){cerr<<label<<": got ["<<captured.str()<<"] expected ["<<expected<<"]"<<endl;exit(1);}
  cout<<"PASS "<<label<<endl;
}
template<class T> void emit(T* p) {
 for(int n=0;p;p=p->next,++n){if(n>2000)exit(2);if(n)cout<<" ";cout<<p->data;}
}
template<class T> void emitBottom(T* p) {
 for(int n=0;p;p=p->bottom,++n){if(n>2000)exit(2);if(n)cout<<" ";cout<<p->data;}
}
template<class T> void emitDLL(T* p) {
 T* prev=nullptr;
 int n=0;
 for(;p;p=p->next,++n){if(n>2000||p->prev!=prev)exit(3);if(n)cout<<" ";cout<<p->data;prev=p;}
 cout<<"|";
 for(n=0;prev;prev=prev->prev,++n){if(n>2000)exit(3);if(n)cout<<" ";cout<<prev->data;}
}

int main(){
`
const cases=[
 ['node constructor','using namespace src_ll_node; Node a(42),b(5,&a);cout<<a.data<<" "<<(a.next==nullptr)<<" "<<(b.next==&a);','42 1 1'],
 ['DLL node constructor','using namespace src_ll2_dll_node; Node a(9);cout<<a.data<<" "<<(a.prev==nullptr)<<" "<<(a.next==nullptr);','9 1 1'],
 ['build singly','vector<int>a{1,2,3};emit(src_ll_array_to_list::convertArrToList(a));','1 2 3'],
 ['empty length','cout<<src_ll_length::lengthOfList(nullptr);','0'],
 ['search target','using namespace src_ll_search;Node a(3),b(4,&a);cout<<checkInList(&b,3);','1'],
 ['delete negative pos','using namespace src_ll_delete;vector<int>a{1,2,3};emit(deleteAtPos(convertArrToList(a),-1));','1 3'],
 ['delete singleton','using namespace src_ll_delete;vector<int>a{9};cout<<(deleteAtLast(convertArrToList(a))==nullptr);','1'],
 ['delete one matching value','using namespace src_ll_delete;vector<int>a{4,7,4};emit(deleteAtValue(convertArrToList(a),4));','7 4'],
 ['insert negative pos','using namespace src_ll_insert;vector<int>a{1,3};emit(insertAtPos(convertArrToList(a,2),9,-1));','1 9 3'],
 ['insert valid pos','using namespace src_ll_insert;vector<int>a{1,3};emit(insertAtPos(convertArrToList(a,2),9,1));','1 9 3'],
 ['middle even','using namespace src_ll_middle;vector<int>a{1,2,3,4};auto h=convertArrToList(a,4);cout<<bruteForce1(h)->data<<" "<<bruteForce2(h)->data<<" "<<optimal(h)->data;','3 3 3'],
 ['reverse iterative identity','using namespace src_ll_reverse;Node a(1),b(2),c(3);a.next=&b;b.next=&c;auto h=iterative(&a);emit(h);cout<<"|"<<(h==&c&&a.next==nullptr);','3 2 1|1'],
 ['reverse recursive identity','using namespace src_ll_reverse;Node a(1),b(2),c(3);a.next=&b;b.next=&c;auto h=recursive(&a);emit(h);cout<<"|"<<(h==&c&&a.next==nullptr);','3 2 1|1'],
 ['cycle self loop','using namespace src_ll_cycle;Node a(1);a.next=&a;cout<<bruteForce(&a)<<" "<<optimal(&a);','1 1'],
 ['cycle entry identity','using namespace src_ll_cycle_entry;Node a(1),b(1),c(1);a.next=&b;b.next=&c;c.next=&b;cout<<(bruteForce(&a)==&b)<<" "<<(optimal(&a)==&b);','1 1'],
 ['cycle length','using namespace src_ll_cycle_length;Node a(1),b(1),c(1);a.next=&b;b.next=&c;c.next=&b;cout<<optimal(&a);','2'],
 ['palindrome missing restore','using namespace src_ll_palindrome;Node a(1),b(2),c(2),d(1);a.next=&b;b.next=&c;c.next=&d;cout<<optimal(&a)<<"|";emit(&a);','1|1 2 2'],
 ['palindrome stack preserves','using namespace src_ll_palindrome;Node a(1),b(2),c(2),d(1);a.next=&b;b.next=&c;c.next=&d;cout<<bruteForce(&a)<<"|";emit(&a);','1|1 2 2 1'],
 ['odd even value rewrite','using namespace src_ll_odd_even;Node a(1),b(2),c(3),d(4);a.next=&b;b.next=&c;c.next=&d;auto h=bruteForce(&a);emit(h);cout<<"|"<<(a.next==&b);','1 3 2 4|1'],
 ['odd even identity','using namespace src_ll_odd_even;Node a(1),b(2),c(3),d(4);a.next=&b;b.next=&c;c.next=&d;auto h=optimal(&a);emit(h);cout<<"|"<<(a.next==&c);','1 3 2 4|1'],
 ['remove nth out of range','using namespace src_ll_remove_nth;vector<int>a{2,3};emit(optimal(convertArrToList(a,2),3));','3'],
 ['remove nth valid','using namespace src_ll_remove_nth;vector<int>a{2,3,4};emit(bruteForce(convertArrToList(a,3),2));','2 4'],
 ['delete middle two methods','using namespace src_ll_delete_middle;vector<int>a{1,2,3,4};emit(optimal1(convertArrToList(a,4)));cout<<"|";emit(optimal2(convertArrToList(a,4)));','1 2 4|1 2 4'],
 ['sort value rewrite','using namespace src_ll_sort;Node a(3),b(1),c(2);a.next=&b;b.next=&c;auto h=bruteForce(&a);emit(h);cout<<"|"<<(h==&a);','1 2 3|1'],
 ['sort relinks','using namespace src_ll_sort;Node a(3),b(1),c(2);a.next=&b;b.next=&c;auto h=optimal(&a);emit(h);cout<<"|"<<(h==&b&&b.next==&c);','1 2 3|1'],
 ['sort012 value rewrite','using namespace src_ll2_sort_012;Node a(2),b(0),c(1);a.next=&b;b.next=&c;auto h=optimal1(&a);emit(h);cout<<"|"<<(h==&a);','0 1 2|1'],
 ['sort012 pointer buckets','using namespace src_ll2_sort_012;Node a(2),b(0),c(1);a.next=&b;b.next=&c;auto h=optimal2(&a);emit(h);cout<<"|"<<(h==&b&&b.next==&c&&c.next==&a);','0 1 2|1'],
 ['intersection identity','using namespace src_ll2_intersection;Node a(1),b(2),common(7);a.next=&common;b.next=&common;cout<<(bruteForce(&a,&b)==&common)<<" "<<(optimal(&a,&b)==&common);','1 1'],
 ['add one all nines','using namespace src_ll2_add_one;vector<int>a{9,9};emit(iterative(convertArrToList(a,2)));cout<<"|";emit(recursive(convertArrToList(a,2)));','1 0 0|1 0 0'],
 ['add two mutates input','using namespace src_ll2_add_two;Node a(9),b(9),c(1);a.next=&b;auto h=optimal(&a,&c);emit(h);cout<<"|"<<(a.next==nullptr&&b.next==&a);','1 0 0|1'],
 ['reverse group leaves remainder','using namespace src_ll2_reverse_k;Node a(1),b(2),c(3);a.next=&b;b.next=&c;auto h=reverseKGroup(&a,2);emit(h);cout<<"|"<<(h==&b&&a.next==&c);','2 1 3|1'],
 ['rotate large multiple','using namespace src_ll2_rotate;Node a(1),b(2),c(3);a.next=&b;b.next=&c;auto h=optimal(&a,6);emit(h);cout<<"|"<<(h==&a);','1 2 3|1'],
 ['flatten stale next','using namespace src_ll2_flatten;Node a(5),b(2);a.next=&b;auto h=flattenOptimal(&a);emitBottom(h);cout<<"|"<<(a.next==&b);','2 5|1'],
 ['flatten copies','using namespace src_ll2_flatten;Node a(5),b(2);a.next=&b;auto h=flattenBrute(&a);emitBottom(h);cout<<"|"<<(h!=&b&&h->bottom!=&a&&a.next==&b);','2 5|1'],
 ['clone random optimal','using namespace src_ll2_clone_random;Node a(7),b(13);a.next=&b;a.random=&b;b.random=&b;auto h=copyRandomListOptimal(&a);cout<<(h!=&a&&h->next!=&b&&h->random==h->next&&h->next->random==h->next)<<" "<<(a.next==&b&&b.next==nullptr&&a.random==&b);','1 1'],
 ['clone random map','using namespace src_ll2_clone_random;Node a(7),b(13);a.next=&b;a.random=&b;b.random=&b;auto h=copyRandomListBrute(&a);cout<<(h!=&a&&h->next!=&b&&h->random==h->next&&h->next->random==h->next)<<" "<<(a.next==&b&&b.next==nullptr&&a.random==&b);','1 1'],
 ['build DLL integrity','using namespace src_ll2_array_to_dll;vector<int>a{1,2,3};emitDLL(convertArrToDLL(a,3));','1 2 3|3 2 1'],
 ['DLL deletion negative','using namespace src_ll2_dll_delete;vector<int>a{1,2,3};emitDLL(deleteAtPos(convertArrToDLL(a,3),-1));','1 3|3 1'],
 ['DLL insertion beyond end','using namespace src_ll2_dll_insert;vector<int>a{1,2};emitDLL(insertAtPos(convertArrToDLL(a,2),9,10));','1 2 9|9 2 1'],
 ['DLL reversal two methods','using namespace src_ll2_dll_reverse;vector<int>a{1,2,3};auto x=convertArrToDLL(a,3);cout<<(reverseDDL1(x)==x)<<"|";emitDLL(x);cout<<"|";auto y=convertArrToDLL(a,3);auto z=reverse(y);cout<<(z!=y)<<"|";emitDLL(z);','1|3 2 1|1 2 3|1|3 2 1|1 2 3'],
 ['DLL delete all','using namespace src_ll2_dll_delete_all;vector<int>a{2,1,2,3,2};emitDLL(optimal(convertArrToDLL(a,5),2));','1 3|3 1'],
 ['DLL two sum duplicates','using namespace src_ll2_dll_two_sum;vector<int>a{1,1,2,2,3,3};for(auto [x,y]:optimal(convertArrToDLL(a,6),4))cout<<x<<","<<y<<";";','1,3;1,3;2,2;'],
 ['DLL dedup identity','using namespace src_ll2_dll_dedup;vector<int>a{1,1,2,2};auto h=convertArrToDLL(a,4);auto r=optimal(h);cout<<(r==h)<<"|";emitDLL(r);','1|1 2|2 1']
]
for(const [label,body,expected] of cases)code+='observed('+JSON.stringify(label)+',[&](){'+body+'},'+JSON.stringify(expected)+');\n'
code+='return 0;\n}\n'
const dir=mkdtempSync(join(tmpdir(),'dsaverse-linked-original-'))
try{
 const src=join(dir,'original.cpp'),exe=join(dir,process.platform==='win32'?'original.exe':'original')
 writeFileSync(src,code)
 // Compile the actual original functions; compiler warnings are not hidden.
 execFileSync(process.env.CXX||'g++',['-std=gnu++17','-O0',src,'-o',exe],{stdio:'inherit',timeout:60000})
 const result=execFileSync(exe,[],{encoding:'utf8',timeout:15000})
 process.stdout.write(result)
 console.log('Compiled '+count+' original functions; '+cases.length+' selected defined-behavior observations passed (including documented wrong results).')
}finally{rmSync(dir,{recursive:true,force:true})}
