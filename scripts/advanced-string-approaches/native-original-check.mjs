/** Compile exact detected source functions with GNU C++ extensions preserved.
 * Test selected defined-behavior cases, including documented incorrect results.
 * Intentionally do not execute uninitialized/out-of-bounds/overflow cases.
 */
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
const files=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/advanced-strings.json',import.meta.url),'utf8')).files
const ns=id=>'src_'+id.replaceAll('-','_')
let count=0
let code='#include <bits/stdc++.h>\nusing namespace std;\n'
for(const [id,file] of Object.entries(files)){
 if(!file.code)continue
 const lines=file.code.split('\n')
 code+='namespace '+ns(id)+' {\n'
 // Original hash constants are file-scope dependencies; retain their exact declarations.
 for(const line of lines.filter(x=>/^const (?:long long|int) (?:MOD|p)\s*=/.test(x)))code+=line+'\n'
 for(const f of file.functions){code+=lines.slice(f.start-1,f.end).join('\n')+'\n';count++}
 code+='}\n'
}
assert.equal(count,43)
code+=`
template <class F> void observed(const string& label,F f,const string& expected) {
  ostringstream captured;
  auto* old=cout.rdbuf(captured.rdbuf());
  f();
  cout.rdbuf(old);
  if(captured.str()!=expected){cerr<<label<<": got ["<<captured.str()<<"] expected ["<<expected<<"]"<<endl;exit(1);}
  cout<<"PASS "<<label<<endl;
}
void emit(const vector<int>& v) { for(size_t i=0;i<v.size();++i){if(i)cout<<" "; cout<<v[i];} }
int main(){
`
const cases=[
 ['stack unmatched','cout<<src_astr_min_parentheses_add::minAddToMakeValidStack("()))((");','4'],
 ['counter unmatched','cout<<src_astr_min_parentheses_add::minAddToMakeValidOptimized("()))((");','4'],
 ['counter empty','cout<<src_astr_min_parentheses_add::minAddToMakeValidOptimized("");','0'],
 ['stack balanced','cout<<src_astr_min_parentheses_add::minAddToMakeValidStack("(()())");','0'],
 ['recursive count and say','cout<<src_astr_count_and_say::countAndSayRecursive(5);','111221'],
 ['iterative count and say','cout<<src_astr_count_and_say::countAndSayIterative(5);','111221'],
 ['recursive base','cout<<src_astr_count_and_say::countAndSayRecursive(1);','1'],
 ['iterative out-of-contract zero','cout<<src_astr_count_and_say::countAndSayIterative(0);','1'],
 ['whole polynomial hash','cout<<src_astr_substring_hash::computeHash("abc");','2946'],
 ['real hash collision pair','cout<<src_astr_substring_hash::computeHash("vemtjico")<<" "<<src_astr_substring_hash::computeHash("fmrvwwxk");','619225862 619225862'],
 ['substring equality alignment','using namespace src_astr_substring_hash; string s="abccbaabc"; auto p=buildPower(s.size()); auto h=buildPrefixHash(s,p); cout<<isEqual(0,2,6,8,h,p);','1'],
 ['substring unequal lengths','using namespace src_astr_substring_hash; string s="abccbaabc"; auto p=buildPower(s.size()); auto h=buildPrefixHash(s,p); cout<<isEqual(0,2,6,7,h,p);','0'],
 ['substring collision false positive','using namespace src_astr_substring_hash; string s="vemtjicofmrvwwxk"; auto p=buildPower(s.size()); auto h=buildPrefixHash(s,p); cout<<isEqual(0,7,8,15,h,p);','1'],
 ['rabin karp overlaps','string t="aaaa",p="aa"; emit(src_astr_rabin_karp::search(p,t));','0 1 2'],
 ['rabin karp pattern too long','string t="a",p="abc"; emit(src_astr_rabin_karp::search(p,t));',''],
 ['rabin karp collision false positive','string t="vemtjico",p="fmrvwwxk"; emit(src_astr_rabin_karp::search(p,t));','0'],
 ['longest duplicate banana','cout<<src_astr_longest_duplicate_substring::longestDupSubstring("banana");','ana'],
 ['longest duplicate absent','cout<<src_astr_longest_duplicate_substring::longestDupSubstring("abcd");',''],
 ['longest duplicate overlapping','cout<<src_astr_longest_duplicate_substring::longestDupSubstring("aaaa");','aaa'],
 ['longest duplicate tie violation','cout<<src_astr_longest_duplicate_substring::longestDupSubstring("cdcdabab");','cd'],
 ['longest duplicate hash collision verified','cout<<src_astr_longest_duplicate_substring::longestDupSubstring("vemtjicofmrvwwxk");','m'],
 ['repeat count q plus one','cout<<src_astr_repeated_string_match::repeatedStringMatch("abcd","cdabcdab");','3'],
 ['repeat count exact q','cout<<src_astr_repeated_string_match::repeatedStringMatch("ab","abab");','2'],
 ['repeat no match','cout<<src_astr_repeated_string_match::repeatedStringMatch("abc","d");','-1'],
 ['repeat collision verified','cout<<src_astr_repeated_string_match::repeatedStringMatch("vemtjico","fmrvwwxk");','-1'],
 ['happy hash overlap','cout<<src_astr_happy_prefix_hash::longestPrefixHashing("ababab");','abab'],
 ['happy kmp overlap','cout<<src_astr_happy_prefix_hash::longestPrefixKMP("ababab");','abab'],
 ['happy hash collision verified','cout<<src_astr_happy_prefix_hash::longestPrefixHashing("vemtjicofmrvwwxk");',''],
 ['happy hash empty','cout<<src_astr_happy_prefix_hash::longestPrefixHashing("");',''],
 ['echo typical','cout<<src_astr_distinct_echo_substrings::distinctEchoSubstrings("abcabcabc");','3'],
 ['echo collision undercounts','cout<<src_astr_distinct_echo_substrings::distinctEchoSubstrings("vemtjicovemtjicofmrvwwxkfmrvwwxk");','2'],
 ['echo repeated','cout<<src_astr_distinct_echo_substrings::distinctEchoSubstrings("aaaaa");','2'],
 ['z periodic','emit(src_astr_z_function::zFunction("ababa"));','0 0 3 0 1'],
 ['z all same','emit(src_astr_z_function::zFunction("aaaaa"));','0 4 3 2 1'],
 ['z empty','emit(src_astr_z_function::zFunction(""));',''],
 ['kmp overlap','emit(src_astr_kmp::KMP("ababaca","aba"));','0 2'],
 ['kmp empty pattern','emit(src_astr_kmp::KMP("abc",""));','0'],
 ['kmp fallback','emit(src_astr_kmp::buildLPS("ababaca"));','0 0 1 2 3 0 1'],
 ['kmp absent','emit(src_astr_kmp::KMP("ababaca","abb"));',''],
 ['first occurrence','cout<<src_astr_first_occurrence::strStr("mississippi","issip");','4'],
 ['first empty','cout<<src_astr_first_occurrence::strStr("","");','0'],
 ['first absent','cout<<src_astr_first_occurrence::strStr("abc","abcd");','-1'],
 ['repeat substring positive','cout<<src_astr_repeated_substring_pattern::repeatedSubstringPattern("abcabcabc");','1'],
 ['repeat substring border not divisor','cout<<src_astr_repeated_substring_pattern::repeatedSubstringPattern("ababa");','0'],
 ['shortest palindrome prepend','cout<<src_astr_shortest_palindrome::shortestPalindrome("abcd");','dcbabcd'],
 ['shortest palindrome longest prefix','cout<<src_astr_shortest_palindrome::shortestPalindrome("aacecaaa");','aaacecaaa'],
 ['shortest empty','cout<<src_astr_shortest_palindrome::shortestPalindrome("");',''],
 ['happy lps','cout<<src_astr_happy_prefix_lps::longestPrefix("level");','l'],
 ['happy lps empty','cout<<src_astr_happy_prefix_lps::longestPrefix("");',''],
 ['palindromic subsequences','cout<<src_astr_count_palindromic_subsequences_5::countPalindromes("103301");','2'],
 ['palindromic subsequences all same','cout<<src_astr_count_palindromic_subsequences_5::countPalindromes("0000000");','21'],
 ['palindromic subsequences too short','cout<<src_astr_count_palindromic_subsequences_5::countPalindromes("1234");','0'],
 ['palindromic subsequences empty','cout<<src_astr_count_palindromic_subsequences_5::countPalindromes("");','0']
]
for(const [label,body,expected] of cases)code+='observed('+JSON.stringify(label)+',[&](){'+body+'},'+JSON.stringify(expected)+');\n'
code+='return 0;\n}\n'
const dir=mkdtempSync(join(tmpdir(),'dsaverse-advanced-original-'))
try{
 const src=join(dir,'original.cpp'),exe=join(dir,process.platform==='win32'?'original.exe':'original')
 writeFileSync(src,code)
 // Compile the actual original functions; compiler warnings are not hidden.
 execFileSync(process.env.CXX||'g++',['-std=gnu++17','-O0',src,'-o',exe],{stdio:'inherit',timeout:60000})
 const result=execFileSync(exe,[],{encoding:'utf8',timeout:15000})
 process.stdout.write(result)
 console.log('Compiled '+count+' original functions; '+cases.length+' selected defined-behavior observations passed (including documented wrong results).')
}finally{rmSync(dir,{recursive:true,force:true})}
