/** Compile exact detected source functions with GNU C++ extensions preserved.
 * Test selected defined-behavior cases, including documented incorrect results.
 * Intentionally do not execute uninitialized/out-of-bounds/overflow cases.
 */
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
const files=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/bit-manipulation.json',import.meta.url),'utf8')).files
const ns=id=>'src_'+id.replaceAll('-','_')
let count=0,demos=0
let code='#include <bits/stdc++.h>\nusing namespace std;\n'
for(const [id,file] of Object.entries(files)){
 const isDemo=file.functions.length===0;if(isDemo)demos++
 const source=(isDemo?file.code:file.code.split(/\bint main\s*\(/)[0]).replace(/^#include[^\n]*\n/gm,'')
 code+='namespace '+ns(id)+' {\n'+source+'\n}\n'
 count+=file.functions.length
}
assert.equal(count,47);assert.equal(demos,3)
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
 ['decimal four approaches','using namespace src_bit_decimal_binary;cout<<decimalToBinary1(12)<<" "<<decimalToBinary2(12)<<" "<<decimalToBinary3(12)<<" "<<decimalToBinary4(12);','1100 1100 1100 1100'],
 ['decimal zero','using namespace src_bit_decimal_binary;cout<<decimalToBinary1(0)<<" "<<decimalToBinary2(0)<<" "<<decimalToBinary3(0)<<" "<<decimalToBinary4(0);','0 0 0 0'],
 ['decimal max signed','using namespace src_bit_decimal_binary;cout<<decimalToBinary1(INT_MAX)<<" "<<decimalToBinary4(INT_MAX);','1111111111111111111111111111111 1111111111111111111111111111111'],
 ['decimal negative defined differences','using namespace src_bit_decimal_binary;cout<<"["<<decimalToBinary1(-3)<<"] ["<<decimalToBinary2(-3)<<"] ["<<decimalToBinary3(-3)<<"]";','[] [//] [11]'],
 ['binary normal both','using namespace src_bit_binary_decimal;cout<<binaryToDecimal1("000101")<<" "<<binaryToDecimal2("000101");','5 5'],
 ['binary safe upper for power method','using namespace src_bit_binary_decimal;cout<<binaryToDecimal1(string(30,\'1\'))<<" "<<binaryToDecimal2(string(31,\'1\'));','1073741823 2147483647'],
 ['binary leading zeros Horner','using namespace src_bit_binary_decimal;cout<<binaryToDecimal2("00000000000000000000000000000001");','1'],
 ['complement signed demonstration','src_bit_complements::main();',"1's complement : -6\n2's complement : -5\n"],
 ['operator demonstration','src_bit_operators::main();','a = 5\nb = 3\n\n===== AND (&) =====\na & b = 1\n\n===== OR (|) =====\na | b = 7\n\n===== XOR (^) =====\na ^ b = 6\n\n===== NOT (~) =====\n~a = -6\n\n===== LEFT SHIFT (<<) =====\na << 1 = 10\na << 2 = 20\n\n===== RIGHT SHIFT (>>) =====\na >> 1 = 2\na >> 2 = 1\n'],
 ['xor swap demo','src_bit_xor_swap::main();','6 5'],
 ['check bit positive','using namespace src_bit_check_bit;cout<<bruteForce(5,2)<<" "<<optimal1(5,2)<<" "<<optimal2(5,2)<<" "<<bruteForce(5,10);','1 1 1 0'],
 ['check zero low bit','using namespace src_bit_check_bit;cout<<bruteForce(0,0)<<" "<<optimal1(0,0)<<" "<<optimal2(0,0);','0 0 0'],
 ['check signed sign bit GNU','using namespace src_bit_check_bit;cout<<optimal1(INT_MIN,31)<<" "<<optimal2(INT_MIN,31);','1 1'],
 ['signed parity','using namespace src_bit_even_odd;cout<<checkOdd(-3)<<" "<<checkEven(INT_MIN)<<" "<<checkEven(0);','1 1 1'],
 ['power of two guards','using namespace src_bit_power_of_two;cout<<checkNumber(0)<<" "<<checkNumber(INT_MIN)<<" "<<checkNumber(1<<30)<<" "<<checkNumber(12);','0 0 1 0'],
 ['set bit idempotence','using namespace src_bit_set_bit;cout<<optimal(9,2)<<" "<<optimal(13,2)<<" "<<optimal(0,31);','13 13 -2147483648'],
 ['clear bit idempotence','using namespace src_bit_clear_bit;cout<<optimal(13,2)<<" "<<optimal(9,2)<<" "<<optimal(-1,31);','9 9 2147483647'],
 ['toggle twice','using namespace src_bit_toggle_bit;cout<<optimal(9,2)<<" "<<optimal(optimal(9,2),2)<<" "<<optimal(0,31);','13 9 -2147483648'],
 ['set rightmost zero','using namespace src_bit_set_rightmost_unset;cout<<optimal(9)<<" "<<optimal(7)<<" "<<optimal(0);','11 15 1'],
 ['clear rightmost one','using namespace src_bit_clear_rightmost_set;cout<<optimal(9)<<" "<<optimal(12)<<" "<<optimal(0);','8 8 0'],
 ['popcount all four valid','using namespace src_bit_popcount;cout<<bruteForce(27)<<" "<<optimal1(27)<<" "<<optimal2(27)<<" "<<buildInMethod(27);','4 4 4 4'],
 ['popcount zero','using namespace src_bit_popcount;cout<<bruteForce(0)<<" "<<optimal1(0)<<" "<<optimal2(0)<<" "<<buildInMethod(0);','0 0 0 0'],
 ['built-in full signed word','using namespace src_bit_popcount;cout<<buildInMethod(-1)<<" "<<buildInMethod(INT_MIN)<<" "<<bruteForce(-1);','32 1 0'],
 ['minimum flips','using namespace src_bit_min_bit_flips;cout<<optimal(7,8)<<" "<<optimal(5,5);','4 0'],
 ['single I all approaches extrema','using namespace src_bit2_single_number_i;vector<int>a{INT_MIN,7,7,-1,-1};cout<<bruteForce(a)<<" "<<better(a)<<" "<<optimal(a);','-2147483648 -2147483648 -2147483648'],
 ['single I zero','using namespace src_bit2_single_number_i;vector<int>a{0,9,9};cout<<bruteForce(a)<<" "<<better(a)<<" "<<optimal(a);','0 0 0'],
 ['single II signed high bit','using namespace src_bit2_single_number_ii;vector<int>a{INT_MIN,9,9,9,0,0,0};cout<<bruteForce(a)<<" "<<better(a)<<" "<<better2(a)<<" "<<optimal(a);','-2147483648 -2147483648 -2147483648 -2147483648'],
 ['single II sorting failure','using namespace src_bit2_single_number_ii;vector<int>a{2,1,1,1};cout<<better3(a)<<"|";emit(a);cout<<"|"<<optimal(a);','1|1 1 1 2|2'],
 ['single III unsorted result','using namespace src_bit2_single_number_iii;vector<int>a{2,3};emit(optimal(a));cout<<"|";emit(bruteForce(a));','3 2|2 3'],
 ['single III safe mask extraction','using namespace src_bit2_single_number_iii;vector<int>a{INT_MIN,0,7,7};auto b=better(a);sort(b.begin(),b.end());emit(b);cout<<"|";emit(optimal(a));','-2147483648 0|-2147483648 0'],
 ['subsets mask order','using namespace src_bit2_subsets;vector<int>a{7,-2};auto r=optimal(a,2);for(auto &v:r){cout<<"[";emit(v);cout<<"]";}','[][7][-2][7 -2]'],
 ['subsets empty','using namespace src_bit2_subsets;vector<int>a;auto r=optimal(a,0);cout<<r.size()<<" "<<r[0].size();','1 0'],
 ['power negative and minimum exponent','using namespace src_bit2_binary_power;cout<<myPow(2,-3)<<" "<<myPow(-2,5)<<" "<<myPow(1,INT_MIN)<<" "<<myPow(0,0);','0.125 -32 1 1'],
 ['xor cycle all residues','using namespace src_bit2_xor_one_to_n;for(int i=0;i<8;i++)cout<<bruteForce(i)<<":"<<optimal(i)<<" ";','0:0 1:1 3:3 0:0 4:4 1:1 7:7 0:0 '],
 ['xor range zero counterexample','using namespace src_bit2_xor_range;cout<<findRangeXOR(4,7)<<" "<<findRangeXOR(0,3);','0 -1'],
 ['division both signs','using namespace src_bit2_divide_integers;cout<<bruteForce(40,3)<<" "<<optimal(40,3)<<" "<<bruteForce(7,-3)<<" "<<optimal(7,-3);','13 13 -2 -2'],
 ['division boundary fast only','using namespace src_bit2_divide_integers;cout<<optimal(INT_MIN,-1)<<" "<<optimal(INT_MIN,1)<<" "<<optimal(INT_MIN,INT_MIN)<<" "<<optimal(1,INT_MIN);','2147483647 -2147483648 1 0'],
 ['alternating all three','using namespace src_bit2_alternating_binary;cout<<bruteForce("1111")<<" "<<optimal1("1111")<<" "<<optimal2("1111");','2 2 2'],
 ['alternating 60 digits','using namespace src_bit2_alternating_binary;string s(60,\'1\');cout<<bruteForce(s)<<" "<<optimal1(s)<<" "<<optimal2(s);','30 30 30'],
 ['alternating 1000 digits safe','using namespace src_bit2_alternating_binary;string s(1000,\'1\');cout<<optimal1(s)<<" "<<optimal2(s);','500 500'],
 ['missing canonical vs arbitrary','using namespace src_bit2_unique_binary;vector<string>a{"01","10"};cout<<bruteForce(a)<<" "<<bitmaskMethod(a)<<" "<<optimal(a);','00 00 11'],
 ['missing bitset width error','using namespace src_bit2_unique_binary;vector<string>a(17,string(17,\'0\'));try{cout<<bitmaskMethod(a);}catch(const out_of_range&){cout<<"out_of_range";}','out_of_range'],
 ['missing diagonal duplicate long rows','using namespace src_bit2_unique_binary;vector<string>a(100,string(100,\'0\'));auto x=optimal(a);cout<<x.size()<<" "<<count(x.begin(),x.end(),\'1\');','100 100']
]
for(const [label,body,expected] of cases)code+='observed('+JSON.stringify(label)+',[&](){'+body+'},'+JSON.stringify(expected)+');\n'
code+='return 0;\n}\n'
const dir=mkdtempSync(join(tmpdir(),'dsaverse-bit-original-'))
try{
 const src=join(dir,'original.cpp'),exe=join(dir,process.platform==='win32'?'original.exe':'original')
 writeFileSync(src,code)
 // Compile the actual original functions; compiler warnings are not hidden.
 execFileSync(process.env.CXX||'g++',['-std=gnu++17','-O0',src,'-o',exe],{stdio:'inherit',timeout:60000})
 const result=execFileSync(exe,[],{encoding:'utf8',timeout:15000})
 process.stdout.write(result)
 console.log('Compiled '+count+' original functions and '+demos+' demonstrations; '+cases.length+' selected defined-behavior observations passed (including documented wrong results).')
}finally{rmSync(dir,{recursive:true,force:true})}
