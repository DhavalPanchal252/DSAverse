/** Compile exact detected source functions with GNU C++ extensions preserved.
 * Test selected defined-behavior cases, including documented incorrect results.
 * Intentionally do not execute uninitialized/out-of-bounds/overflow cases.
 */
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
const files=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/greedy.json',import.meta.url),'utf8')).files
const ns=id=>'src_'+id.replaceAll('-','_')
let count=0,demos=0
let code='#include <bits/stdc++.h>\nusing namespace std;\n'
for(const [id,file] of Object.entries(files)){
 const isDemo=file.functions.length===0;if(isDemo)demos++
 const source=(isDemo?file.code:file.code.split(/\bint main\s*\(/)[0]).replace(/^#include[^\n]*\n/gm,'')
 code+='namespace '+ns(id)+' {\n'+source+'\n}\n'
 count+=file.functions.length
}
assert.equal(count,21);assert.equal(demos,0)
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
 ['cookie count and mutation','using namespace src_greedy_assign_cookies;vector<int>g{3,1,2},s{2,1};cout<<findContentChildren(g,s)<<"|";emit(g);cout<<"|";emit(s);','2|1 2 3|1 2'],
 ['cookies empty requests','using namespace src_greedy_assign_cookies;vector<int>g,s{4};cout<<findContentChildren(g,s);','0'],
 ['fractional density and partial choice','using namespace src_greedy_fractional_knapsack;vector<int>v{60,100,120},w{10,20,30};cout<<knapsack(3,v,w,50)<<" "<<knapsack(3,v,w,0);','240 0'],
 ['fractional default formatting differs from canonical fixed decimals','using namespace src_greedy_fractional_knapsack;vector<int>v{1},w{128};cout<<knapsack(1,v,w,1);','0.0078125'],
 ['change feasibility','using namespace src_greedy_lemonade_change;vector<int>a{5,5,5,10,20},b{5,10,10},c;cout<<lemonadeChange(a)<<" "<<lemonadeChange(b)<<" "<<lemonadeChange(c);','1 0 1'],
 ['wildcard recursion and greedy match','using namespace src_greedy_wildcard_parentheses;for(string s:{"(*))",")(*","***","","((*","*())","*(*)("})cout<<recursion(s)<<":"<<greedy(s)<<" ";','1:1 0:0 1:1 1:1 0:0 1:1 0:0 '],
 ['meeting ordering strict endpoints','using namespace src_greedy_maximum_meetings;vector<int>s{1,3,0,5,8,5},f{2,4,6,7,9,9};emit(maxMeetings(s,f));','1 2 4 5'],
 ['negative-time meeting failure','using namespace src_greedy_maximum_meetings;vector<int>s{-5,-4,-2},f{-4,-3,-1};cout<<maxMeetings(s,f).size();','0'],
 ['meeting equal finish tie','using namespace src_greedy_maximum_meetings;vector<int>s{0,1,4},f{3,3,4};emit(maxMeetings(s,f));','1 3'],
 ['reachability reachable and blocked','using namespace src_greedy_jump_reachable;vector<int>a{2,3,1,1,4},b{3,2,1,0,4},c{0};cout<<canJump(a)<<" "<<canJump(b)<<" "<<canJump(c);','1 0 1'],
 ['minimum jumps both methods reachable','using namespace src_greedy_jump_minimum;vector<int>a{2,3,1,1,4},b{0};cout<<jumpRange(a)<<" "<<jumpGreedy(a)<<" "<<jumpRange(b)<<" "<<jumpGreedy(b);','2 2 0 0'],
 ['documented unreachable greedy result','using namespace src_greedy_jump_minimum;vector<int>a{1,0,1},b{0,1};cout<<jumpGreedy(a)<<" "<<jumpGreedy(b);','2 1'],
 ['platform overlap and simultaneous arrival','using namespace src_greedy_minimum_platforms;vector<int>a{900,940,950,1100,1500,1800},b{910,1200,1120,1130,1900,2000},c{1,2},d{2,3};cout<<minPlatform(a,b)<<" "<<minPlatform(c,d);','3 2'],
 ['documented empty-platform count','using namespace src_greedy_minimum_platforms;vector<int>a,b;cout<<minPlatform(a,b);','1'],
 ['jobs profit and zero-profit scheduling','using namespace src_greedy_job_sequencing;vector<int>a{2,1,2,1,3},b{100,19,27,25,15},d{0,5,5},p{100,0,9};emit(jobSequencing(a,b));cout<<"|";emit(jobSequencing(d,p));','3 142|2 9'],
 ['candy directional bounds','using namespace src_greedy_candy_allocation;vector<int>a{1,0,2},b{1,2,2},c{5,4,3,2,1};cout<<candy(a)<<" "<<candy(b)<<" "<<candy(c);','5 4 15'],
 ['SJF average and mutation','using namespace src_greedy_shortest_job_first;vector<int>a{4,3,7,1,2},b{1000000000,1000000000,1000000000,1000000000};cout<<averageWaitingTime(a)<<" "<<averageWaitingTime(b)<<"|";emit(a);','4 1500000000|1 2 3 4 7'],
 ['LRU recency hit affects eviction','using namespace src_greedy_lru_page_faults;int a[]{1,2,3,1,4,2,1},b[]{2,2,3,2};cout<<pageFaults(7,3,a)<<" "<<pageFaults(4,1,b)<<" "<<pageFaults(0,0,nullptr);','5 3 0'],
 ['insert closed interval and mutation','using namespace src_greedy_insert_interval;vector<vector<int>>a{{1,2},{5,7},{9,10}};vector<int>x{2,9};auto z=insertInterval(a,x);for(auto &v:z){cout<<"[";emit(v);cout<<"]";}cout<<"|";emit(x);','[1 10]|1 10'],
 ['merge touching and empty','using namespace src_greedy_merge_intervals;vector<vector<int>>a{{5,7},{1,5},{3,4}},e;auto z=mergeIntervals(a);for(auto &v:z){cout<<"[";emit(v);cout<<"]";}cout<<"|"<<mergeIntervals(e).size();','[1 7]|0'],
 ['nonoverlap permits touching','using namespace src_greedy_nonoverlapping_intervals;vector<vector<int>>a{{1,2},{2,3},{3,4},{1,3}},b{{1,3},{1,3},{1,3}};cout<<eraseOverlapIntervals(a)<<" "<<eraseOverlapIntervals(b);','1 2']
]
for(const [label,body,expected] of cases)code+='observed('+JSON.stringify(label)+',[&](){'+body+'},'+JSON.stringify(expected)+');\n'
code+='return 0;\n}\n'
const dir=mkdtempSync(join(tmpdir(),'dsaverse-greedy-original-'))
try{
 const src=join(dir,'original.cpp'),exe=join(dir,process.platform==='win32'?'original.exe':'original')
 writeFileSync(src,code)
 // Compile the actual original functions; compiler warnings are not hidden.
 execFileSync(process.env.CXX||'g++',['-std=gnu++17','-O0',src,'-o',exe],{stdio:'inherit',timeout:60000})
 const result=execFileSync(exe,[],{encoding:'utf8',timeout:15000})
 process.stdout.write(result)
 console.log('Compiled '+count+' original functions and '+demos+' demonstrations; '+cases.length+' selected defined-behavior observations passed (including documented wrong results).')
}finally{rmSync(dir,{recursive:true,force:true})}
