/** Compile exact detected source functions with GNU C++ extensions preserved.
 * Test selected defined-behavior cases, including documented incorrect results.
 * Intentionally do not execute uninitialized/out-of-bounds/overflow cases.
 */
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
const files=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/binary-search.json',import.meta.url),'utf8')).files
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
assert.equal(count,78)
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
 ['iterative target','vector<int> a{-4,0,3,9}; cout<<src_binary_search::iterative(a,4,3);','2'],
 ['recursive absent','vector<int> a{-4,0,3,9}; cout<<src_binary_search::recursive(a,0,3,8);','-1'],
 ['lower duplicate boundary','vector<int> a{1,2,2,2,4}; cout<<src_bs_lower_bound::optimal(a,5,2);','1'],
 ['upper duplicate boundary','vector<int> a{1,2,2,2,4}; src_bs_upper_bound::STL(a,5,2);','4'],
 ['lower empty','vector<int> a; cout<<src_bs_lower_bound::optimal(a,0,2);','0'],
 ['floor absent original zero sentinel','vector<int> a{2,3}; cout<<src_bs_floor::optimal(a,2,1);','0'],
 ['ceil valid negative one','vector<int> a{-3,-1,5}; cout<<src_bs_ceil::optimal(a,3,-2);','-1'],
 ['first-last partial return','vector<int> a{1,2,2,2,3}; cout<<src_bs_first_last::optimal(a,5,2);','1'],
 ['occurrence count','vector<int> a{1,2,2,2,3}; cout<<src_bs_count_occurrences::optimal(a,5,2);','3'],
 ['rotated distinct search','vector<int> a{4,5,1,2,3}; cout<<src_bs_rotated_search::optimal(a,5,2);','3'],
 ['duplicate rotated membership source attempt','vector<int> a{2,2,2}; cout<<src_bs_rotated_duplicates::optimal(a,3,1);','2'],
 ['duplicate rotated linear absent','vector<int> a{2,2,2}; cout<<src_bs_rotated_duplicates::bruteForce(a,3,1);','0'],
 ['rotated minimum half misidentified','vector<int> a{2,0,2,2,2,2}; cout<<src_bs_rotated_min::optimal1(a,6);','2'],
 ['rotated minimum early exit bug','vector<int> a{2,2,0,1,2}; cout<<src_bs_rotated_min::optimal2(a,5);','2'],
 ['duplicate-aware minimum','vector<int> a{2,0,2,2,2,2}; cout<<src_bs_rotated_min::optimalDuplicated(a,6);','0'],
 ['rotation count incorrect index','vector<int> a{4,5,1,2,3}; cout<<src_bs_rotation_count::optimal(a,5);','0'],
 ['rotation count scan','vector<int> a{4,5,1,2,3}; cout<<src_bs_rotation_count::bruteForce(a,5);','2'],
 ['singleton parity counterexample','vector<int> a{1,1,2,2,3,3,4,5,5}; cout<<src_bs_single_sorted::optimal(a,9);','-1'],
 ['singleton XOR correct','vector<int> a{1,1,2,2,3,3,4,5,5}; cout<<src_bs_single_sorted::bruteForce2(a,9);','4'],
 ['unique interior peak','vector<int> a{1,3,8,5,2}; cout<<src_bs_peak::optimal(a,5);','2'],
 ['integer sqrt zero bug','cout<<src_bs_integer_sqrt::bruteForce(0);','1'],
 ['integer sqrt 80','cout<<src_bs_integer_sqrt::optimal(80);','8'],
 ['nth root wrong return','cout<<src_bs_nth_root::optimal(27,3);','27'],
 ['nth root zero omitted','cout<<src_bs_nth_root::optimal(0,3);','-1'],
 ['nth root scan small exact','cout<<src_bs_nth_root::bruteForce(27,3);','3'],
 ['koko feasible','vector<int> a{3,6,7,11}; cout<<src_bs_koko::optimal(a,8);','4'],
 ['koko impossible brute sentinel','vector<int> a{3,6,7,11}; cout<<src_bs_koko::bruteForce(a,2);','11'],
 ['koko impossible binary sentinel','vector<int> a{3,6,7,11}; cout<<src_bs_koko::optimal(a,2);','-2147483648'],
 ['bouquets feasible','vector<int> a{1,10,3,10,2}; cout<<src_bs_bouquets::optimal(a,5,3,1);','3'],
 ['bouquets impossible','vector<int> a{1,10,3,10,2}; cout<<src_bs_bouquets::optimal(a,5,3,2);','-1'],
 ['divisor feasible small','vector<int> a{1,2,5,9}; cout<<src_bs_smallest_divisor::optimal(a,6);','5'],
 ['shipping greedy capacity','vector<int> a{1,2,3,4,5}; cout<<src_bs_ship_capacity::optimal(a,3);','6'],
 ['kth absent positive','vector<int> a{2,3,4,7,11}; cout<<src_bs_kth_missing::optimal(a,5);','9'],
 ['kth absent empty','vector<int> a; cout<<src_bs_kth_missing::optimal(a,5);','5'],
 ['aggressive cows optimum','vector<int> a{1,2,4,8,9}; cout<<src_bs_aggressive_cows::optimal(a,3);','3'],
 ['aggressive cows invalid one cow','vector<int> a{1,2,4,8,9}; cout<<src_bs_aggressive_cows::optimal(a,1);','8'],
 ['book equality bug','vector<int> a{1,1,1,1}; cout<<src_bs_book_allocation::bruteForce(a,3);','-1'],
 ['book at most groups','vector<int> a{1,1,1,1}; cout<<src_bs_book_allocation::optimal(a,3);','2'],
 ['split equality bug','vector<int> a{1,1,1,1}; cout<<src_bs_split_largest_sum::bruteForce(a,3);','-1'],
 ['split optimal','vector<int> a{1,1,1,1}; cout<<src_bs_split_largest_sum::optimal(a,3);','2'],
 ['paint equality bug','vector<int> a{1,1,1,1}; cout<<src_bs_painters_partition::bruteForce(a,3);','-1'],
 ['paint optimal','vector<int> a{1,1,1,1}; cout<<src_bs_painters_partition::optimal(a,3);','2'],
 ['median empty first vector','vector<int> a,b{2,4}; cout<<src_bs_median_two_sorted::optimal(a,b,0,2);','3'],
 ['median odd partition','vector<int> a{1,3},b{2}; cout<<src_bs_median_two_sorted::optimal(a,b,2,1);','2'],
 ['valid kth rank','vector<int> a{1,3},b{2,4}; cout<<src_bs_kth_two_sorted::optimal(a,b,2,2,3);','3'],
 ['zero kth rank sentinel','vector<int> a{1,3},b{2,4}; cout<<src_bs_kth_two_sorted::optimal(a,b,2,2,0);','-2147483648'],
 ['all zero row scan bug','vector<vector<int>> a{{0,0},{0,0}}; cout<<src_bs_row_max_ones::bruteforce(a,2,2);','0'],
 ['all zero row binary bug','vector<vector<int>> a{{0,0},{0,0}}; cout<<src_bs_row_max_ones::optimal(a,2,2);','0'],
 ['flattened index bug','vector<vector<int>> a{{1,2,3},{4,5,6}}; cout<<src_bs_matrix_search::optimal1(a,2,3,3);','0'],
 ['row then column search','vector<vector<int>> a{{1,2,3},{4,5,6}}; cout<<src_bs_matrix_search::optimal2(a,2,3,3);','1'],
 ['staircase search overlapping row ranges','vector<vector<int>> a{{1,4},{2,5}}; cout<<src_bs_matrix_search_ii::optimal(a,2,2,2);','1'],
 ['negative column helper sentinel','vector<vector<int>> a{{-3,-2},{-2,-1}}; cout<<src_bs_matrix_peak::maxElement(a,2,2,0);','-1'],
 ['positive matrix peak','vector<vector<int>> a{{1,2},{3,4}}; auto ans=src_bs_matrix_peak::optimal(a,2,2); cout<<ans[0]<<" "<<ans[1];','1 1']
]
for(const [label,body,expected] of cases)code+='observed('+JSON.stringify(label)+',[&](){'+body+'},'+JSON.stringify(expected)+');\n'
code+='return 0;\n}\n'
const dir=mkdtempSync(join(tmpdir(),'dsaverse-binary-original-'))
try{
 const src=join(dir,'original.cpp'),exe=join(dir,process.platform==='win32'?'original.exe':'original')
 writeFileSync(src,code)
 // Compile the actual original functions; compiler warnings are not hidden.
 execFileSync(process.env.CXX||'g++',['-std=gnu++17','-O0',src,'-o',exe],{stdio:'inherit',timeout:60000})
 const result=execFileSync(exe,[],{encoding:'utf8',timeout:15000})
 process.stdout.write(result)
 console.log('Compiled '+count+' original functions; '+cases.length+' selected defined-behavior observations passed (including documented wrong results).')
}finally{rmSync(dir,{recursive:true,force:true})}
