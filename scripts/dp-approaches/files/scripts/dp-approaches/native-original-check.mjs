/** GNU++17 syntax audit of all pinned, unedited files, including their drivers.
 * Only the known non-compiling line may fail. Then exercise selected
 * excerpts directly, excluding the invalid LCS recursive implementation. */
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync,mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync,execFileSync} from 'node:child_process'
const files=JSON.parse(readFileSync(new URL('../../apps/web/public/approach-sources/dp.json',import.meta.url),'utf8')).files
const dir=mkdtempSync(join(tmpdir(),'dsaverse-dp-'))
const cxx=process.env.CXX||'g++'
const flags=['-std=gnu++17','-O0','-I',dir]
const broken=new Map([['dp-lcs-length',137]])
try{
 // Local precompiled standard header keeps the per-file syntax checks quick.
 mkdirSync(join(dir,'bits'))
 const header=join(dir,'bits','stdc++.h')
 writeFileSync(header,'#include_next <bits/stdc++.h>\n')
 execFileSync(cxx,['-std=gnu++17','-O0','-x','c++-header',header,'-o',header+'.gch'],{stdio:'inherit',timeout:90000})
 let pass=0,known=0
 for(const [id,file] of Object.entries(files)){
  const src=join(dir,id+'.cpp')
  writeFileSync(src,file.code)
  const r=spawnSync(cxx,[...flags,'-fsyntax-only',src],{encoding:'utf8',timeout:60000,env:{...process.env,LC_ALL:'C'}})
  if(r.error)throw r.error
  if(broken.has(id)){
   const line=broken.get(id)
   assert.match(file.code.split('\n')[line-1],/^\s*sxreturn.*\s*$/)
   const errors=r.stderr.split('\n').filter(l=>l.includes('error:'))
   assert.ok(r.status===1 && errors.length && errors.every(x=>x.includes('.cpp:'+line+':')),id+' '+r.stderr)
   console.log('KNOWN compile error in '+id+' at line '+line)
   known++
  }else{
   assert.equal(r.status,0,id+' '+r.stderr)
   pass++
  }
 }
 assert.deepEqual([pass,known],[57,1])
 console.log(pass+' original files passed GNU++17 syntax checks. '+known+' known errors confirmed.')
 // Compile isolated original definitions and run one shared small fixture through
 // every reviewed valid implementation. Known broken excerpts are never called.
 const {registerHooks}=await import('node:module')
 registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/approach-model.ts')&&s==='./reviewed-approaches')return n(s+'.ts',c);return n(s,c)}})
 const {reviewedApproaches}=await import('../../apps/web/src/roadmap/reviewed-approaches.ts')
 const {problems}=await import('../../apps/web/src/arena/problems.ts')
 const ids=problems.filter(p=>Object.hasOwn(files,p.id)).map(p=>p.id)
 let definitions='#include <bits/stdc++.h>\nusing namespace std;\n'
 let main='int main(){\n'
 let probes=0,knownResult=0
 const quoted=x=>JSON.stringify(x)
 const vec=xs=>'{'+xs.join(',')+'}'
 for(const [index,id] of ids.entries()){
  const i=index+1
  const file=files[id],p=problems.find(x=>x.id===id),ns='d'+i
  let lines=file.code.split('\n')
  if(id==='dp-lcs-length'){
   const invalid=file.functions.filter(f=>['solve','recursion'].includes(f.name))
   for(const f of invalid)for(let row=f.start-1;row<f.end;row++)lines[row]=''
  }
  const original=lines.join('\n').replace(/^\s*#include[^\n]*$/gm,'').split(/^\s*int\s+main\s*\(/m)[0]
  definitions+='\nnamespace '+ns+' {\n'+original+'\n}\n'
  const sample=p.samples[0],tokens=sample.input.trim().split(/\s+/),n=Number(tokens[0]),a=tokens.slice(1,n+1),k=tokens[n+1]
  let declarations='',args=''
  function v(name,x){declarations+='vector<int> '+name+'='+vec(x)+';\n'}
  function m(name,rows,type='int'){declarations+='vector<vector<'+type+'>> '+name+'='+vec(rows.map(r=>vec(type==='char'?r.map(x=>"'"+x+"'"):r)))+';\n'}
  if(i<=2){args=String(n);declarations+='vector<int> cache('+ (n+1) +',-1);\n'}
  else if([3,4,5,6,14,15,16,17,18,19,21,22,24,36,37,38,39,40,41,42,43,44,45,46,47,49,50,51,53,56].includes(i)){
   v('a',a);args='a'
   if([3,4,5].includes(i))declarations+='vector<int> cache('+n+',-1);\n'
   if([4,14,17,18,19,21,22,42,56].includes(i))args+=' ,'+k
   if(i===40)args=k+',a'
   if(i===49)args=n+',a'
  }else if(i===8){args=tokens.join(',')}
  else if([7,9,10,11,12,13,57,58].includes(i)){
   const grid=sample.input.trim().split('\n').slice(1).map(r=>r.trim().split(/\s+/))
   m('grid',grid,i===57?'char':'int');args=i===7?n+',grid':'grid'
  }else if(i===20||i===23){
   v('w',tokens.slice(2,n+2));v('values',tokens.slice(n+2,2*n+2))
   args=i===20?tokens[1]+',values,w':'values,w,'+tokens[1]
  }else if(i>=25&&i<=35||i===54||i===55){
   declarations+='string s='+quoted(tokens[0])+', t='+quoted(tokens[1]??'')+';\n'
   args=[28,29,54,55].includes(i)?'s':'s,t'
  }else if(i===48){declarations+='vector<string> words='+vec(a.map(quoted))+';\n';args='words'}
  else if(i===52){v('cuts',tokens.slice(2));args=n+',cuts'}
  else throw Error('Missing fixture '+id)
  for(const o of reviewedApproaches[id]){
   if(id==='dp-lcs-length'&&o.relatedOnly)continue
   const member=[47,57,58].includes(i)?'Solution().':''
   let call=member+o.sourceName+'('+args+')'
   if(o.sourceName==='solve'){
    if(i===2)call='solve('+n+',cache)'
    else call='solve('+(n-1)+',a,cache'+(i===4?','+k:'')+')'
   }
   let expect=sample.expected
   if(i===1&&o.sourceName==='tabulation'){expect='-2';knownResult++}
   if(i===46||i===47)expect='vector<int>'+vec(expect.split(' '))
   else if(i===26||i===32)expect=quoted(expect)
   else if(expect==='YES'||expect==='NO')expect=expect==='YES'?'true':'false'
   // Fresh input for each variant, including mutating implementations.
   main+='{using namespace '+ns+';\n'+declarations+'if(('+call+') != ('+expect+')){cerr << '+quoted(id+' '+o.sourceName+' failed')+' << endl; return 1;}\n}\n'
   probes++
  }
 }
 // These defined, representable examples document genuine original behavior,
 // not a requirement that incorrect originals match the expanded practice contract.
 main+=`
 {vector<int> a{-5,-1,10};assert(d5::tabulation(a)==5);}
 {vector<int> a{-7};assert(d6::houseRobber2(a)==-7);}
 {vector<vector<int>> a{{-200000000},{-200000000}};assert(d13::tabulation(a)==-100000000);}
 {vector<int> a{1000,1000,2000};assert(d51::tabulation(a)==1000000000);}
 {vector<int> a{-5,-2,-7};assert(d56::tabulation(a,2)==0);}
 {vector<int> a;assert(d44::lengthOfLIS(a)==1);}
 {vector<string> a;assert(d48::longestStrChain(a)==1);}
 {vector<int> a{0,0,1};assert(d17::tabulation(a,1)==4);}
 {vector<int> a{2,2};assert(d43::spaceOptimized(a)==1);}
 cout << "All original behavior probes passed." << endl;
 return 0; }
 `
 const src=join(dir,'probes.cpp'),bin=join(dir,process.platform==='win32'?'probes.exe':'probes')
 writeFileSync(src,definitions+'\n'+main)
 execFileSync(cxx,[...flags,'-w',src,'-o',bin],{stdio:'inherit',timeout:90000})
 execFileSync(bin,[],{stdio:'inherit',timeout:20000})
 assert.equal(probes,173)
 console.log(probes+' reviewed original variants exercised (including '+knownResult+' expected incorrect result); 9 supplemental behavior probes passed.')

}finally{rmSync(dir,{recursive:true,force:true})}
