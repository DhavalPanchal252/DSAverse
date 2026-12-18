/** Compile exact detected source functions with GNU C++ extensions preserved.
 * Test selected defined-behavior cases, including documented incorrect results.
 * Intentionally do not execute uninitialized/out-of-bounds/overflow cases.
 */
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
const files=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/arrays.json',import.meta.url),'utf8')).files
const ns=id=>'src_'+id.replaceAll('-','_')
let count=0
let code='#include <bits/stdc++.h>\nusing namespace std;\n'
for(const [id,file] of Object.entries(files)){
 if(!file.code)continue
 const lines=file.code.split('\n')
 code+='namespace '+ns(id)+' {\n'
 for(const f of file.functions){code+=lines.slice(f.start-1,f.end).join('\n')+'\n';count++}
 code+='}\n'
}
assert.equal(count,98)
code+=`
template <class F> void observed(const string& label,F f,const string& expected) {
  ostringstream captured;
  auto* old=cout.rdbuf(captured.rdbuf());
  f();
  cout.rdbuf(old);
  istringstream x(captured.str()), y(expected);
  vector<string> a,b;
  for(string t;x>>t;)a.push_back(t);
  for(string t;y>>t;)b.push_back(t);
  if(a!=b){cerr<<label<<": got ["<<captured.str()<<"] expected ["<<expected<<"]"<<endl;exit(1);}
  cout<<"PASS "<<label<<endl;
}
int main(){
`
const cases=[
 ['two-sum hash stores indices','vector<int> a{2,7,11,15}; src_two_sum::better(a,4,9);','Yes 0 1'],
 ['largest negative','int a[]{-9,-2,-7}; cout<<src_largest_element::largest(a,3);','-2'],
 ['linear source early return','vector<int> a{1,2}; cout<<src_linear_search::linerS(a,2,2);','0'],
 ['right rotate buffer','int a[]{1,2,3,4,5}; src_arrays_rotate_left_d::bruteForce(a,5,2);','4 5 1 2 3'],
 ['right rotate reversal','int a[]{1,2,3,4,5}; src_arrays_rotate_left_d::optimal(a,5,2);','4 5 1 2 3'],
 ['all-zero streak bug','vector<int> a{0,0,0}; cout<<src_arrays_consecutive_ones::maxConsOnes(a,3);','-2147483648'],
 ['prefix map longest sum','vector<int> a{3,-2,4,0}; src_arrays_longest_subarray_sum::better(a,4,5);','4'],
 ['sliding signed counterexample','vector<int> a{3,-2}; src_arrays_longest_subarray_sum::optimal(a,2,1);','0'],
 ['majority threshold bug','vector<int> a{1,2,3}; src_arrays_majority_half::bruteForce(a,3);','1'],
 ['stable unequal signs','vector<int> a{-1,0,-2,-3,2}; src_arrays_alternate_general::bruteForce(a,5);','0 -1 2 -2 -3'],
 ['library next permutation','vector<int> a{1,3,2}; src_arrays_next_permutation::bruteForce(a,3);','2 1 3'],
 ['strict array leaders','vector<int> a{16,17,4,3,5,2}; src_arrays_leaders::optimal(a,6);','17 5 2'],
 ['longest sequence helper','vector<int> a{100,4,200,1,3,2}; src_arrays_longest_consecutive::bruteForce(a,6);','4'],
 ['empty consecutive sequence bug','vector<int> a; src_arrays_longest_consecutive::optimal(a,0);','1'],
 ['sentinel collision','vector<vector<int>> a{{-1,2}}; src_arrays_matrix_zeroes::bruteForce(a,1,2);','0 2'],
 ['border marker matrix','vector<vector<int>> a{{1,0},{3,4}}; src_arrays_matrix_zeroes::optimal(a,2,2);','0 0 3 0'],
 ['clockwise skipped last row','vector<vector<int>> a{{1,2},{3,4}}; src_arrays_rotate_matrix::optimal(a,2,2);','3 1 2 4'],
 ['clockwise full buffer','vector<vector<int>> a{{1,2},{3,4}}; src_arrays_rotate_matrix::bruteForce(a,2,2);','3 1 4 2'],
 ['rectangular spiral','vector<vector<int>> a{{1,2,3},{4,5,6}}; src_arrays_spiral_matrix::optimal(a,2,3);','1 2 3 6 5 4'],
 ['prefix sum frequencies','vector<int> a{1,-1,1}; src_arrays_count_subarrays_sum::optimal(a,3,1);','3'],
 ['prefix xor frequencies','vector<int> a{4,2,2,6,4}; src_arrays_count_xor_k::optimal(a,5,6);','4'],
 ['Pascal single row distinct subproblem','src_arrays_pascal_triangle::approach2(4);','1 3 3 1'],
 ['Pascal single coefficient','src_arrays_pascal_triangle::approach3(5,3);','6'],
 ['three sum omitted last element','vector<int> a{-1,0,1}; src_arrays_three_sum::better(a,3);',''],
 ['three sum sorted pointers','vector<int> a{-1,0,1}; src_arrays_three_sum::optimal(a,3);','-1 0 1'],
 ['four sum sorted pointers','vector<int> a{-2,-1,0,0,1,2}; src_arrays_four_sum::optimal(a,6,0);','-2 -1 1 2 -2 0 0 2 -1 0 0 1'],
 ['zero sum earliest prefix','vector<int> a{1,-1,2,-2,3}; src_arrays_longest_zero_sum::optimal(a,5);','4'],
 ['nested merge across gaps','vector<vector<int>> a{{1,2},{3,4},{3,5}}; src_arrays_merge_intervals::bruteForce(a,3);','1 2 3 5'],
 ['merge with total capacity contract','vector<int> a{1,3,0,0},b{2,4}; src_arrays_merge_sorted_buffer::optimal(a,b,4,2);','1 2 3 4'],
 ['repeat missing algebra safe size','vector<int> a{1,2,2,4}; src_arrays_repeating_missing::optimal(a,4);','2 3'],
 ['inversions merge helper','vector<int> a{2,4,1,3,5}; cout<<src_arrays_count_inversions::optimal(a,0,4);','3'],
 ['reverse pairs sorted scan','vector<int> a{1,3,2,3,1}; cout<<src_arrays_reverse_pairs::optimal(a,0,4);','2'],
 ['max product signed and zero','vector<int> a{-2,3,-4,0}; src_arrays_max_product_subarray::optimal(a,4);','24']
]
for(const [label,body,expected] of cases)code+='observed('+JSON.stringify(label)+',[&](){'+body+'},'+JSON.stringify(expected)+');\n'
code+='return 0;\n}\n'
const dir=mkdtempSync(join(tmpdir(),'dsaverse-array-original-'))
try{
 const src=join(dir,'original.cpp'),exe=join(dir,process.platform==='win32'?'original.exe':'original')
 writeFileSync(src,code)
 // Original code contains a variable-length array extension, intentionally unmodified.
 execFileSync(process.env.CXX||'g++',['-std=gnu++17','-O0',src,'-o',exe],{stdio:'inherit',timeout:60000})
 const result=execFileSync(exe,[],{encoding:'utf8',timeout:15000})
 process.stdout.write(result)
 console.log('Compiled '+count+' original functions; '+cases.length+' selected defined-behavior observations passed (including documented wrong results).')
}finally{rmSync(dir,{recursive:true,force:true})}
