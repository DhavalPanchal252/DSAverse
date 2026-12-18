/** Compile exact detected source functions with GNU C++ extensions preserved.
 * Test selected defined-behavior cases, including documented incorrect results.
 * Intentionally do not execute uninitialized/out-of-bounds/overflow cases.
 */
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
const files=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/bst.json',import.meta.url),'utf8')).files
const ns=id=>'src_'+id.replaceAll('-','_')
let count=0,demos=0
let code='#include <bits/stdc++.h>\nusing namespace std;\n'
for(const [id,file] of Object.entries(files)){
 const isDemo=file.functions.length===0;if(isDemo)demos++
 const source=(isDemo?file.code:file.code.split(/\bint main\s*\(/)[0]).replace(/^#include[^\n]*\n/gm,'')
 code+='namespace '+ns(id)+' {\n'+source+'\n}\n'
 count+=file.functions.length
}
assert.equal(count,34);assert.equal(demos,0)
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
void emitGroups(const vector<vector<int>>& v){for(size_t i=0;i<v.size();i++){if(i)cout<<"|";emit(v[i]);}}
template<class T> T* make(vector<optional<int>> a){if(a.empty()||!a[0])return nullptr;T* r=new T(*a[0]);vector<T*> q{r};size_t j=1;for(size_t i=0;i<q.size()&&j<a.size();i++){if(a[j]){q[i]->left=new T(*a[j]);q.push_back(q[i]->left);}j++;if(j<a.size()&&a[j]){q[i]->right=new T(*a[j]);q.push_back(q[i]->right);}j++;}return r;}
template<class T> void clean(T* r){if(!r)return;clean(r->left);clean(r->right);delete r;}
template<class T> string shape(T* r){if(!r)return "EMPTY";vector<T*> q{r};vector<string> t;for(size_t i=0;i<q.size();i++){auto p=q[i];if(!p){t.push_back("null");continue;}t.push_back(to_string(p->data));q.push_back(p->left);q.push_back(p->right);}while(t.back()=="null")t.pop_back();string s;for(auto& x:t){if(!s.empty())s+=" ";s+=x;}return s;}
template<class T> void flattened(T* r){while(r){assert(!r->left);cout<<r->data;if(r->right)cout<<" ";r=r->right;}}
int main(){
static_assert(sizeof(int)==4 && CHAR_BIT==8, "Requires 32-bit int");
`
const cases=[
 [
  "search contains extrema functions",
  "using namespace src_bst_search;auto r=make<Node>({8,4,12,2,6,10,14});cout<<findMin(r)<<\" \"<<findMax(r);clean(r);",
  "2 14"
 ],
 [
  "min_max contains extrema functions",
  "using namespace src_bst_min_max;auto r=make<Node>({8,4,12,2,6,10,14});cout<<findMin(r)<<\" \"<<findMax(r);clean(r);",
  "2 14"
 ],
 [
  "signed-key extrema",
  "using namespace src_bst_min_max;auto r=make<Node>({0,INT_MIN,INT_MAX});cout<<findMin(r)<<\" \"<<findMax(r);clean(r);",
  "-2147483648 2147483647"
 ],
 [
  "floor exact, gap and absent",
  "using namespace src_bst_floor;auto r=make<Node>({8,4,12,2,6,10,14});cout<<findMaxFork(r,8)<<\" \"<<findMaxFork(r,11)<<\" \"<<findMaxFork(r,1);clean(r);",
  "8 10 -1"
 ],
 [
  "floor -1 ambiguity",
  "using namespace src_bst_floor;auto r=make<Node>({-1});cout<<findMaxFork(r,-1)<<\" \"<<findMaxFork(r,-2)<<\" \"<<findMaxFork(nullptr,1);clean(r);",
  "-1 -1 -1"
 ],
 [
  "ceil exact, gap and absent",
  "using namespace src_bst_ceil;auto r=make<Node>({8,4,12,2,6,10,14});cout<<findCeil(r,8)<<\" \"<<findCeil(r,11)<<\" \"<<findCeil(r,15);clean(r);",
  "8 12 -1"
 ],
 [
  "ceil -1 ambiguity",
  "using namespace src_bst_ceil;auto r=make<Node>({-1});cout<<findCeil(r,-1)<<\" \"<<findCeil(r,0)<<\" \"<<findCeil(nullptr,0);clean(r);",
  "-1 -1 -1"
 ],
 [
  "insertion root and duplicate creates new node",
  "using namespace src_bst_insert;auto r=insertIntoBST(nullptr,8);r=insertIntoBST(r,4);r=insertIntoBST(r,12);r=insertIntoBST(r,4);cout<<shape(r)<<\"|\";inorder(r);clean(r);",
  "8 4 12 4|4 4 8 12 "
 ],
 [
  "new key right child of left subtree",
  "using namespace src_bst_insert;auto r=make<Node>({8,4,12,2,6,10,14});r=insertIntoBST(r,7);cout<<shape(r);clean(r);",
  "8 4 12 2 6 10 14 null null null 7"
 ],
 [
  "two-child root removal, then missing, then leaf",
  "using namespace src_bst_delete;auto r=make<Node>({8,4,12,2,6,10,14});r=deleteNode(r,8);cout<<shape(r)<<\"|\";r=deleteNode(r,99);r=deleteNode(r,2);inorder(r);clean(r);",
  "10 4 12 2 6 null 14|4 6 10 12 14 "
 ],
 [
  "single-child and empty root deletion",
  "using namespace src_bst_delete;auto r=make<Node>({5,nullopt,8});r=deleteNode(r,5);cout<<shape(r)<<\"|\";r=deleteNode(r,8);cout<<shape(r)<<\"|\"<<shape(deleteNode(r,0));",
  "8|EMPTY|EMPTY"
 ],
 [
  "rank comparisons and Morris restoration",
  "using namespace src_bst_kth_smallest;auto r=make<Node>({8,4,12,2,6,10,14});for(int k:{1,3,7,8,0})cout<<kthSmallestRecursive(r,k)<<\":\"<<kthSmallestMorris(r,k)<<\" \";cout<<\"|\"<<shape(r);clean(r);",
  "2:2 6:6 14:14 -1:-1 -1:-1 |8 4 12 2 6 10 14"
 ],
 [
  "recursive rank continues after hit",
  "using namespace src_bst_kth_smallest;auto r=make<Node>({8,4,12,2,6,10,14});int k=1,ans=-1;helper(r,k,ans);cout<<ans<<\" \"<<k;clean(r);",
  "2 -6"
 ],
 [
  "valid -1 equals absent sentinel",
  "using namespace src_bst_kth_smallest;auto r=make<Node>({-1});cout<<kthSmallestRecursive(r,1)<<\" \"<<kthSmallestMorris(r,2);clean(r);",
  "-1 -1"
 ],
 [
  "count and reverse variants",
  "using namespace src_bst_kth_largest;auto r=make<Node>({8,4,12,2,6,10,14});for(int k:{1,3,7,8,0})cout<<kthLargest_Method1(r,k)<<\":\"<<kthLargest_Method2(r,k)<<\" \";clean(r);",
  "14:14 10:10 2:2 -1:-1 -1:-1 "
 ],
 [
  "reverse rank continues after hit",
  "using namespace src_bst_kth_largest;auto r=make<Node>({8,4,12,2,6,10,14});int k=1,ans=-1;reverseInorder(r,k,ans);cout<<ans<<\" \"<<k;clean(r);",
  "14 -6"
 ],
 [
  "exclusive wide bounds and ancestor violation",
  "using namespace src_bst_validate;auto a=make<Node>({0,INT_MIN,INT_MAX}),b=make<Node>({5,3,7,nullopt,6}),c=make<Node>({5,5});cout<<isValidBST(a)<<\" \"<<isValidBST(b)<<\" \"<<isValidBST(c)<<\" \"<<isValidBST(nullptr);clean(a);clean(b);clean(c);",
  "1 0 0 1"
 ],
 [
  "recursive and iterative split; missing target not validated",
  "using namespace src_bst_lca;auto r=make<Node>({8,4,12,2,6,10,14});Node missing(5);cout<<LCA_Recursive(r,r->left->left,r->left->right)->data<<\" \"<<LCA_Iterative(r,r->left->left,r->left->right)->data<<\"|\"<<LCA_Recursive(r,r->left->left,&missing)->data<<\" \"<<LCA_Iterative(r,r->left->left,&missing)->data;clean(r);",
  "4 4|4 4"
 ],
 [
  "both constructions with extreme values",
  "using namespace src_bst_from_preorder;vector<int>a{0,INT_MIN,INT_MAX};auto r=bstFromPreorder_Method1(a),s=bstFromPreorder_Method2(a);cout<<shape(r)<<\"|\"<<shape(s)<<\"|\";inorderTraversal(s);clean(r);clean(s);",
  "0 -2147483648 2147483647|0 -2147483648 2147483647|-2147483648 0 2147483647 "
 ],
 [
  "upper-bound method does not validate invalid preorder",
  "using namespace src_bst_from_preorder;vector<int>a{8,10,5};auto r=bstFromPreorder_Method1(a);cout<<shape(r);clean(r);",
  "8 null 10 5"
 ],
 [
  "shape not inferred from sorted sequence alone",
  "using namespace src_bst_from_preorder;vector<int>a{8,5,1,7,10,12};auto r=bstFromPreorder_Method1(a),s=bstFromPreorder_Method2(a);cout<<shape(r)<<\"|\"<<shape(s);clean(r);clean(s);",
  "8 5 10 1 7 null 12|8 5 10 1 7 null 12"
 ],
 [
  "strict neighbors present and absent",
  "using namespace src_bst_predecessor_successor;auto r=make<Node>({8,4,12,2,6,10,14});for(int k:{8,5,1,15}){emit(succPredBST(r,k));cout<<\"|\";}clean(r);",
  "6 10|4 6|-1 2|14 -1|"
 ],
 [
  "valid -1 and absent ambiguity",
  "using namespace src_bst_predecessor_successor;auto r=make<Node>({-1});emit(succPredBST(r,-2));cout<<\"|\";emit(succPredBST(r,-1));clean(r);",
  "-1 -1|-1 -1"
 ],
 [
  "pair distinct and no self reuse",
  "using namespace src_bst_two_sum;auto r=make<Node>({8,4,12,2,6,10,14});cout<<findTarget(r,16)<<\" \"<<findTarget(r,27);clean(r);auto s=make<Node>({-1});cout<<\" \"<<findTarget(s,-2);clean(s);",
  "1 0 0"
 ],
 [
  "negative pair and wide-valued safe sum",
  "using namespace src_bst_two_sum;auto r=make<Node>({0,INT_MIN,INT_MAX});cout<<findTarget(r,-1);clean(r);",
  "1"
 ],
 [
  "adjacent and nonadjacent inversions, repeated invocation",
  "using namespace src_bst_recover;auto r=make<Node>({3,1,4,nullopt,nullopt,2});recoverTree(r);cout<<shape(r)<<\"|\";auto s=make<Node>({8,4,12,14,6,10,2});recoverTree(s);cout<<shape(s)<<\"|\";inorderTraversal(s);clean(r);clean(s);",
  "2 1 4 null null 3|8 4 12 2 6 10 14|2 4 6 8 10 12 14 "
 ],
 [
  "already valid with INT_MIN",
  "using namespace src_bst_recover;auto r=make<Node>({0,INT_MIN,INT_MAX});recoverTree(r);cout<<shape(r);clean(r);",
  "0 -2147483648 2147483647"
 ]
]
for(const [label,body,expected] of cases)code+='observed('+JSON.stringify(label)+',[&](){'+body+'},'+JSON.stringify(expected)+');\n'
code+='return 0;\n}\n'
const dir=mkdtempSync(join(tmpdir(),'dsaverse-bst-original-'))
try{
 const src=join(dir,'original.cpp'),exe=join(dir,process.platform==='win32'?'original.exe':'original')
 writeFileSync(src,code)
 // Compile the actual original functions; compiler warnings are not hidden.
 execFileSync(process.env.CXX||'g++',['-std=gnu++17','-O0',src,'-o',exe],{stdio:'inherit',timeout:60000})
 const result=execFileSync(exe,[],{encoding:'utf8',timeout:15000})
 process.stdout.write(result)
 console.log('Compiled '+count+' original functions and '+demos+' demonstrations; '+cases.length+' selected defined-behavior observations passed (including documented wrong results).')
}finally{rmSync(dir,{recursive:true,force:true})}
