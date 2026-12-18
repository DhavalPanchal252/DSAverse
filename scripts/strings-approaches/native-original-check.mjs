/** Compile exact detected source functions with GNU C++ extensions preserved.
 * Test selected defined-behavior cases, including documented incorrect results.
 * Intentionally do not execute uninitialized/out-of-bounds/overflow cases.
 */
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
const files=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/strings.json',import.meta.url),'utf8')).files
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
assert.equal(count,20)
code+=`
template <class F> void observed(const string& label,F f,const string& expected) {
  ostringstream captured;
  auto* old=cout.rdbuf(captured.rdbuf());
  f();
  cout.rdbuf(old);
  if(captured.str()!=expected){cerr<<label<<": got ["<<captured.str()<<"] expected ["<<expected<<"]"<<endl;exit(1);}
  cout<<"PASS "<<label<<endl;
}
int main(){
`
const cases=[
 ['remove two primitives','cout<<src_strings_remove_outer_parentheses::optimal("(()())(())");','()()()'],
 ['remove returns empty for primitive pairs','cout<<src_strings_remove_outer_parentheses::optimal("()()");',''],
 ['remove empty input','cout<<src_strings_remove_outer_parentheses::optimal("");',''],
 ['reverse tokens with spaces','cout<<src_strings_reverse_words::better("  one  two three  ");','three two one'],
 ['reverse compact with spaces','cout<<src_strings_reverse_words::optimal("  one  two three  ");','three two one'],
 ['reverse all spaces','cout<<src_strings_reverse_words::optimal("   ");',''],
 ['reverse one word','cout<<src_strings_reverse_words::optimal("DSAverse");','DSAverse'],
 ['largest odd prefix','cout<<src_strings_largest_odd::optimal("35420");','35'],
 ['largest odd absent','cout<<src_strings_largest_odd::optimal("2468");',''],
 ['sorted common prefix plus mutation','vector<string> a{"flower","flow","flight"}; cout<<src_strings_common_prefix::optimal(a,3)<<"|"<<a[0];','fl|flight'],
 ['shorter last word differs before end','vector<string> a{"aaab","ab"}; cout<<src_strings_common_prefix::optimal(a,2);','a'],
 ['empty word with valid vector','vector<string> a{"abc",""}; cout<<src_strings_common_prefix::optimal(a,2);',''],
 ['isomorphic bijection','cout<<src_strings_isomorphic::optimal("egg","add");','1'],
 ['isomorphic reverse conflict','cout<<src_strings_isomorphic::optimal("ab","aa");','0'],
 ['isomorphic missing length check','cout<<src_strings_isomorphic::optimal("a","bc");','1'],
 ['isomorphic empty source nonempty target bug','cout<<src_strings_isomorphic::optimal("","a");','1'],
 ['rotation construction','cout<<src_strings_rotation::bruteForce("abcde","cdeab");','1'],
 ['rotation find matches','cout<<src_strings_rotation::optimal("abcde","cdeab");','1'],
 ['rotation absent using portable direct find expectation on this compiler','cout<<src_strings_rotation::optimal("abcde","abced");','0'],
 ['rotation brute empty incorrect','cout<<src_strings_rotation::bruteForce("","");','0'],
 ['rotation find empty','cout<<src_strings_rotation::optimal("","");','1'],
 ['anagram sort mixed ASCII','cout<<src_strings_anagram::bruteForce("A 1","1 A");','1'],
 ['anagram frequency lowercase','cout<<src_strings_anagram::optimal("listen","silent");','1'],
 ['anagram unequal counts','cout<<src_strings_anagram::optimal("aab","abb");','0'],
 ['frequency comparator equal counts','cout<<src_strings_frequency_sort::comparator({\'A\',2},{\'a\',2});','1'],
 ['frequency sort tie order','string s="A1a1"; cout<<src_strings_frequency_sort::optimal(s);','11Aa'],
 ['depth full line function','string s="1 + (2 * (3 + 4))"; cout<<src_strings_parentheses_depth::optimal(s);','2'],
 ['roman all subtractive pairs example','cout<<src_strings_roman_to_int::optimal("MCMXCIV");','1994'],
 ['roman maximum canonical','cout<<src_strings_roman_to_int::optimal("MMMCMXCIX");','3999'],
 ['atoi leading spaces and stop','cout<<src_strings_atoi::optimal("   -42xyz");','-42'],
 ['atoi sign only','cout<<src_strings_atoi::optimal(" +");','0'],
 ['atoi max safe portable','cout<<src_strings_atoi::optimal("2147483647");','2147483647'],
 ['exact k typical','cout<<src_strings_exact_k_distinct::optimal("pqpqs",2);','7'],
 ['exact k zero signed unsigned bug','cout<<src_strings_exact_k_distinct::optimal("abc",0);','-6'],
 ['atmostK negative signed unsigned result','cout<<src_strings_exact_k_distinct::atmostK("abc",-1);','6'],
 ['beauty sum','cout<<src_strings_beauty_sum::optimal("aabcb");','5'],
 ['beauty empty','cout<<src_strings_beauty_sum::optimal("");','0'],
 ['palindrome earliest tie','string s="babad"; cout<<src_strings_longest_palindrome::optimal(s);','bab'],
 ['palindrome even','string s="cbbd"; cout<<src_strings_longest_palindrome::optimal(s);','bb'],
 ['palindrome empty','string s=""; cout<<src_strings_longest_palindrome::optimal(s);',''],
 ['palindrome helper odd expansion','string s="racecar"; cout<<src_strings_longest_palindrome::helper(s,3,3);','7']
]
for(const [label,body,expected] of cases)code+='observed('+JSON.stringify(label)+',[&](){'+body+'},'+JSON.stringify(expected)+');\n'
code+='return 0;\n}\n'
const dir=mkdtempSync(join(tmpdir(),'dsaverse-strings-original-'))
try{
 const src=join(dir,'original.cpp'),exe=join(dir,process.platform==='win32'?'original.exe':'original')
 writeFileSync(src,code)
 // Compile the actual original functions; compiler warnings are not hidden.
 execFileSync(process.env.CXX||'g++',['-std=gnu++17','-O0',src,'-o',exe],{stdio:'inherit',timeout:60000})
 const result=execFileSync(exe,[],{encoding:'utf8',timeout:15000})
 process.stdout.write(result)
 console.log('Compiled '+count+' original functions; '+cases.length+' selected defined-behavior observations passed (including documented wrong results).')
}finally{rmSync(dir,{recursive:true,force:true})}
