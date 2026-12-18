/** Optional native C++ smoke test: all 58 Dynamic Programming reference implementations, independent of original-source review. */
import { registerHooks } from 'node:module'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn } from 'node:child_process'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=new Map(problems.filter(p=>editorials[p.id].module==='dp').map(p=>[p.id,p]))
import assert from 'node:assert/strict'
assert.equal(chosen.size,58)
const extra={}
function add(key,input,expected){
 const id='dp-'+key
 const p=chosen.get(id)
 assert.ok(p,id)
 const entries=extra[id]??(extra[id]=[])
 const prev=[...p.samples,...entries].find(s=>s.input.trim()===input.trim())
 if(prev)assert.equal(prev.expected,String(expected),id)
 else entries.push({input,expected:String(expected)})
}
const arr=a=>a.length+'\n'+a.join(' ')+'\n'
const matrix=a=>a.length+' '+a[0].length+'\n'+a.map(r=>r.join(' ')).join('\n')+'\n'
const yes=x=>x?'YES':'NO'
const seq=s=>s||'-'
const range=n=>Array.from({length:n},(_,i)=>i)
const subsets=a=>range(1<<a.length).map(mask=>a.filter((_,i)=>(mask>>i)&1))
const sum=a=>a.reduce((x,y)=>x+y,0)
let seed=0x53317
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
const pal=s=>s===s.split('').reverse().join('')
const subseq=(s,t)=>{let j=0;for(const c of t)if(c===s[j])j++;return j===s.length}
const mod=1000000007n
let f=0n,g=1n
for(let n=0;n<=91;n++){
 add('fibonacci',n+'\n',f);add('climbing-stairs',n+'\n',g);[f,g]=[g,f+g]
}
for(let trial=0;trial<24;trial++){
 const n=1+rnd(7),a=range(n).map(()=>rnd(11)-5),v=range(n).map(()=>rnd(5)),k=1+rnd(6),target=rnd(13)
 const energy=(i,jump)=>i===0?0:Math.min(...range(Math.min(i,jump)).map(d=>energy(i-d-1,jump)+Math.abs(a[i]-a[i-d-1])))
 add('frog-jump',arr(a),energy(n-1,2));add('frog-jump-k',arr(a)+k+'\n',energy(n-1,k))
 for(const ring of [false,true]){
  let best=0
  for(let mask=0;mask<(1<<n);mask++)if(!(mask&(mask<<1))&&(!ring||n===1||!(mask&1&&mask&(1<<(n-1))))){best=Math.max(best,sum(a.filter((_,i)=>(mask>>i)&1)))}
  add(ring?'house-robber-2':'max-nonadjacent',arr(a),best)
 }
 const sums=subsets(v).map(sum),total=sum(v)
 add('subset-sum',arr(v)+target+'\n',yes(sums.includes(target)))
 add('partition-equal-subset',arr(v),yes(sums.includes(total/2)))
 add('minimum-sum-partition',arr(v),Math.min(...sums.map(s=>Math.abs(total-2*s))))
 add('count-subsets-sum',arr(v)+target+'\n',sums.filter(s=>s===target).length)
 add('partitions-difference',arr(v)+target+'\n',sums.filter(s=>2*s-total===target).length)
 add('target-sum',arr(v)+(target-6)+'\n',sums.filter(s=>2*s-total===target-6).length)
 const weights=v.map(x=>x+1),W=target
 const val=Array.from({length:n},(_,i)=>a[i])
 let best=0
 for(let mask=0;mask<(1<<n);mask++){const ids=range(n).filter(i=>mask>>i&1);if(sum(ids.map(i=>weights[i]))<=W)best=Math.max(best,sum(ids.map(i=>val[i])))}
 const knapsack=(i,w)=>i===n?0:Math.max(...range(Math.floor(w/weights[i])+1).map(q=>q*val[i]+knapsack(i+1,w-q*weights[i])))
 const input=n+' '+W+'\n'+weights.join(' ')+'\n'+val.join(' ')+'\n'
 add('knapsack-01',input,best);add('knapsack-unbounded',input,knapsack(0,W))
 const coins=[1+rnd(3),4+rnd(3),7+rnd(3)]
 let ways=0,min=Infinity
 for(let x=0;x*coins[0]<=target;x++)for(let y=0;x*coins[0]+y*coins[1]<=target;y++){const rest=target-x*coins[0]-y*coins[1];if(rest%coins[2]===0){ways++;min=Math.min(min,x+y+rest/coins[2])}}
 add('coin-change-min',arr(coins)+target+'\n',Number.isFinite(min)?min:-1)
 add('coin-change-combinations',arr(coins)+target+'\n',ways)
 const rod=l=>l===0?0:Math.max(...range(l).map(i=>a[i]+rod(l-i-1)))
 add('rod-cutting',arr(a),rod(n))
 const inc=subsets(a).filter(s=>s.every((x,i)=>!i||s[i-1]<x)),max=Math.max(...inc.map(s=>s.length))
 for(const id of ['lis-pick-skip','lis-ending-index','lis-binary-search'])add(id,arr(a),max)
 add('number-of-lis',arr(a),inc.filter(s=>s.length===max).length)
 const bitonic=subsets(a).filter(s=>s.some((_,i)=>i>0&&i<s.length-1&&s.slice(0,i+1).every((x,j)=>!j||s[j-1]<x)&&s.slice(i).every((x,j,b)=>!j||b[j-1]>x)))
 add('longest-bitonic-subsequence',arr(a),Math.max(0,...bitonic.map(s=>s.length)))
 const partition=i=>i===n?0:Math.max(...range(Math.min(n-i,k)).map(j=>Math.max(...a.slice(i,i+j+1))*(j+1)+partition(i+j+1)))
 add('partition-array-max-sum',arr(a)+k+'\n',partition(0))
 const scores=range(n).map(()=>range(3).map(()=>rnd(11)-5))
 const train=(i,last)=>i===n?0:Math.max(...range(3).filter(t=>t!==last).map(t=>scores[i][t]+train(i+1,t)))
 add('ninjas-training',n+'\n'+scores.map(r=>r.join(' ')).join('\n')+'\n',train(0,-1))
 const R=1+rnd(4),C=1+rnd(4),grid=range(R).map(()=>range(C).map(()=>rnd(11)-5)),binary=grid.map(r=>r.map(x=>Number(x>0)))
 const paths=(r,c)=>r===R-1&&c===C-1?1:(r+1<R?paths(r+1,c):0)+(c+1<C?paths(r,c+1):0)
 const open=(r,c)=>binary[r][c]?0:r===R-1&&c===C-1?1:(r+1<R?open(r+1,c):0)+(c+1<C?open(r,c+1):0)
 const cost=(r,c)=>grid[r][c]+(r===R-1&&c===C-1?0:Math.min(r+1<R?cost(r+1,c):Infinity,c+1<C?cost(r,c+1):Infinity))
 add('unique-paths',R+' '+C+'\n',paths(0,0));add('unique-paths-obstacles',matrix(binary),open(0,0));add('minimum-path-sum',matrix(grid),cost(0,0))
 const cherry=(r,i,j)=>grid[r][i]+(i===j?0:grid[r][j])+(r===R-1?0:Math.max(...[-1,0,1].flatMap(x=>[-1,0,1].filter(y=>i+x>=0&&i+x<C&&j+y>=0&&j+y<C).map(y=>cherry(r+1,i+x,j+y)))))
 add('cherry-pickup-2',matrix(grid),cherry(0,0,C-1))
 let rectangle=0,squares=0
 for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(let h=1;r+h<=R;h++)for(let w=1;c+w<=C;w++)if(range(h).every(i=>range(w).every(j=>binary[r+i][c+j]))){rectangle=Math.max(rectangle,h*w);if(h===w)squares++}
 add('maximal-rectangle',matrix(binary),rectangle);add('count-square-submatrices',matrix(binary),squares)
 const triangle=range(n).map(i=>range(i+1).map(()=>rnd(11)-5))
 const tri=(r,c)=>triangle[r][c]+(r===n-1?0:Math.min(tri(r+1,c),tri(r+1,c+1)))
 add('triangle-minimum-path',n+'\n'+triangle.map(r=>r.join(' ')).join('\n')+'\n',tri(0,0))
 const square=range(R).map(()=>range(R).map(()=>rnd(11)-5))
 const fall=(r,c)=>square[r][c]+(r===R-1?0:Math.min(...[-1,0,1].filter(d=>c+d>=0&&c+d<R).map(d=>fall(r+1,c+d))))
 add('minimum-falling-path',R+'\n'+square.map(r=>r.join(' ')).join('\n')+'\n',Math.min(...range(R).map(c=>fall(0,c))))
 const s=range(n).map(()=>String.fromCharCode(97+rnd(3))).join(''),t=range(rnd(7)).map(()=>String.fromCharCode(97+rnd(3))).join('')
 const ss=subsets([...s]).map(a=>a.join('')),common=ss.filter(u=>subseq(u,t)),lcs=Math.max(...common.map(u=>u.length)),lps=Math.max(...ss.filter(pal).map(u=>u.length))
 const strings=seq(s)+'\n'+seq(t)+'\n'
 add('lcs-length',strings,lcs);add('longest-palindromic-subsequence',s+'\n',lps);add('min-insertions-palindrome',s+'\n',n-lps)
 add('min-deletions-equal',strings,n+t.length-2*lcs);add('convert-insert-delete',strings,n+t.length-2*lcs)
 add('distinct-subsequences',strings,ss.filter(u=>u===t).length)
 add('longest-common-substring',strings,Math.max(0,...range(n).flatMap(i=>range(n-i).map(j=>s.slice(i,i+j+1)).filter(u=>t.includes(u)).map(u=>u.length))))
 const ed=(i,j)=>i===n?t.length-j:j===t.length?n-i:s[i]===t[j]?ed(i+1,j+1):1+Math.min(ed(i+1,j),ed(i,j+1),ed(i+1,j+1))
 add('edit-distance',strings,ed(0,0))
 const pattern=[...t].map(x=>rnd(3)===0?'*':rnd(3)===0?'?':x).join('')
 add('wildcard-matching',seq(s)+'\n'+seq(pattern)+'\n',yes(new RegExp('^'+pattern.replaceAll('*','.*').replaceAll('?','.')+'$').test(s)))
 const cuts=i=>i===n?0:Math.min(...range(n-i).filter(j=>pal(s.slice(i,i+j+1))).map(j=>1+cuts(i+j+1)))
 add('palindrome-partition-cuts',s+'\n',cuts(0)-1)
 const dims=v.map(x=>x+1),mcm=(i,j)=>i>=j?0:Math.min(...range(j-i).map(z=>{const h=i+z;return dims[i-1]*dims[h]*dims[j]+mcm(i,h)+mcm(h+1,j)}))
 add('matrix-chain',arr(dims),mcm(1,n-1))
 const burst=a=>!a.length?0:Math.max(...a.map((x,i)=>(a[i-1]??1)*x*(a[i+1]??1)+burst(a.filter((_,j)=>i!==j))))
 add('burst-balloons',arr(v),burst(v))
}
// Explicit canonical tie and boundary cases; large counts independently computed with BigInt.
add('lcs-reconstruct','abcabc\nabcabc\n','abcabc')
add('shortest-common-supersequence','-\n-\n','EMPTY')
add('print-lis','4\n4 3 2 1\n','4')
add('largest-divisible-subset','4\n16 8 4 2\n','2 4 8 16')
add('longest-string-chain','4\nxyz x xy xyza\n',4)
add('min-cut-stick','9 1\n5\n',9)
add('boolean-parenthesization','T&T&T&T\n',5)
add('count-subsets-sum',arr(Array(80).fill(0))+'0\n',(2n**80n)%mod)
for(const slug of ['stock-one','stock-unlimited','stock-two-capacity','stock-two-actions','stock-k-actions','stock-cooldown','stock-fee'])add(slug,'1\n0\n'+(slug==='stock-k-actions'||slug==='stock-fee'?'1\n':''),0)
for(const id of chosen.keys())assert.ok(extra[id]?.length,'No additional case for '+id)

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
const failures=[]
try{
 await Promise.all(Array.from({length:4},async()=>{
   for(;;){
    const p=tasks.shift();if(!p)return
    try{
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
    }catch(error){failures.push(error);console.error(p.id,error.message)}
   }
 }))
 if(failures.length)throw new AggregateError(failures,"DP reference checks failed")
 console.log('Compiled '+compiled+' formatted solutions; '+cases+' total cases passed, including '+edgeCases+' additional edge cases.')
}finally{rmSync(scratch,{recursive:true,force:true})}
