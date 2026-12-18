/** Syntax audit of all 36 original files and isolated behavior probes.
 * Never call undefined behavior (printN's missing return or empty stack top).
 * Two programs in recursion-subsequence-sum are checked in separate namespaces.
 */
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync,mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync,execFileSync} from 'node:child_process'
const files=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/recursion.json',import.meta.url),'utf8')).files
const dir=mkdtempSync(join(tmpdir(),'dsaverse-recursion-'))
const cxx=process.env.CXX||'g++'
const flags=['-std=gnu++17','-O0','-I',dir]
try{
 mkdirSync(join(dir,'bits'))
 const header=join(dir,'bits','stdc++.h')
 writeFileSync(header,'#include_next <bits/stdc++.h>\n')
 execFileSync(cxx,['-std=gnu++17','-O0','-x','c++-header',header,'-o',header+'.gch'],{stdio:'inherit',timeout:90000})
 let pass=0,known=0
 for(const [id,file] of Object.entries(files)){
  const src=join(dir,id+'.cpp');writeFileSync(src,file.code)
  const r=spawnSync(cxx,[...flags,'-fsyntax-only',src],{encoding:'utf8',timeout:60000,env:{...process.env,LC_ALL:'C'}})
  if(r.error)throw r.error
  if(id==='recursion-subsequence-sum'){
   const lines=r.stderr.split('\n').filter(l=>l.includes('error:'))
   assert.equal(r.status,1,r.stderr)
   assert.equal(lines.length,2,r.stderr)
   assert.ok(lines.some(x=>x.includes('.cpp:219:')&&x.includes('ambiguating new declaration')),r.stderr)
   assert.ok(lines.some(x=>x.includes('.cpp:249:')&&x.includes('redefinition')),r.stderr)
   console.log('KNOWN conflicting helper at line 219 and duplicate main at line 249')
   known++
  }else{assert.equal(r.status,0,id+' '+r.stderr);pass++}
 }
 assert.deepEqual([pass,known],[35,1])
 console.log(pass+' original files passed GNU++17 syntax checks; '+known+' known invalid combined file confirmed.')
 const {reviewedApproaches}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
 const {problems}=await import('../../apps/web/src/arena/problems.ts')
 const ids=problems.filter(p=>Object.hasOwn(files,p.id)).map(p=>p.id)
 let cpp='#include <bits/stdc++.h>\nusing namespace std;\ntemplate<class F> string capture(F fn){ostringstream out;auto* old=cout.rdbuf(out.rdbuf());fn();cout.rdbuf(old);return out.str();}\n'
 // Fixtures assert results of original algorithms, including known differences
 // from practice contracts. Each alternative receives a fresh input.
 const probes=[
  ['assert(capture([]{print();})=="1\\n2\\n3\\n");assert(capture([]{print();}).empty());'],
  [null], // Missing return: compile only, never execute.
  ['assert(capture([]{printN(4);})=="1 2 3 4 ");','assert(capture([]{print1(4);})=="4 3 2 1 ");'],
  ['assert(sumN(10)==55 && sumN(0)==0);'],
  ['assert(fact(0)==1 && fact(12)==479001600);'],
  ['assert(fibo(0)==0 && fibo(10)==55);'],
  ['string a="racecar",b="Aa";assert(palin(a)&&!palin(b));assert(a=="racecar");'],
  ['bool result=false;auto s=capture([&]{result=isPalindrome("A man, a plan, a canal: Panama");});assert(result&&s=="After removing non char : amanaplanacanalpanama");'],
  ['vector<int>a{1,2,3};assert(capture([&]{reverseA(a);})=="3 2 1 ");assert((a==vector<int>{3,2,1}));','vector<int>a{1,2,3};assert(capture([&]{rev(a);})=="3 2 1 ");assert((a==vector<int>{3,2,1}));'],
  ['assert(recursion("  -42 words")==-42 && recursion("99999999999999999")==INT_MAX && recursion("-2147483649")==INT_MIN);'],
  ['assert(recursion(2,-3)==0.125 && recursion(-3,3)==-27 && recursion(0,0)==1);'],
  ['assert(recursion(0)==1&&recursion(3)==100&&recursion(4)==400);'],
  ['stack<int>a;for(int x:{5,0,2,1})a.push(x);auto b=sortStack(a);for(int x:{5,2,1,0}){assert(!b.empty()&&b.top()==x);b.pop();}assert(b.empty()&&a.top()==5);'],
  ['stack<int>a;for(int x:{5,0,2,1})a.push(x);auto b=reverseStack(a);for(int x:{5,0,2,1}){assert(!b.empty()&&b.top()==x);b.pop();}assert(b.empty()&&a.top()==5);'],
  ['assert(capture([]{solve(2,"");})=="11\\n10\\n01\\n");'],
  ['assert((AllPossibleStrings("aa")==vector<string>{"a","a","aa"}));'],
  ['vector<int>a{1,2,1},b{2,4};assert(checkSubsequenceSum(a,2)&&!checkSubsequenceSum(b,3));','vector<int>a{0,0};assert(countSubsequenceSum(a,0)==4);'],
  ['vector<int>a{1,2,1},b{0,0};assert(countSubsequenceSum(a,2)==2&&countSubsequenceSum(b,0)==4);'],
  ['vector<int>a{1,2,1};assert(capture([&]{generateSubsequenceSum(a,2);})=="1 1 \\n2 \\n");assert(capture([&]{generateSubsequenceSum(a,99);}).empty());'],
  ['vector<int>a{1,2,1};assert(capture([&]{generateSubsequenceSum(a,2);})=="1 1 \\n");assert(capture([&]{generateSubsequenceSum(a,99);}).empty());'],
  ['vector<int>a{3,2,7};auto r=combinationSum(a,7);assert((r==vector<vector<int>>{{3,2,2},{7}}));assert(combinationSum(a,0).empty());'],
  ['vector<int>a{2,1,1};assert((combinationSum2(a,3)==vector<vector<int>>{{1,2}}));assert((a==vector<int>{1,1,2}));assert((combinationSum2(a,0)==vector<vector<int>>{{}}));'],
  ['vector<int>a{2,3},b;assert((subsetSums(a)==vector<int>{0,2,3,5}));assert((subsetSums(b)==vector<int>{0}));'],
  ['vector<int>a{2,1,2};assert((bruteForce(a)==vector<vector<int>>{{},{1},{1,2},{1,2,2},{2},{2,2}}));','vector<int>a{2,1,2};assert((optimal(a)==vector<vector<int>>{{},{1},{1,2},{1,2,2},{2},{2,2}}));'],
  ['vector<int>a{3,1,2};auto r=frequencyMethod(a);assert(r.size()==6&&r[0]==a);sort(r.begin(),r.end());assert((r==vector<vector<int>>{{1,2,3},{1,3,2},{2,1,3},{2,3,1},{3,1,2},{3,2,1}}));',
   'vector<int>a{3,1,2};auto original=a;auto r=swappingMethod(a);assert(a==original&&r.size()==6);sort(r.begin(),r.end());assert((r==vector<vector<int>>{{1,2,3},{1,3,2},{2,1,3},{2,3,1},{3,1,2},{3,2,1}}));'],
  ['assert((combinationSum3(3,9)==vector<vector<int>>{{1,2,6},{1,3,5},{2,3,4}}));'],
  ['assert((letterCombinations("23")==vector<string>{"ad","ae","af","bd","be","bf","cd","ce","cf"}));assert(letterCombinations("").empty());'],
  ['assert((generateParenthesis(3)==vector<string>{"((()))","(()())","(())()","()(())","()()()"}));'],
  ['assert((partition("aab")==vector<vector<string>>{{"a","a","b"},{"aa","b"}}));'],
  ['auto r=solveNQueens(4);assert(r.size()==2&&solveNQueens(2).empty());vector<vector<int>> seq;for(auto& b:r){vector<int>a;for(auto& row:b)a.push_back(row.find(\'Q\')+1);seq.push_back(a);}sort(seq.begin(),seq.end());assert((seq==vector<vector<int>>{{2,4,1,3},{3,1,4,2}}));'],
  ['vector<vector<int>>a{{1,1},{1,1}},b{{1}},z{{0}};assert((ratInMaze(a)==vector<string>{"DR","RD"}));assert((ratInMaze(b)==vector<string>{""}));assert(ratInMaze(z).empty());'],
  ['Solution s;vector<vector<int>>a{{0,1},{1,2},{0,2}};assert(!s.graphColoring(3,a,2)&&s.graphColoring(3,a,3));'],
  ['vector<string> rows{"534678912","672195348","198342567","859761423","426853791","713924856","961537284","287419635","345286179"};vector<vector<char>> b;for(auto&s:rows)b.emplace_back(s.begin(),s.end());auto full=b;b[0][0]=\'.\';solveSudoku(b);assert(b==full);b[0][0]=\'5\';b[0][1]=\'5\';assert(helper(b));'],
  ['vector<vector<char>>a{{\'A\',\'B\'},{\'C\',\'D\'}};auto b=a;assert(exist(a,"ABD")&&!exist(a,"ABA")&&a==b);'],
  ['vector<string>a{"apple","pen"},b{"cats","dog","sand","and","cat"};assert(wordBreak("applepenapple",a)&&!wordBreak("catsandog",b));'],
  ['auto r=addOperators("105",5);sort(r.begin(),r.end());assert((r==vector<string>{"1*0+5","10-5"}));auto z=addOperators("00",0);sort(z.begin(),z.end());assert((z==vector<string>{"0*0","0+0","0-0"}));']
 ]
 let main='int main(){\n',tested=0,excluded=0
 for(const [i,id] of ids.entries()){
  const source=files[id],options=reviewedApproaches[id]
  assert.equal(options.length,probes[i].length,id)
  for(const [j,o] of options.entries()){
   const index='r'+i+'_'+j
   const ranges=[...(o.helpers??[]),{start:o.start,end:o.end}].sort((a,b)=>a.start-b.start)
   const excerpt=ranges.map(r=>source.code.split('\n').slice(r.start-1,r.end).join('\n')).join('\n')
   cpp+='\nnamespace '+index+' {\n'
   if(id==='recursion-print')cpp+='int cnt = 0;\n'
   if(id==='recursion-good-numbers')cpp+='long long MOD = 1e9 + 7;\n'
   if(id==='backtracking-graph-coloring')cpp+='class Solution { public:\n'+excerpt+'\n};\n'
   else cpp+=excerpt+'\n'
   cpp+='}\n'
   const probe=probes[i][j]
   if(!probe){excluded++;continue}
   main+='{using namespace '+index+';\n'+probe+'\n}\n';tested++
  }
 }
 main+='cout<<"Original behavior checks passed."<<endl;return 0;}\n'
 const src=join(dir,'probes.cpp'),bin=join(dir,process.platform==='win32'?'probes.exe':'probes')
 writeFileSync(src,cpp+main)
 execFileSync(cxx,[...flags,src,'-o',bin],{stdio:'inherit',timeout:90000})
 execFileSync(bin,[],{stdio:'inherit',timeout:20000})
 assert.deepEqual([tested,excluded],[40,1])
 console.log(tested+' original selections exercised; '+excluded+' compiled but deliberately not executed (missing return).')
}finally{rmSync(dir,{recursive:true,force:true})}
