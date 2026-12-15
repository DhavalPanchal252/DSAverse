import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
import {buildCatalog,titleFor} from './ingest.mjs';
const git=(cwd,...args)=>execFileSync('git',args,{cwd,stdio:'pipe'}).toString().trim();
test('names retain order and readable words',()=>{assert.equal(titleFor('07_Arrays/15_twoSum.cpp'),'Two Sum');assert.equal(titleFor('18_Graphs/1_BFS.cpp'),'BFS');});
test('imports only allowed committed C++ text, preserves contents, replaces old index and stays deterministic',()=>{
 const root=mkdtempSync(join(tmpdir(),'dsa-test-'));const checkout=join(root,'repo'),dest=join(root,'catalog');mkdirSync(checkout);
 try{git(checkout,'init');git(checkout,'config','user.email','test@example.invalid');git(checkout,'config','user.name','Test');git(checkout,'config','core.autocrlf','false');
  const files={'07_Arrays/15_twoSum.cpp':'// sample\nint main() {}\n','04_Recursion/1_Basic/fact.cpp':'// factorial\n','06_Sorting/2_bubble.cpp':'// bubble\n','06_Sorting/10_test.cpp':'// test\n','06_Sorting/test.exe':'binary','assignment-1/test.cpp':'ignored','output/x.cpp':'ignored'};
  for(const [path,content] of Object.entries(files)){const f=join(checkout,path);mkdirSync(dirname(f),{recursive:true});writeFileSync(f,content)}
  git(checkout,'add','.');git(checkout,'commit','-m','fixture');writeFileSync(join(checkout,'06_Sorting/2_bubble.cpp'),'uncommitted');
  const first=buildCatalog(checkout,dest),original=readFileSync(join(dest,'index.json'),'utf8'),data=JSON.parse(original);
  assert.equal(first.total,4);assert.equal(data.counts.sorting,2);assert.equal(data.counts.arrays,1);assert.equal(data.items[1].path,'06_Sorting/2_bubble.cpp');assert.equal(data.items[2].path,'06_Sorting/10_test.cpp');assert.equal(new Set(data.items.map(x=>x.id)).size,4);assert.equal(data.commit,git(checkout,'rev-parse','HEAD'));
  for(const e of data.items)assert.equal(readFileSync(join(dest,'sources',e.id+'.txt'),'utf8'),files[e.path]);
  buildCatalog(checkout,dest);assert.equal(readFileSync(join(dest,'index.json'),'utf8'),original);
  git(checkout,'rm','-f','06_Sorting/10_test.cpp');git(checkout,'commit','-m','remove source');assert.equal(buildCatalog(checkout,dest).total,3);assert.equal(readdirSync(join(dest,'sources')).length,3);
  writeFileSync(join(checkout,'06_Sorting/invalid.cpp'),Buffer.from([255,0,128]));git(checkout,'add','06_Sorting/invalid.cpp');git(checkout,'commit','-m','invalid text');const before=readFileSync(join(dest,'index.json'),'utf8');assert.throws(()=>buildCatalog(checkout,dest));assert.equal(readFileSync(join(dest,'index.json'),'utf8'),before);
 }finally{rmSync(root,{recursive:true,force:true})}
});
