/** Optional GCC harness: unchanged fixed STL demonstrations and exact comparator. */
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
const files=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/stl.json',import.meta.url),'utf8')).files
const expected={
 'stl-deque':'5 2 7 4 5 4 5 2 7 4',
 'stl-iterator-begin':'20 40','stl-iterator-end':'40 20','stl-iterator-loop':'1 2 3 4 5 1 2 3 4 5',
 'stl-lists':'5 2 4','stl-lower-bound':'3 2',
 'stl-map':'2 0 6 Normal map: 1 2 2 4 5 6 6 0 Map with pair as key: {1,2} -> 3',
 'stl-maxelement':'20','stl-multisets':'Before erase: 1 1 1 After erase: After reinserting 1s: 1 1 1 After erasing one 1: 1 1 After erasing 2 more 1s:',
 'stl-pairs':'2 3 5 8 d 0 40','stl-permutation':'123 132 213 231 312 321','stl-popcount':'1 2 2 3 2 4',
 'stl-priorityqueue':'10 8 2 5','stl-queue':'1 2 9','stl-sort':'1 2 3 4 5 9 9 5 4 3 2 1',
 'stl-sort-2':'4 1 2 1 1 2','stl-stack':'5 3 3 2 1 5 0 5 1','stl-unorderset':'',
 'stl-vector':'1 1 2 20 100 100 100 100','stl-vector-insert':'7 50 50 300 10 10 100 100 2 6 1','stl-vector-erase':'1 3 4 1 5 6'
}
const dir=mkdtempSync(join(tmpdir(),'dsaverse-stl-original-')),cxx=process.env.CXX||'g++',normalize=s=>s.trim().replace(/\s+/g,' ')
function run(cmd,args,input,timeout=60000){return new Promise((resolve,reject)=>{const child=spawn(cmd,args,{stdio:['pipe','pipe','pipe'],env:{...process.env,LC_ALL:'C'}});let out='',err='';const timer=setTimeout(()=>{child.kill();reject(Error('Timed out: '+cmd))},timeout);child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8');child.stdout.on('data',c=>{out+=c;if(out.length>1024*1024){child.kill();reject(Error('Output limit exceeded'))}});child.stderr.on('data',c=>{err+=c;if(err.length>1024*1024){child.kill();reject(Error('Diagnostic limit exceeded'))}});child.on('error',e=>{clearTimeout(timer);reject(e)});child.on('close',code=>{clearTimeout(timer);resolve({code,out,err})});child.stdin.on('error',()=>{});child.stdin.end(input??'')})}
async function ok(cmd,args,input,timeout){const r=await run(cmd,args,input,timeout);assert.equal(r.code,0,r.err);return r.out}
try{
 const jobs=Object.entries(files),failures=[];let compiled=0,failedExpected=0,outputs=0
 await Promise.all(Array.from({length:4},async()=>{for(;;){const job=jobs.shift();if(!job)return;const [id,f]=job;try{const src=join(dir,id+'.cpp'),bin=join(dir,id+(process.platform==='win32'?'.exe':''));writeFileSync(src,f.code);const r=await run(cxx,['-std=gnu++17','-O2',src,'-o',bin]);if(id==='stl-sets'){assert.notEqual(r.code,0);assert.match(r.err,/conflicting declaration|redeclaration/i);assert.match(r.err,/\bit\b/);failedExpected++;console.log('Confirmed unchanged ordered-set redeclaration error');continue}assert.equal(r.code,0,r.err);compiled++;assert.ok(Object.hasOwn(expected,id),id);assert.equal(normalize(await ok(bin,[],'',10000)),expected[id],id);outputs++;console.log('PASS original '+id)}catch(e){failures.push(e);console.error(id,e.message)}}}))
 if(failures.length)throw new AggregateError(failures,'STL driver checks failed')
 assert.deepEqual([compiled,failedExpected,outputs],[21,1,21])
 const f=files['stl-sort-2'],range=f.functions[0],excerpt=f.code.split('\n').slice(range.start-1,range.end).join('\n')
 const cpp='#include <algorithm>\n#include <cassert>\n#include <iostream>\n#include <random>\n#include <utility>\n#include <vector>\nusing namespace std;\n'+excerpt+`
 int main(){
  vector<pair<int,int>> pairs;
  for(int a=-2;a<=2;++a)for(int b=-2;b<=2;++b)pairs.emplace_back(a,b);
  size_t comparisons=0,triples=0,sorts=0;
  auto expected=[](auto x,auto y){return x.second!=y.second?x.second<y.second:x.first>y.first;};
  for(auto x:pairs){assert(!comp(x,x));for(auto y:pairs){assert(comp(x,y)==expected(x,y));assert(!(comp(x,y)&&comp(y,x)));++comparisons;for(auto z:pairs){if(comp(x,y)&&comp(y,z))assert(comp(x,z));++triples;}}}
  mt19937 rng(53322);
  for(int n=0;n<=100;++n){vector<pair<int,int>> a(n);for(auto& x:a)x={int(rng()%9)-4,int(rng()%9)-4};auto b=a;sort(a.begin(),a.end(),comp);sort(b.begin(),b.end(),expected);assert(a==b);++sorts;}
  cout<<comparisons<<" comparator pairs, "<<triples<<" transitivity triples and "<<sorts<<" sorted arrays passed.\\n";
 }
 `
 const src=join(dir,'comparator.cpp'),bin=join(dir,process.platform==='win32'?'comparator.exe':'comparator');writeFileSync(src,cpp);await ok(cxx,['-std=c++20','-Wall','-Wextra','-Werror','-pedantic-errors','-O2',src,'-o',bin]);console.log((await ok(bin,[],'',10000)).trim());console.log('All '+compiled+' buildable GNU++17 original programs compiled and produced the expected fixed output; '+failedExpected+' documented compile failure confirmed.')
}finally{rmSync(dir,{recursive:true,force:true})}
