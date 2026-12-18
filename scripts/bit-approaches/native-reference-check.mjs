/** Optional native C++ smoke test: all 25 Bit Manipulation reference implementations, independent of original-source review. */
import { registerHooks } from 'node:module'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn } from 'node:child_process'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=new Map(problems.filter(p=>editorials[p.id].module==='bit-manipulation').map(p=>[p.id,p]))
// Deterministic, independent BigInt and small exhaustive oracles.
const extra={}
function add(id,input,expected){
 if(!chosen.has(id))throw Error('Unknown bit-manipulation ID '+id)
 const entries=extra[id]??(extra[id]=[])
 if(![...chosen.get(id).samples,...entries].some(e=>e.input===input))entries.push({input,expected:String(expected)})
}
const mask=4294967295n,signed=x=>BigInt.asIntN(32,x),u=x=>BigInt.asUintN(32,x)
const arr=a=>a.length+'\n'+a.join(' ')+'\n'
const pop=x=>[...x.toString(2)].filter(c=>c==='1').length
let seed=0x53a310
const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return BigInt(seed)}
const words=[0n,1n,2n,7n,8n,1073741824n,2147483647n,2147483648n,2147483649n,4294967294n,mask,0xaaaaaaaan,0x55555555n,...Array.from({length:32},random)]
for(let i=0;i<words.length;i++){
 const a=words[i],b=words[(i*7+5)%words.length],k=i<32?i:31-i%32,bit=1n<<BigInt(k)
 const input=a+'\n',ak=a+' '+k+'\n',ab=a+' '+b+'\n'
 add('bit-decimal-binary',input,a.toString(2))
 add('bit-binary-decimal',a.toString(2).padStart(32,'0')+'\n',a)
 add('bit-complements',input,(mask^a)+' '+u(-a))
 add('bit-operators',a+' '+b+' '+k+'\n',[a&b,a|b,a^b,mask^a,u(a<<BigInt(k)),a>>BigInt(k)].join(' '))
 add('bit-xor-swap',ab,b+' '+a)
 add('bit-check-bit',ak,(a&bit)!==0n?'YES':'NO')
 add('bit-even-odd',signed(a)+'\n',signed(a)%2n===0n?'EVEN':'ODD')
 add('bit-power-of-two',input,a!==0n&&pop(a)===1?'YES':'NO')
 add('bit-power-of-two',signed(a)+'\n',signed(a)>0n&&pop(a)===1?'YES':'NO')
 add('bit-set-bit',ak,a|bit)
 add('bit-clear-bit',ak,a&(mask^bit))
 add('bit-toggle-bit',ak,a^bit)
 const bin=a.toString(2).padStart(32,'0')
 const zero=bin.lastIndexOf('0'),one=bin.lastIndexOf('1')
 add('bit-set-rightmost-unset',input,zero<0?a:BigInt('0b'+bin.slice(0,zero)+'1'+bin.slice(zero+1)))
 add('bit-clear-rightmost-set',input,one<0?a:BigInt('0b'+bin.slice(0,one)+'0'+bin.slice(one+1)))
 add('bit-popcount',input,pop(a))
 add('bit-min-bit-flips',ab,pop(a^b))
 const hi=a>mask-31n?mask:a+31n
 let xorr=0n;for(let j=a;j<=hi;j++)xorr^=j
 add('bit2-xor-range',a+' '+hi+'\n',xorr)
 if(signed(b)!==0n){let q=signed(a)/signed(b);q=q>2147483647n?2147483647n:q<-2147483648n?-2147483648n:q;add('bit2-divide-integers',signed(a)+' '+signed(b)+'\n',q)}
}
for(let i=0;i<32;i++){
 const a=1n<<BigInt(i)
 add('bit-check-bit',a+' '+i+'\n','YES')
 add('bit-check-bit','0 '+i+'\n','NO')
 add('bit-power-of-two',a+'\n','YES')
 add('bit-set-bit','0 '+i+'\n',a)
 add('bit-clear-bit',mask+' '+i+'\n',mask^a)
 add('bit-toggle-bit','0 '+i+'\n',a)
}
let xor=0n
for(let i=0n;i<=100n;i++){if(i)xor^=i;add('bit2-xor-one-to-n',i+'\n',xor)}
for(const [x,result] of [[mask,0n],[mask-1n,mask],[mask-2n,1n],[mask-3n,mask-3n],[2147483648n,2147483648n]])add('bit2-xor-one-to-n',x+'\n',result)
for(const [lo,hi] of [[0n,mask],[0n,0n],[mask,mask],[2147483648n,2147483651n]])add('bit2-xor-range',lo+' '+hi+'\n',lo===0n&&hi===mask?0n:lo===hi?lo:0n)
for(const [x,y] of [[-2147483648n,1n],[-2147483648n,-1n],[-2147483648n,-2147483648n],[2147483647n,-1n],[1n,-2147483648n],[0n,7n],[7n,-3n],[-7n,3n],[-7n,-3n]]){
 const q=x/y;add('bit2-divide-integers',x+' '+y+'\n',q>2147483647n?2147483647n:q)
}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Number(random()%BigInt(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
for(let i=0;i<32;i++){
 const values=[...new Set([signed(words[i]),signed(words[i+1]),signed(words[i+2]),signed(random()),signed(random())])]
 const x=values[0],y=values.find(v=>v!==x),others=values.filter(v=>v!==x&&v!==y)
 add('bit2-single-number-i',arr(shuffle([x,...[y,...others].flatMap(v=>[v,v])])),x)
 add('bit2-single-number-ii',arr(shuffle([x,...[y,...others].flatMap(v=>[v,v,v])])),x)
 add('bit2-single-number-iii',arr(shuffle([x,y,...others.flatMap(v=>[v,v])])),[x,y].sort((a,b)=>a<b?-1:1).join(' '))
 const length=i%9,subsetValues=Array.from({length},(_,j)=>i*11-j*3)
 // Build the same order by doubling the previous list, rather than bit testing.
 let subsets=[[]]
 for(const value of subsetValues)subsets=[...subsets,...subsets.map(s=>[...s,value])]
 add('bit2-subsets',arr(subsetValues),subsets.map(s=>s.join(' ')||'EMPTY').join(' | '))
 const len=i*29,s=Array.from({length:len},()=>String((random()>>16n)&1n)).join('')
 const p0='01'.repeat(Math.ceil(len/2)).slice(0,len),p1='10'.repeat(Math.ceil(len/2)).slice(0,len)
 const mismatch=p=>[...s].filter((v,j)=>v!==p[j]).length
 add('bit2-alternating-binary',s+'\n',Math.min(mismatch(p0),mismatch(p1)))
 const size=1+i*3,rows=Array.from({length:size},()=>Array.from({length:size},()=>String((random()>>16n)&1n)).join(''))
 const diagonal=rows.map((r,j)=>r[j]==='0'?'1':'0').join('')
 add('bit2-unique-binary',arr(rows),diagonal)
}
add('bit2-alternating-binary','1'.repeat(1000)+'\n',500)
add('bit2-alternating-binary','01'.repeat(500)+'\n',0)
add('bit2-unique-binary',arr(Array(100).fill('0'.repeat(100))),'1'.repeat(100))
add('bit2-unique-binary',arr(Array(100).fill('1'.repeat(100))),'0'.repeat(100))
add('bit2-single-number-ii',arr([1,1,1,2]),2)
add('bit2-single-number-iii',arr([3,2]),'2 3')
for(const x of [-2,-1,-0.5,0.5,1,2,4])for(const n of [-7,-3,0,1,4,7]){const value=x**n;if(Math.abs(value)<=1000000&&Math.abs(Math.abs(value)*1e6%1-0.5)>=0.1)add('bit2-binary-power',x+' '+n+'\n',value.toFixed(6))}
for(const [x,n,result] of [[0,0,'1.000000'],[0,2147483647,'0.000000'],[-1,-2147483648,'1.000000'],[-1,2147483647,'-1.000000'],[1,2147483647,'1.000000']])add('bit2-binary-power',x+' '+n+'\n',result)
const scratch=mkdtempSync(join(tmpdir(),'dsaverse-format-'))
function run(command,args,input,timeout){
 return new Promise((resolve,reject)=>{
  const child=spawn(command,args,{stdio:['pipe','pipe','pipe']})
  let stdout='',stderr=''
  const timer=setTimeout(()=>{child.kill();reject(Error('Timed out: '+command))},timeout)
  child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8')
  child.stdout.on('data',c=>{stdout+=c})
  child.stderr.on('data',c=>{stderr+=c})
  child.on('error',e=>{clearTimeout(timer);reject(e)})
  child.on('close',code=>{clearTimeout(timer);if(code===0)resolve(stdout);else reject(Error(command+' returned '+code+'\n'+stderr))})
  child.stdin.on('error',()=>{});child.stdin.end(input??'')
 })
}
let cases=0,compiled=0,edgeCases=0
const tasks=[...chosen.values()]
try{
 await Promise.all(Array.from({length:4},async()=>{
   for(;;){
    const p=tasks.shift();if(!p)return
    const source=join(scratch,p.id+'.cpp'),bin=join(scratch,p.id+(process.platform==='win32'?'.exe':''))
    writeFileSync(source,formatSolution(editorials[p.id].solution))
    await run(process.env.CXX||'g++',['-std=c++20','-Wall','-Wextra','-Werror','-pedantic-errors','-O2',source,'-o',bin],null,60000)
    compiled++
    for(const sample of [...p.samples,...(extra[p.id]??[])]){
      const actual=await run(bin,[],sample.input,5000)
      if(!matchesProblemOutput(actual,sample.expected,p.id))throw Error(p.id+' output mismatch for '+JSON.stringify(sample.input.slice(0,100))+': '+JSON.stringify(actual.slice(0,100))+' vs '+JSON.stringify(sample.expected.slice(0,100)))
      cases++;if(!p.samples.includes(sample))edgeCases++
    }
    console.log('PASS '+p.id+' ('+editorials[p.id].module+')')
   }
 }))
 console.log('Compiled '+compiled+' formatted solutions; '+cases+' total cases passed, including '+edgeCases+' additional edge cases.')
}finally{rmSync(scratch,{recursive:true,force:true})}
