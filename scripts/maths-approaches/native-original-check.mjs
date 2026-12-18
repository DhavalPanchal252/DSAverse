/** Optional GCC harness: unchanged original Maths programs and exact function excerpts. */
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const bundle=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/maths.json',import.meta.url),'utf8'))
const scratch=mkdtempSync(join(tmpdir(),'dsaverse-maths-original-'))
const cxx=process.env.CXX||'g++',bins={}
function run(cmd,args,input,timeout=60000){
 const r=spawnSync(cmd,args,{input,encoding:'utf8',timeout,env:{...process.env,LC_ALL:'C'}})
 if(r.error)throw r.error
 return r
}
function ok(cmd,args,input,timeout){const r=run(cmd,args,input,timeout);assert.equal(r.status,0,r.stderr);return r.stdout}
try{
 let cpp='#include <algorithm>\n#include <cassert>\n#include <cmath>\n#include <iostream>\n#include <numeric>\n#include <string>\n#include <vector>\nusing namespace std;\n'
 for(const [id,f] of Object.entries(bundle.files)){
  const src=join(scratch,id+'.cpp'),bin=join(scratch,id+(process.platform==='win32'?'.exe':''))
  writeFileSync(src,f.code)
  const compiled=run(cxx,['-std=gnu++17','-O2',src,'-o',bin])
  if(id==='maths-gcd'){
   assert.notEqual(compiled.status,0)
   assert.match(compiled.stderr,/GCD.*not declared/)
   console.log('Confirmed unchanged GCD driver compilation failure')
  }else{
   assert.equal(compiled.status,0,compiled.stderr);bins[id]=bin
  }
  const lines=f.code.split('\n')
  cpp+='namespace '+id.replaceAll('-','_')+' {\n'+f.functions.map(x=>lines.slice(x.start-1,x.end).join('\n')).join('\n')+'\n}\n'
 }
 // The standalone programs have input-specific behavior that is intentionally not changed.
 const cases=[
  ['maths-count-digits','0\n','0'],['maths-count-digits','-2147483648\n','10'],['maths-count-digits','1234\n','4'],
  ['maths-reverse-number','1534236469\n',''],['maths-reverse-number','-2147483648\n',''],['maths-reverse-number','-305\n','-503'],['maths-reverse-number','120\n','21'],
  ['maths-palindrome','-121\n','palindrom'],['maths-palindrome','121\n','palindrom'],['maths-palindrome','10\n','Not palindrom'],['maths-palindrome','1534236469\n',''],
  ['maths-prime-factorization','','Prime Factors: 2 3 7'],['maths-sieve','','Number of primes less than 10 = 4']
 ]
 for(const [id,input,expected] of cases)assert.equal(ok(bins[id],[],input,5000).trim(),expected,id)
 console.log('Standalone original program checks: '+cases.length+' cases, including documented divergences.')
 cpp+='\n'+[
  'bool p(int n){if(n<2)return false;for(int d=2;d<=n/d;d++)if(n%d==0)return false;return true;}',
  'bool arm(int n){int d=to_string(n).length(),m=n;long long sum=0;do{int dig=m%10;long long v=1;for(int i=0;i<d;i++)v*=dig;sum+=v;m/=10;}while(m);return sum==n;}',
  'int main(){size_t cases=0;',
  'for(int n=0;n<=10000;n++){assert(maths_armstrong::isArmst(n)==arm(n));++cases;}',
  'for(int n:{0,1,153,9474,912985153}){assert(maths_armstrong::isArmst(n)==arm(n));++cases;}',
  'for(int a=0;a<=50;a++)for(int b=0;b<=50;b++){int want=std::gcd(a,b);assert(maths_gcd::gcd(a,b)==want);assert(maths_gcd::euclidiean(a,b)==want);cases+=2;if(a&&b){assert(maths_gcd::better(a,b)==want);assert(maths_gcd::brutforce(a,b)==want);cases+=2;}}',
  'assert(maths_gcd::better(0,25)==1);assert(maths_gcd::brutforce(0,0)==1);cases+=2;',
  'for(int n=1;n<=500;n++){vector<int> d;for(int i=1;i<=n;i++)if(n%i==0)d.push_back(i);auto a=maths_divisors::div(n);sort(a.begin(),a.end());assert(a==d);++cases;vector<int> f;for(int i:d)if(p(i))f.push_back(i);assert(maths_prime_factorization::primeFac(n)==f);++cases;}',
  'for(int n=-10;n<=10000;n++){assert(maths_prime::isPrime(n)==p(n));++cases;}',
  'for(int n:{2147483647,2147395600,999983}){assert(maths_prime::isPrime(n)==p(n));++cases;}',
  'int count=0;for(int n=0;n<=1000;n++){assert(maths_sieve::countPrimes(n)==count);if(p(n))count++;++cases;}',
  'assert(maths_sieve::countPrimes(1000000)==78498);++cases;',
  'cout<<"Exact original function checks passed: "<<cases<<" cases.\\n";}'
 ].join('\n')
 const src=join(scratch,'excerpts.cpp'),bin=join(scratch,process.platform==='win32'?'excerpts.exe':'excerpts')
 writeFileSync(src,cpp)
 ok(cxx,['-std=c++20','-Wall','-Wextra','-Werror','-pedantic-errors','-O2',src,'-o',bin])
 console.log(ok(bin,[],null,60000).trim())
}finally{rmSync(scratch,{recursive:true,force:true})}
