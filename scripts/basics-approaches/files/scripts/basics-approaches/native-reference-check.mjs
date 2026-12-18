/** Optional native verification of every formatted Practice reference using independent oracles. */
import {registerHooks} from 'node:module'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
export const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
export const chosen=problems.filter(p=>editorials[p.id].module==='basics');assert.equal(chosen.length,31)
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ',words=a=>a.join(' '),rows=a=>a.join('\n')
const star=k=>'*'.repeat(k),sp=k=>' '.repeat(k),nums=k=>seq(k,i=>i+1),alpha=k=>letters.slice(0,k).split('')
const pyramid=(n,k,fill=star)=>sp(n-k)+fill(2*k-1)
const wing=(n,k)=>star(k)+sp(2*(n-k))+star(k)
export function patternOracle(i,n){
 const ks=nums(n),mirror=[...ks,...ks.slice(0,-1).reverse()]
 switch(i){
  case 9:return rows(ks.map(()=>words(seq(n,()=>'*'))))
  case 10:return rows(ks.map(k=>words(seq(k,()=>'*'))))
  case 11:return rows(ks.map(k=>words(nums(k))))
  case 12:return rows(ks.map(k=>words(seq(k,()=>k))))
  case 13:return rows([...ks].reverse().map(k=>words(seq(k,()=>'*'))))
  case 14:return rows([...ks].reverse().map(k=>words(nums(k))))
  case 15:case 16:return rows(ks.map(k=>pyramid(n,k)))
  case 17:return rows([...ks].reverse().map(k=>pyramid(n,k)))
  case 18:return rows(mirror.map(k=>pyramid(n,k)))
  case 19:return rows(mirror.map(k=>words(seq(k,()=>'*'))))
  case 20:return rows(ks.map(k=>words(seq(k,c=>(k+c)%2))))
  case 21:return rows(ks.map(k=>nums(k).join('')+sp(2*(n-k))+nums(k).reverse().join('')))
  case 22:return rows(ks.map(k=>words(seq(k,c=>(k-1)*k/2+c+1))))
  case 23:return rows(ks.map(k=>words(alpha(k))))
  case 24:return rows([...ks].reverse().map(k=>words(alpha(k))))
  case 25:return rows(ks.map(k=>words(seq(k,()=>letters[k-1]))))
  case 26:return rows(ks.map(k=>sp(n-k)+letters.slice(0,k)+alpha(k-1).reverse().join('')))
  case 27:return rows(ks.map(k=>words(alpha(n).slice(n-k))))
  case 28:return rows([...ks].reverse().concat(ks).map(k=>wing(n,k)))
  case 29:return rows(mirror.map(k=>wing(n,k)))
  case 30:return rows(seq(n,i=>i===0||i===n-1?star(n):'*'+sp(n-2)+'*'))
  case 31:return rows(seq(2*n-1,i=>words(seq(2*n-1,j=>1+Math.max(Math.abs(i-n+1),Math.abs(j-n+1))))))
  default:throw Error('unknown pattern '+i)
 }
}
let seed=53323;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n}
const value=()=>rnd(2000001)-1000000
const word=n=>seq(n,()=>letters[rnd(26)]).join('')
const fixture=(input,expected)=>({input:input+'\n',expected:String(expected)})
export function fixtures(p){
 const i=Number(p.id.slice(-2))
 if(i>=9){const max=Number(p.contract.match(/n ≤ (\d+)/)[1]);return seq(max,j=>fixture(String(j+1),patternOracle(i,j+1)))}
 switch(i){
  case 1:return [['A',0],['Z'.repeat(30),120],...seq(36,()=>[word(1+rnd(30)),rnd(121)])].map(([name,age],j)=>fixture(name+(j%2?'\n':' ')+age,'Hello '+name+'! You are '+age+' years old.'))
  case 2:{const vals=[[2147483647,'9223372036854775807','Z',1000,-1000],[-2147483648,'-9223372036854775808','a',-1000,1000],[0,'0','Q',0,0],...seq(36,()=>[value(),String(value()),word(1),(rnd(16001)-8000)/8,(rnd(16001)-8000)/8])]
   return vals.map(([a,b,c,d,e])=>fixture([a,b,c,d,e].join(' '),rows([a,b,c,d.toFixed(3),e.toFixed(9)])))}
  case 3:return [['a','b','c'],['A'.repeat(100),'left','right'],['x  y','one','two'],...seq(36,()=>[word(10)+' '+word(20),word(1+rnd(25)),word(1+rnd(25))])].map(([line,a,b])=>fixture(line+'\n'+a+' '+b,rows([line,a,a+' '+b])))
  case 4:return [[-1000000,-1000000,-1000000],[1000000,1000000,1000000],[1,2,2],[2,1,2],[2,2,1],...seq(36,()=>seq(3,value))].map(a=>fixture(words(a),Math.max(...a)))
  case 5:return [seq(11,()=>-1000000),seq(11,()=>1000000),...seq(36,()=>seq(11,value))].map(a=>fixture(words(a.slice(0,5))+'\n'+words(a.slice(5,8))+'\n'+words(a.slice(8)),rows([a[1],a[1]+5,a[9]])))
  case 6:return ['A','x','X'.repeat(100),'xray',...seq(36,()=>word(1+rnd(100)))].map(s=>fixture(s,rows([s,'x'+s.slice(1)])))
  case 7:return seq(100,j=>fixture(String(j+1),rows(seq(3,()=>words(seq(j+1,i=>i))))))
  case 8:return [-1000000,1000000,0,-1,...seq(36,value)].map(x=>fixture(String(x),words([x+1,x,x+1])))
 }
}
export function run(cmd,args,input='',timeout=60000){
 return new Promise((resolve,reject)=>{const child=spawn(cmd,args,{stdio:['pipe','pipe','pipe']});let out='',err='';const timer=setTimeout(()=>{child.kill();reject(Error('Timeout '+cmd))},timeout);for(const [stream,set] of [[child.stdout,c=>out+=c],[child.stderr,c=>err+=c]]){stream.setEncoding('utf8');stream.on('data',c=>{set(c);if(out.length+err.length>4*1024*1024){child.kill();reject(Error('Output limit'))}})}child.on('error',e=>{clearTimeout(timer);reject(e)});child.on('close',code=>{clearTimeout(timer);resolve({code,out,err})});child.stdin.on('error',()=>{});child.stdin.end(input)})
}
export async function verify(mode='reference',originals){
 const dir=mkdtempSync(join(tmpdir(),'dsaverse-basics-'+mode+'-'))
 const jobs=chosen.map(p=>({p,cases:fixtures(p)})),failures=[]
 let compiled=0,cases=0,additional=0,mismatches=0,expectedRejects=0
 try{
 await Promise.all(Array.from({length:4},async()=>{for(;;){const job=jobs.shift();if(!job)return;const {p,cases:extra}=job,i=Number(p.id.slice(-2)),src=join(dir,p.id+'.cpp'),bin=join(dir,p.id+(process.platform==='win32'?'.exe':''))
  try{
   const isOriginal=mode==='original'
   writeFileSync(src,isOriginal?originals[p.id].code:formatSolution(editorials[p.id].solution))
   const flags=isOriginal?['-std=gnu++20','-Wall','-Wextra','-Werror=return-type','-O2']:['-std=c++20','-Wall','-Wextra','-Werror','-pedantic-errors','-O2']
   const cc=await run(process.env.CXX||'g++',[...flags,src,'-o',bin])
   if(isOriginal&&i===8){assert.notEqual(cc.code,0);assert.match(cc.err,/return/i);expectedRejects++;console.log('EXPECTED REJECT '+p.id+' missing returns');continue}
   assert.equal(cc.code,0,cc.err);compiled++
   let selected=[...p.samples,...extra]
   // Use only int32-safe long values for portable original tests; reference covers full int64.
   if(isOriginal&&i===2)selected=selected.filter(s=>{const b=BigInt(s.input.trim().split(/\s+/)[1]);return b>=-2147483648n&&b<=2147483647n})
   if(isOriginal&&i===7)selected=[p.samples[0],p.samples[1]]
   let passed=0,diff=0;const seen=new Set
   for(const s of selected){if(seen.has(s.input.trim()))continue;seen.add(s.input.trim())
    let expected=s.expected,shouldMatch=true
    if(isOriginal){
     const toks=s.input.trim().split(/\s+/)
     if(i===1){expected='Hello \n'+toks[0]+'! You are '+toks[1]+' years old.\nhow are you??';shouldMatch=false}
     if(i===3){const [line,rest]=s.input.trimEnd().split('\n'),[a,b]=rest.trim().split(/\s+/);expected=line+'\ncase 1: '+a+'\ncase 2: '+a+' '+b;shouldMatch=false}
     if(i===4){expected='largest number : '+s.expected;shouldMatch=false}
     if(i===7){expected=rows(seq(3,()=>rows(seq(5,j=>'Dhaval '+j))));shouldMatch=false}
     if(i===27){const n=Number(toks[0]);expected=rows(seq(n,k=>words(seq(k+1,c=>String.fromCharCode(69-k+c)))));shouldMatch=n===5}
    }
    const result=await run(bin,[],s.input,10000);assert.equal(result.code,0,result.err)
    assert.ok(matchesProblemOutput(result.out,expected,p.id),p.id+' input='+s.input.slice(0,100)+' expected='+expected.slice(0,100)+' actual='+result.out.slice(0,100))
    assert.equal(matchesProblemOutput(result.out,s.expected,p.id),shouldMatch,p.id+' grading mismatch expectation '+s.input.trim())
    cases++;passed++;if(!p.samples.includes(s))additional++;if(!shouldMatch){mismatches++;diff++}
   }
   console.log('PASS '+p.id+' ('+passed+' cases'+(diff?', '+diff+' expected Practice mismatches':'')+')')
  }catch(e){failures.push(e);console.error(p.id,e.message)}
 }}))
 if(failures.length)throw new AggregateError(failures,'Basics '+mode+' checks failed')
 console.log(JSON.stringify({mode,compiled,cases,additional,mismatches,expectedRejects}))
 }finally{rmSync(dir,{recursive:true,force:true})}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await verify()
