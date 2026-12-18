/** Optional native C++ verification: all nine Maths practice reference programs. */
import {registerHooks} from 'node:module'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=problems.filter(p=>editorials[p.id].module==='maths')
assert.equal(chosen.length,9)
const prime=n=>{if(n<2)return false;for(let i=2;i*i<=n;++i)if(n%i===0)return false;return true}
const gcd=(a,b)=>{while(b!==0)[a,b]=[b,a%b];return a}
const rev=n=>{const r=BigInt(String(Math.abs(n)).split('').reverse().join(''))*BigInt(n<0?-1:1);return r< -2147483648n||r>2147483647n?0:String(r)}
const arm=n=>{const s=String(n);return [...s].reduce((sum,c)=>sum+BigInt(c)**BigInt(s.length),0n)===BigInt(n)}
const divisors=n=>{const a=[];for(let i=1;i*i<=n;i++)if(n%i===0){a.push(i);if(i!==n/i)a.push(n/i)}return a.sort((a,b)=>a-b).join(' ')}
const factors=n=>{const a=[];for(let i=2;i*i<=n;i++)if(n%i===0){a.push(i);while(n%i===0)n/=i}if(n>1)a.push(n);return a.join(' ')||'NONE'}
const countPrimes=n=>{let count=0;for(let i=2;i<n;i++)if(prime(i))count++;return count}
const yn=b=>b?'YES':'NO'
const signed=[-2147483648,-2147483647,-1534236469,-121,-10,-1,0,1,2,9,10,11,100,101,120,121,1000000000,1000000001,1534236469,2147483647]
const positive=[1,2,3,4,6,12,25,36,49,64,84,97,100,1024,99991,999983,999999937,1000000000]
let seed=53320
const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
const make=(values,oracle)=>values.map(n=>({input:n+'\n',expected:String(oracle(n))}))
const extra={
 'maths-count-digits':make([...signed,...Array.from({length:30},()=>random(4294967296)-2147483648)],n=>String(Math.abs(n)).length),
 'maths-reverse-number':make([...signed,...Array.from({length:30},()=>random(4294967296)-2147483648)],rev),
 'maths-palindrome':make([...signed,...Array.from({length:30},()=>random(2147483648))],n=>yn(n>=0&&String(n)===String(n).split('').reverse().join(''))),
 'maths-armstrong':make([0,1,9,10,153,370,371,407,1634,8208,9474,54748,92727,93084,548834,1741725,4210818,9800817,9926315,24678050,24678051,88593477,146511208,472335975,534494836,912985153,1999999999,2147483647,...Array.from({length:30},()=>random(2147483648))],n=>yn(arm(n))),
 'maths-divisors':make([...positive,...Array.from({length:30},()=>1+random(1000000))],divisors),
 'maths-gcd':[[0,0],[0,25],[25,0],[1,0],[1,1],[12,18],[48,18],[1000000000,999999937],[701408733,433494437],...Array.from({length:30},()=>[random(1000000001),random(1000000001)])].map(([a,b])=>({input:a+' '+b+'\n',expected:String(gcd(a,b))})),
 'maths-prime':make([...signed,49,97,999983,2147395600,...Array.from({length:30},()=>random(2147483648))],n=>yn(prime(n))),
 'maths-prime-factorization':make([...positive,...Array.from({length:30},()=>1+random(1000000))],factors),
 'maths-sieve':make([0,1,2,3,4,5,10,20,49,50,97,100,1000,10000,...Array.from({length:30},()=>random(10000))],countPrimes)
}
extra['maths-sieve'].push({input:'1000000\n',expected:'78498'})
const dir=mkdtempSync(join(tmpdir(),'dsaverse-maths-reference-'))
function run(cmd,args,{input,timeout=60000}={}){
 const r=spawnSync(cmd,args,{input,encoding:'utf8',timeout,maxBuffer:1024*1024})
 if(r.error)throw r.error
 assert.equal(r.status,0,r.stderr)
 return r.stdout
}
try{
 let cases=0,additional=0
 for(const p of chosen){
  const src=join(dir,p.id+'.cpp'),bin=join(dir,p.id+(process.platform==='win32'?'.exe':''))
  writeFileSync(src,formatSolution(editorials[p.id].solution))
  run(process.env.CXX||'g++',['-std=c++20','-Wall','-Wextra','-Werror','-pedantic-errors','-O2',src,'-o',bin])
  const seen=new Set()
  for(const sample of [...p.samples,...extra[p.id]]){
   if(seen.has(sample.input.trim()))continue
   seen.add(sample.input.trim())
   const actual=run(bin,[],{input:sample.input,timeout:5000})
   assert.ok(matchesProblemOutput(actual,sample.expected,p.id),p.id+' '+sample.input+' got '+actual+' expected '+sample.expected)
   cases++;if(!p.samples.includes(sample))additional++
  }
  console.log('PASS '+p.id+' ('+seen.size+' cases)')
 }
 console.log('Compiled '+chosen.length+' formatted solutions; '+cases+' cases passed ('+additional+' additional).')
}finally{rmSync(dir,{recursive:true,force:true})}
