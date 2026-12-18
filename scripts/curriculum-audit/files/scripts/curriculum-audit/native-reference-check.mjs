/** Compile the four independent Practice references and compare against independent expected results. */
import {registerHooks} from 'node:module'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const ids=['array-sum','arrays-recursive-bubble-review','bs-insert-position','bs-gas-stations']
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
let seed=53324;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n},signed=bound=>rnd(2*bound+1)-bound
const arrInput=a=>a.length+'\n'+a.join(' ')+'\n'
const fixture=(input,expected)=>({input,expected:String(expected)})
const sum=a=>a.reduce((acc,x)=>acc+BigInt(x),0n)
const sort=a=>[...a].sort((x,y)=>x-y)
const scale=1000000n
function scaledText(x){return (x/scale)+'.'+String(x%scale).padStart(6,'0')}
function exactSingleGap(gap,k){const g=BigInt(gap)*scale,p=BigInt(k)+1n;return scaledText((g+p-1n)/p)}
// For small k and few gaps, exhaustively enumerate allocations of exactly k stations.
// Compare rational gap sizes by cross multiplication, then round the true optimum upward.
function exactGas(a,k){
 const gaps=a.slice(1).map((x,i)=>BigInt(x-a[i]));let best
 function visit(i,remaining,largestNum,largestDen){
  const max=i===gaps.length-1?remaining:0
  for(let used=max;used<=remaining;used++){
   const den=BigInt(used+1),num=gaps[i]
   const [nextNum,nextDen]=num*largestDen>largestNum*den?[num,den]:[largestNum,largestDen]
   if(i===gaps.length-1){
    if(!best||nextNum*best[1]<best[0]*nextDen)best=[nextNum,nextDen]
   }else visit(i+1,remaining-used,nextNum,nextDen)
  }
 }
 visit(0,k,0n,1n);assert.ok(best)
 return scaledText((best[0]*scale+best[1]-1n)/best[1])
}
// An independent certificate for large tests: the returned grid point is feasible;
// its immediate predecessor is infeasible. BigInt avoids rounding or overflow.
function gasCertificate(actual,a,k){
 assert.match(actual,/^(0|[1-9]\d*)\.\d{6}$/)
 const [whole,fraction]=actual.split('.'),grid=BigInt(whole)*scale+BigInt(fraction)
 assert.ok(grid>0n)
 function feasible(d){if(d<=0n)return false;let needed=0n
  for(let i=1;i<a.length;i++){const g=BigInt(a[i]-a[i-1])*scale;const pieces=(g+d-1n)/d;needed+=pieces-1n;if(needed>BigInt(k))return false}
  return true
 }
 assert.ok(feasible(grid),'returned grid point infeasible')
 assert.ok(!feasible(grid-1n),'previous grid point feasible')
}
function gas(a,k,expected){
 return {input:a.length+' '+k+'\n'+a.join(' ')+'\n',expected}
}
function cases(id){
 if(id==='array-sum')return [[1000000],[-1000000],seq(1000,()=>1000000),seq(1000,()=>-1000000),seq(1000,i=>i%2?1000000:-1000000),...seq(100,()=>seq(1+rnd(1000),()=>signed(1000000)))].map(a=>fixture(arrInput(a),sum(a)))
 if(id==='arrays-recursive-bubble-review')return [[-1000000000],[1000000000,-1000000000],seq(1000,i=>i),seq(1000,i=>1000-i),seq(1000,()=>7),seq(1000,i=>i%2?-1000000000:1000000000),...seq(100,()=>seq(1+rnd(200),()=>signed(20)))].map(a=>fixture(arrInput(a),sort(a).join(' ')))
 if(id==='bs-insert-position'){
  const pairs=[[[],0],[[0],-1],[[0],0],[[0],1],[[1,1,1],1],[[1,1,3,3],2],[seq(100000,()=>0),0],[seq(100000,i=>i*2-100000),-1000000000],[seq(100000,i=>i*2-100000),1000000000],[seq(100000,i=>i*2-100000),42],...seq(150,()=>[sort(seq(rnd(500),()=>signed(100))),signed(120)])]
  return pairs.map(([a,k])=>{const i=a.findIndex(x=>x>=k);return fixture(arrInput(a)+k+'\n',i<0?a.length:i)})
 }
 if(id==='bs-gas-stations'){
  const result=[]
  for(let k=0;k<=8;k++)for(const a of [[0,1],[0,10],[0,2,8],[7,9,15,23],[0,1,2,3,4]]) result.push(gas(a,k,exactGas(a,k)))
  for(let i=0;i<120;i++){const a=[rnd(10)];for(let j=1,n=2+rnd(5);j<n;j++)a.push(a.at(-1)+1+rnd(25));const k=rnd(9);result.push(gas(a,k,exactGas(a,k)))}
  for(const [a,k] of [[[0,1000000000],0],[[0,1000000000],1000000000],[[999999999,1000000000],1000000000],[[0,7],1000000000],[[0,1000000000],2]])result.push(gas(a,k,exactSingleGap(a[1]-a[0],k)))
  result.push(gas(seq(100000,i=>i*10000),0,'10000.000000'))
  result.push(gas(seq(100000,i=>i*10000),1000000000))
  result.push(gas([0,1,500000000,999999999,1000000000],999999999))
  return result
 }
 throw Error(id)
}
function run(cmd,args,input='',timeout=60000){
 return new Promise((resolve,reject)=>{
  const child=spawn(cmd,args,{stdio:['pipe','pipe','pipe']});let out='',err=''
  const timer=setTimeout(()=>{child.kill();reject(Error('Timeout '+cmd))},timeout)
  child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8')
  child.stdout.on('data',c=>{out+=c;if(out.length+err.length>4*1024*1024){child.kill();reject(Error('Output limit'))}})
  child.stderr.on('data',c=>{err+=c;if(out.length+err.length>4*1024*1024){child.kill();reject(Error('Output limit'))}})
  child.on('error',e=>{clearTimeout(timer);reject(e)})
  child.on('close',code=>{clearTimeout(timer);code===0?resolve(out):reject(Error(cmd+' returned '+code+'\n'+err))})
  child.stdin.on('error',()=>{});child.stdin.end(input)
 })
}
const dir=mkdtempSync(join(tmpdir(),'dsaverse-curriculum-audit-'))
try{
 let total=0,additional=0,certificates=0
 for(const id of ids){
  const p=problems.find(p=>p.id===id);assert.ok(p)
  const src=join(dir,id+'.cpp'),bin=join(dir,id+(process.platform==='win32'?'.exe':''))
  writeFileSync(src,formatSolution(editorials[id].solution))
  await run(process.env.CXX||'g++',['-std=c++20','-Wall','-Wextra','-Werror','-pedantic-errors','-O2',src,'-o',bin])
  const published=p.samples.map(s=>({...s,published:true})),fixtures=[...published,...cases(id)]
  const seen=new Set;let checked=0
  for(const c of fixtures){
   const key=c.input.trim().replace(/\s+/g,' ')
   if(seen.has(key)){
    // Even if an independently generated test duplicates a sample, its oracle must agree.
    if(c.expected!==undefined){const prev=fixtures.find(f=>f.input.trim().replace(/\s+/g,' ')===key);assert.equal(c.expected,prev.expected)}
    continue
   }
   seen.add(key)
   const actual=await run(bin,[],c.input,10000)
   if(c.expected!==undefined)assert.ok(matchesProblemOutput(actual,c.expected,id),id+' expected '+c.expected.slice(0,100)+' got '+actual.slice(0,100))
   if(id==='bs-gas-stations'){
    const [n,k,...a]=c.input.trim().split(/\s+/).map(Number);assert.equal(n,a.length)
    const value=actual.trim();gasCertificate(value,a,k);certificates++
    if(c.expected!==undefined)assert.equal(value,c.expected)
   }else assert.equal(actual.trim().split(/\s+/).join(' '),c.expected.trim().split(/\s+/).join(' '))
   checked++;total++;if(!c.published)additional++
  }
  console.log('PASS '+id+' ('+checked+' distinct cases)')
 }
 console.log(JSON.stringify({compiled:ids.length,total,additional,certificates}))
}finally{rmSync(dir,{recursive:true,force:true})}
