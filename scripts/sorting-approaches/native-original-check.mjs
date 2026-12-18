/** Optional GCC harness: original files and exact pinned function excerpts. */
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const bundle=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/sorting.json',import.meta.url),'utf8'))
const descriptors=[
 ['bubble-sort','bubble(a.data(),n)'],
 ['selection-sort','selection(a.data(),n)'],
 ['insertion-sort','insert(a.data(),n)'],
 ['sorting-merge','mergeSort(a.data(),0,n-1)'],
 ['sorting-quick','QuickSort(a.data(),0,n-1)'],
 ['sorting-recursive-bubble','bubble(a.data(),n)'],
 ['sorting-recursive-insertion','insert(a.data(),0,n)'],
 ['sorting-recursive-selection','selection(a.data(),0,n)']
]
const scratch=mkdtempSync(join(tmpdir(),'dsaverse-sort-original-'))
const cxx=process.env.CXX||'g++'
function run(args){const r=spawnSync(cxx,args,{encoding:'utf8',timeout:60000,env:{...process.env,LC_ALL:'C'}});if(r.error)throw r.error;return r}
function ok(args){const r=run(args);assert.equal(r.status,0,r.stderr)}
try{
 let code='#include <algorithm>\n#include <cassert>\n#include <iostream>\n#include <sstream>\n#include <vector>\n#include <random>\nusing namespace std;\n'
 for(const [i,[id,call]] of descriptors.entries()){
  const f=bundle.files[id],p=join(scratch,id+'.cpp')
  writeFileSync(p,f.code)
  ok(['-std=gnu++17','-fsyntax-only',p])
  const strict=run(['-std=c++20','-pedantic-errors','-fsyntax-only',p])
  assert.notEqual(strict.status,0,id+' expected VLA restriction')
  const errors=strict.stderr.split('\n').filter(x=>x.includes('error:'))
  assert.equal(errors.length,1,strict.stderr)
  assert.match(errors[0],/variable length array|variable-length array/i)
  const lines=f.code.split('\n')
  code+='namespace m'+i+' {\n'+f.functions.map(h=>lines.slice(h.start-1,h.end).join('\n')).join('\n')+'\n'
  code+='void check(vector<int> a){ int n=static_cast<int>(a.size()); auto expected=a; sort(expected.begin(),expected.end()); '
  if(i===0)code+='ostringstream out; auto* old=cout.rdbuf(out.rdbuf()); '
  code+=call+'; '
  if(i===0)code+='cout.rdbuf(old); if(n==0) assert(out.str().empty()); else { assert(out.str().ends_with("0\\n")); if(is_sorted(expected.begin(),expected.end()) && n==1) assert(out.str()=="0\\n"); } '
  code+='assert(a==expected); }\n}\n'
  console.log('PASS GNU driver; strict VLA limitation confirmed: '+id)
 }
 code+=`
int main(){
 size_t cases=0;
 using Check=void(*)(vector<int>);
 vector<Check> checks={m0::check,m1::check,m2::check,m3::check,m4::check,m5::check,m6::check,m7::check};
 mt19937 rng(53319);
 for(auto check:checks){
  int combos=1;
  for(int n=0;n<=5;++n){
   for(int k=0;k<combos;++k){
    vector<int>a(n); int x=k;
    for(auto& v:a){v=x%3-1;x/=3;}
    check(a);++cases;
   }
   combos*=3;
  }
  for(int k=0;k<100;++k){
   vector<int>a(1+rng()%100);
   for(auto& v:a)v=int(rng()%2000001)-1000000;
   check(a);++cases;
  }
  int n=500;
  vector<int>a(n); for(int i=0;i<n;++i)a[i]=i;
  check(a); ++cases;
  reverse(a.begin(),a.end());check(a);++cases;
  fill(a.begin(),a.end(),7);check(a);++cases;
 }
 {int a[]={99,4,1,3,2,-99};m3::mergeSort(a,1,4);assert((vector<int>(a,a+6)==vector<int>{99,1,2,3,4,-99}));++cases;}
 {int a[]={99,4,1,3,2,-99};m4::QuickSort(a,1,4);assert((vector<int>(a,a+6)==vector<int>{99,1,2,3,4,-99}));++cases;}
 {int a[]={99,1,4,2,3,-99};m3::merge(a,1,2,4);assert((vector<int>(a,a+6)==vector<int>{99,1,2,3,4,-99}));++cases;}
 for(int k=0;k<100;++k){
  vector<int>a(12);for(auto& v:a)v=int(rng()%9)-4;
  auto orig=a;int pivot=a[1];int p=m4::Quick(a.data(),1,10);
  assert(p>=1&&p<=10&&a[p]==pivot&&a.front()==orig.front()&&a.back()==orig.back());
  for(int i=1;i<p;++i)assert(a[i]<=pivot);
  for(int i=p+1;i<=10;++i)assert(a[i]>pivot);
  sort(a.begin()+1,a.begin()+11);sort(orig.begin()+1,orig.begin()+11);assert(a==orig);++cases;
 }
 {int a[]={1,2,3};ostringstream out;auto* old=cout.rdbuf(out.rdbuf());m0::bubble(a,3);cout.rdbuf(old);assert(out.str()=="0\\n");++cases;}
 {int a[]={3,2,1};ostringstream out;auto* old=cout.rdbuf(out.rdbuf());m0::bubble(a,3);cout.rdbuf(old);assert(out.str()=="1\\n1\\n0\\n");++cases;}
 cout<<"Original function checks passed: "<<cases<<" cases across eight algorithms and two helpers.\\n";
}
`
 const src=join(scratch,'excerpts.cpp'),bin=join(scratch,process.platform==='win32'?'excerpts.exe':'excerpts')
 writeFileSync(src,code)
 ok(['-std=c++20','-Wall','-Wextra','-Werror','-pedantic-errors','-O2',src,'-o',bin])
 const r=spawnSync(bin,[],{encoding:'utf8',timeout:60000});if(r.error)throw r.error;assert.equal(r.status,0,r.stderr);console.log(r.stdout.trim())
}finally{rmSync(scratch,{recursive:true,force:true})}
