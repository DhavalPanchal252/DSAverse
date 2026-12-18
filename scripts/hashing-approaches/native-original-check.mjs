/** Optional GCC verification of exact original functions and unchanged Hashing drivers. */
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const files=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/hashing.json',import.meta.url),'utf8')).files
const dir=mkdtempSync(join(tmpdir(),'dsaverse-hash-original-')),cxx=process.env.CXX||'g++',bins={}
function run(cmd,args,input,timeout=60000){const r=spawnSync(cmd,args,{input,encoding:'utf8',timeout,maxBuffer:4*1024*1024,env:{...process.env,LC_ALL:'C'}});if(r.error)throw r.error;return r}
function ok(cmd,args,input,timeout){const r=run(cmd,args,input,timeout);assert.equal(r.status,0,r.stderr);return r.stdout}
try{
 let cpp='#include <algorithm>\n#include <cassert>\n#include <iostream>\n#include <random>\n#include <string>\n#include <vector>\nusing namespace std;\n'
 const vla=new Set(['hashing-linear-frequency','hashing-integer-table','hashing-map-frequency','hashing-frequency-extrema'])
 for(const [id,f] of Object.entries(files)){
  const src=join(dir,id+'.cpp'),bin=join(dir,id+(process.platform==='win32'?'.exe':''));writeFileSync(src,f.code)
  ok(cxx,['-std=gnu++17','-O2',src,'-o',bin]);bins[id]=bin
  const strict=run(cxx,['-std=c++20','-pedantic-errors','-fsyntax-only',src]);if(vla.has(id)){assert.notEqual(strict.status,0,id);assert.match(strict.stderr,/variable length array|variable-length array/i)}else assert.equal(strict.status,0,strict.stderr)
  cpp+='namespace '+id.replaceAll('-','_')+' {\n'+f.functions.map(h=>f.code.split('\n').slice(h.start-1,h.end).join('\n')).join('\n')+'\n}\n'
 }
 let drivers=0
 const check=(id,input,expected)=>{assert.equal(ok(bins['hashing-'+id],[],input,5000).trim(),expected,id);drivers++}
 check('linear-frequency','5\n2 1 2 4 2\n','3');check('linear-frequency','3\n-2 -2 0\n','0')
 check('integer-table','4\n0 12 0 12\n4\n0 12 1 12\n','2\n2\n0\n2')
 check('integer-table','1\n0\n3\n12 0 12\n','0\n1\n0')
 check('character-scan','Aa!aA  ~\na\n','2');check('character-scan','\nA\n','0')
 check('character-table','Aa!aA  ~\n5\na A ! ~ z\n','2\n2\n1\n1\n0');check('character-table','\n2\n! A\n','0\n0');check('character-table','   \n2\na ~\n','0\n0')
 const map=ok(bins['hashing-map-frequency'],[],'5\n-2 -2 7 0 7\n5\n-2 9 9 7 0\n',5000).trim().split('\n');assert.deepEqual(new Map(map.slice(0,3).map(x=>x.split('->').map(Number))),new Map([[-2,2],[7,2],[0,1]]));assert.deepEqual(map.slice(3),['2','0','0','2','1']);drivers++
 check('frequency-extrema','6\n-1 -1 -2 -2 0 0\n','-2 -> 2\n-1 -> 2\n0 -> 2\nElement with highest freq: -2 (count: 2)\nElement with lowest freq: -2 (count: 2)')
 check('frequency-extrema','1\n-1\n','-1 -> 1\nElement with highest freq: -1 (count: 1)\nElement with lowest freq: -1 (count: 1)')
 check('frequency-extrema','5\n4 4 2 2 9\n','2 -> 2\n4 -> 2\n9 -> 1\nElement with highest freq: 2 (count: 2)\nElement with lowest freq: 9 (count: 1)')
 // Exact function excerpts: test many keys independently against std::count.
 cpp+=`int main(){
 size_t cases=0; mt19937 rng(53321);
 for(int n=0;n<=100;++n){vector<int>a(n);for(int& x:a)x=int(rng()%21)-10;for(int k=-12;k<=12;++k){assert(hashing_linear_frequency::hashh(k,a.data(),n)==count(a.begin(),a.end(),k));++cases;}}
 for(int n=0;n<=100;++n){string s;for(int i=0;i<n;++i)s+=char(32+rng()%95);for(int k=33;k<=126;++k){assert(hashing_character_scan::hashh(char(k),s)==count(s.begin(),s.end(),char(k)));++cases;}}
 cout<<"Exact function excerpt checks passed: "<<cases<<" cases.\\n";
 }`
 const src=join(dir,'excerpts.cpp'),bin=join(dir,process.platform==='win32'?'excerpts.exe':'excerpts');writeFileSync(src,cpp)
 ok(cxx,['-std=c++20','-pedantic-errors','-O2',src,'-o',bin]);console.log(ok(bin,[],null,60000).trim())
 console.log('All 6 GNU++17 drivers compiled; 4 strict ISO VLA restrictions confirmed. '+drivers+' original driver cases passed (including diagnostics and ties).')
}finally{rmSync(dir,{recursive:true,force:true})}
