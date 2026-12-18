/** Compile exact detected source functions with GNU C++ extensions preserved.
 * Test selected defined-behavior cases, including documented incorrect results.
 * Intentionally do not execute uninitialized/out-of-bounds/overflow cases.
 */
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
const files=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/binary-trees.json',import.meta.url),'utf8')).files
const ns=id=>'src_'+id.replaceAll('-','_')
let count=0,demos=0
let code='#include <bits/stdc++.h>\nusing namespace std;\n'
for(const [id,file] of Object.entries(files)){
 const isDemo=file.functions.length===0;if(isDemo)demos++
 const source=(isDemo?file.code:file.code.split(/\bint main\s*\(/)[0]).replace(/^#include[^\n]*\n/gm,'')
 code+='namespace '+ns(id)+' {\n'+source+'\n}\n'
 count+=file.functions.length
}
assert.equal(count,71);assert.equal(demos,0)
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
  "fixed demonstration",
  "using namespace src_bt_create_tree;auto r=createBinaryTree();cout<<shape(r);clean(r);",
  "1 2 3 null null 4"
 ],
 [
  "recursive orders",
  "using namespace src_bt_recursive_orders;auto r=make<Node>({1,2,3,4,5,6,7});emit(preorderTraversal(r));cout<<\"|\";emit(inorderTraversal(r));cout<<\"|\";emit(postorderTraversal(r));clean(r);",
  "1 2 4 5 3 6 7|4 2 5 1 6 3 7|4 5 2 6 7 3 1"
 ],
 [
  "all orders",
  "using namespace src_bt_all_orders_one_stack;auto r=make<Node>({1,2,3,4,5,6,7});emitGroups(preInPostTraversal(r));clean(r);",
  "1 2 4 5 3 6 7|4 2 5 1 6 3 7|4 5 2 6 7 3 1"
 ],
 [
  "levels",
  "using namespace src_bt_level_order;auto r=make<Node>({1,2,3,4,5,6,7});emitGroups(levelOrder(r));clean(r);",
  "1|2 3|4 5 6 7"
 ],
 [
  "iterative_preorder",
  "using namespace src_bt_iterative_preorder;auto r=make<Node>({1,2,3,4,5,6,7});emit(preorder(r));clean(r);",
  "1 2 4 5 3 6 7"
 ],
 [
  "iterative_inorder",
  "using namespace src_bt_iterative_inorder;auto r=make<Node>({1,2,3,4,5,6,7});emit(inorder(r));clean(r);",
  "4 2 5 1 6 3 7"
 ],
 [
  "iterative_postorder_two_stacks",
  "using namespace src_bt_iterative_postorder_two_stacks;auto r=make<Node>({1,2,3,4,5,6,7});emit(postorder(r));clean(r);",
  "4 5 2 6 7 3 1"
 ],
 [
  "iterative_postorder_one_stack",
  "using namespace src_bt_iterative_postorder_one_stack;auto r=make<Node>({1,2,3,4,5,6,7});emit(postorder(r));clean(r);",
  "4 5 2 6 7 3 1"
 ],
 [
  "top_view",
  "using namespace src_bt_top_view;auto r=make<Node>({1,2,3,4,5,6,7});emit(topView(r));clean(r);",
  "4 2 1 3 7"
 ],
 [
  "bottom_view",
  "using namespace src_bt_bottom_view;auto r=make<Node>({1,2,3,4,5,6,7});emit(bottomView(r));clean(r);",
  "4 2 6 3 7"
 ],
 [
  "morris_inorder",
  "using namespace src_bt_morris_inorder;auto r=make<Node>({1,2,3,4,5,6,7});emit(inorderTraversal(r));cout<<\"|\"<<shape(r);clean(r);",
  "4 2 5 1 6 3 7|1 2 3 4 5 6 7"
 ],
 [
  "morris_preorder",
  "using namespace src_bt_morris_preorder;auto r=make<Node>({1,2,3,4,5,6,7});emit(preorderTraversal(r));cout<<\"|\"<<shape(r);clean(r);",
  "1 2 4 5 3 6 7|1 2 3 4 5 6 7"
 ],
 [
  "depth",
  "using namespace src_bt_maximum_depth;auto r=make<Node>({1,2,nullopt,3});cout<<maxDepth(r)<<\" \"<<maxDepth(nullptr);clean(r);",
  "3 0"
 ],
 [
  "balance",
  "using namespace src_bt_balanced;auto r=make<Node>({1,2,nullopt,3});cout<<isBalanced(r)<<\" \"<<isBalanced(nullptr);clean(r);",
  "0 1"
 ],
 [
  "diameter edges",
  "using namespace src_bt_diameter;auto r=make<Node>({1,2,3,4,5,6,7});cout<<diameterOfBinaryTree(r);clean(r);",
  "4"
 ],
 [
  "negative path and empty sentinel",
  "using namespace src_bt_max_path_sum;auto r=make<Node>({-3,-2,-8});cout<<maxPathSum(r)<<\" \"<<maxPathSum(nullptr);clean(r);",
  "-2 -2147483648"
 ],
 [
  "identical shape",
  "using namespace src_bt_identical;auto r=make<Node>({1,1}),s=make<Node>({1,nullopt,1});cout<<isSameTree(r,r)<<\" \"<<isSameTree(r,s);clean(r);clean(s);",
  "1 0"
 ],
 [
  "zigzag variants",
  "using namespace src_bt_zigzag;auto r=make<Node>({1,2,3,4,5,6,7});emitGroups(zigzagLevelOrder1(r));cout<<\"/\";emitGroups(zigzagLevelOrder(r));clean(r);",
  "1|3 2|4 5 6 7/1|3 2|4 5 6 7"
 ],
 [
  "boundary class",
  "using namespace src_bt_boundary;auto r=make<Node>({1,2,3,4,5,6,7});Solution s;emit(s.boundaryTraversal(r));clean(r);",
  "1 2 4 5 6 7 3"
 ],
 [
  "vertical tie sorting",
  "using namespace src_bt_vertical_order;auto r=make<Node>({1,2,3,nullopt,9,4});emitGroups(verticalTraversal(r));clean(r);",
  "2|1 4 9|3"
 ],
 [
  "right side both",
  "using namespace src_bt_right_view;auto r=make<Node>({1,2,3,4});emit(rightSideViewDFS(r));cout<<\"|\";emit(rightSideViewBFS(r));clean(r);",
  "1 3 4|1 3 4"
 ],
 [
  "mirror",
  "using namespace src_bt_symmetric;auto r=make<Node>({1,2,2,3,4,4,3});cout<<isSymmetric(r);clean(r);",
  "1"
 ],
 [
  "root paths",
  "using namespace src_bt_root_leaf_paths;auto r=make<Node>({1,2,3,4,5});emitGroups(Paths(r));clean(r);",
  "1 2 4|1 2 5|1 3"
 ],
 [
  "LCA identity and missing target",
  "using namespace src_bt_lca;auto r=make<Node>({1,2,2,4,5});Node absent(9);cout<<lowestCommonAncestor(r,r->left,r->right)->data<<\" \"<<lowestCommonAncestor(r,r->left,&absent)->data;clean(r);",
  "1 2"
 ],
 [
  "gap width",
  "using namespace src_bt_max_width;auto r=make<Node>({1,2,3,4,nullopt,nullopt,7});cout<<maxWidth(r);clean(r);",
  "4"
 ],
 [
  "children sum",
  "using namespace src_bt_children_sum;auto r=make<Node>({10,8,2,3,5,nullopt,2});cout<<isSumProperty(r);clean(r);",
  "1"
 ],
 [
  "mutation",
  "using namespace src_bt_convert_children_sum;auto r=make<Node>({10,2,3});changeTree(r);inorder(r);clean(r);",
  "10 20 10 "
 ],
 [
  "distance identity",
  "using namespace src_bt_distance_k;auto r=make<Node>({1,2,2,4,5,6,7});emit(distanceK(r,r->left,1));clean(r);",
  "4 5 1"
 ],
 [
  "spread last duplicate value",
  "using namespace src_bt_spread_time;auto r=make<Node>({1,2,2,nullopt,nullopt,nullopt,9});cout<<amountOfTime(r,2);clean(r);",
  "2"
 ],
 [
  "complete count",
  "using namespace src_bt_complete_count;auto r=make<Node>({1,2,3,4,5,6});cout<<countNodes(r);clean(r);",
  "6"
 ],
 [
  "pre/in reconstruction",
  "using namespace src_bt_build_pre_in;vector<int> p{3,9,20,15,7},i{9,3,15,20,7};auto r=buildTree(p,i);cout<<shape(r)<<\"|\";inorderTraversal(r);clean(r);",
  "3 9 20 null null 15 7|9 3 15 20 7 "
 ],
 [
  "in/post reconstruction",
  "using namespace src_bt_build_in_post;vector<int> i{9,3,15,20,7},p{9,15,7,20,3};auto r=buildTree(i,p);cout<<shape(r)<<\"|\";preorderTraversal(r);clean(r);",
  "3 9 20 null null 15 7|3 9 20 15 7 "
 ],
 [
  "DFS codec original delimiters",
  "using namespace src_bt_dfs_codec;auto r=make<Node>({1,nullopt,-1});Codec c;auto s=c.serialize(r);auto d=c.deserialize(s);cout<<s<<\"|\"<<shape(d)<<\"|\"<<c.serialize(nullptr)<<\"|\";preorder(d);clean(r);clean(d);",
  "1 # -1 # # |1 null -1|# |1 -1 "
 ],
 [
  "BFS codec original delimiters",
  "using namespace src_bt_bfs_codec;auto r=make<Node>({1,nullopt,-1});Codec c;auto s=c.serialize(r);auto d=c.deserialize(s);cout<<s<<\"|\"<<shape(d)<<\"|\"<<c.serialize(nullptr)<<\"|\";levelOrder(d);clean(r);clean(d);",
  "1,#,-1,#,#,|1 null -1||1 -1 "
 ],
 [
  "flatten both permanently",
  "using namespace src_bt_flatten;auto r=make<Node>({1,2,5,3,4,nullopt,6}),s=make<Node>({1,2,5,3,4,nullopt,6});flattenRecursive(r);flattenMorris(s);flattened(r);cout<<\"|\";flattened(s);clean(r);clean(s);",
  "1 2 3 4 5 6|1 2 3 4 5 6"
 ]
]
for(const [label,body,expected] of cases)code+='observed('+JSON.stringify(label)+',[&](){'+body+'},'+JSON.stringify(expected)+');\n'
code+='return 0;\n}\n'
const dir=mkdtempSync(join(tmpdir(),'dsaverse-tree-original-'))
try{
 const src=join(dir,'original.cpp'),exe=join(dir,process.platform==='win32'?'original.exe':'original')
 writeFileSync(src,code)
 // Compile the actual original functions; compiler warnings are not hidden.
 execFileSync(process.env.CXX||'g++',['-std=gnu++17','-O0',src,'-o',exe],{stdio:'inherit',timeout:60000})
 const result=execFileSync(exe,[],{encoding:'utf8',timeout:15000})
 process.stdout.write(result)
 console.log('Compiled '+count+' original functions and '+demos+' demonstrations; '+cases.length+' selected defined-behavior observations passed (including documented wrong results).')
}finally{rmSync(dir,{recursive:true,force:true})}
