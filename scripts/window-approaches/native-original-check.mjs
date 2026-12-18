/** Compile exact detected source functions with GNU C++ extensions preserved.
 * Test selected defined-behavior cases, including documented incorrect results.
 * Intentionally do not execute uninitialized/out-of-bounds/overflow cases.
 */
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
const files=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/sliding-window.json',import.meta.url),'utf8')).files
const ns=id=>'src_'+id.replaceAll('-','_')
let count=0,demos=0
let code='#include <bits/stdc++.h>\nusing namespace std;\n'
for(const [id,file] of Object.entries(files)){
 const isDemo=file.functions.length===0;if(isDemo)demos++
 const source=(isDemo?file.code:file.code.split(/\bint main\s*\(/)[0]).replace(/^#include[^\n]*\n/gm,'')
 code+='namespace '+ns(id)+' {\n'+source+'\n}\n'
 count+=file.functions.length
}
assert.equal(count,29);assert.equal(demos,0)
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
 ['sum validity','using namespace src_window_longest_at_most_sum;vector<int>a{2,1,3,1,1};cout<<bruteForce(a,5,5)<<" "<<optimal(a,5,5);','3 3'],
 ['sum zeros and overshoot','using namespace src_window_longest_at_most_sum;vector<int>a{0,0,0},b{9};cout<<bruteForce(a,3,0)<<" "<<optimal(a,3,0)<<" "<<optimal(b,1,2);','3 3 0'],
 ['cards negative and zero','using namespace src_window_card_points;vector<int>a{-8,-2,-6};cout<<optimal(a,3,2)<<" "<<optimal(a,3,0)<<" "<<optimal(a,3,3);','-8 0 -16'],
 ['unique with stale last occurrence','using namespace src_window_unique_substring;cout<<bruteForce("abba")<<" "<<optimal("abba")<<" "<<optimal("a b a")<<" "<<optimal("");','2 2 3 0'],
 ['ones with flips','using namespace src_window_max_ones;vector<int>a{1,1,0,0,1,1,1,0};cout<<bruteForce(a,8,2)<<" "<<optimal(a,8,2)<<" "<<optimal(a,8,0);','7 7 3'],
 ['fruit expiry and negative keys','using namespace src_window_two_fruit_types;vector<int>a{1,2,1,3,3,2,2},b{-9,-9,-9},c;cout<<bruteForce(a,7)<<" "<<optimal(a,7)<<" "<<optimal(b,3)<<" "<<optimal(c,0);','4 4 3 0'],
 ['distinct letters case and zero','using namespace src_window_k_distinct_substring;cout<<bruteForce("eceba",2)<<" "<<optimal("eceba",2)<<" "<<optimal("aAaA",2)<<" "<<optimal("aaa",0);','3 3 4 0'],
 ['historical frequency algorithm','using namespace src_window_character_replacement;cout<<bruteForce("AABABBA",1)<<" "<<optimal("AABABBA",1)<<" "<<optimal("ABCD",0)<<" "<<optimal("",0);','4 4 1 0'],
 ['binary sum with zeros','using namespace src_window_binary_sum;vector<int>a{1,0,1,0,1},b{0,0,0};cout<<bruteForce(a,5,2)<<" "<<optimal(a,5,2)<<" "<<bruteForce(b,3,0)<<" "<<optimal(b,3,0);','4 4 6 6'],
 ['nice subarrays positive','using namespace src_window_nice_subarrays;vector<int>a{1,1,2,1,1},b{2,4,6};cout<<bruteForce(a,5,3)<<" "<<optimal(a,5,3)<<" "<<optimal(b,3,0);','2 2 6'],
 ['documented negative parity failure','using namespace src_window_nice_subarrays;vector<int>a{-3,2,-1};cout<<bruteForce(a,3,1)<<" "<<optimal(a,3,1);','4 0'],
 ['all letters extensions','using namespace src_window_all_three_characters;cout<<bruteForce("abcabc")<<" "<<optimal("abcabc")<<" "<<optimal("aaaa")<<" "<<optimal("");','10 10 0 0'],
 ['exact distinct and zero budget','using namespace src_window_exact_k_distinct;vector<int>a{1,2,1,2,3};cout<<bruteForce(a,5,2)<<" "<<optimal(a,2)<<" "<<optimal(a,0);','7 7 0'],
 ['minimum substring duplicates and failure','using namespace src_window_minimum_substring;cout<<bruteForce("ADOBECODEBANC","ABC")<<" "<<optimal("ADOBECODEBANC","ABC")<<" "<<optimal("aabbaa","aa")<<" ["<<optimal("xyz","zz")<<"]";','BANC BANC aa []'],
 ['minimum subsequence order and ties','using namespace src_window_minimum_subsequence;cout<<optimal("abcdebdde","bde")<<" ["<<optimal("cba","abc")<<"] "<<optimal("aaaa","aa");','bcde [] aa']
]
for(const [label,body,expected] of cases)code+='observed('+JSON.stringify(label)+',[&](){'+body+'},'+JSON.stringify(expected)+');\n'
code+='return 0;\n}\n'
const dir=mkdtempSync(join(tmpdir(),'dsaverse-window-original-'))
try{
 const src=join(dir,'original.cpp'),exe=join(dir,process.platform==='win32'?'original.exe':'original')
 writeFileSync(src,code)
 // Compile the actual original functions; compiler warnings are not hidden.
 execFileSync(process.env.CXX||'g++',['-std=gnu++17','-O0',src,'-o',exe],{stdio:'inherit',timeout:60000})
 const result=execFileSync(exe,[],{encoding:'utf8',timeout:15000})
 process.stdout.write(result)
 console.log('Compiled '+count+' original functions and '+demos+' demonstrations; '+cases.length+' selected defined-behavior observations passed (including documented wrong results).')
}finally{rmSync(dir,{recursive:true,force:true})}
