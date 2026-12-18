/** Optional native C++ smoke test: all 36 Recursion & Backtracking reference implementations, independent of original-source review. */
import { registerHooks } from 'node:module'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn } from 'node:child_process'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=new Map(problems.filter(p=>editorials[p.id].module==='recursion').map(p=>[p.id,p]))
import assert from 'node:assert/strict'
assert.equal(chosen.size,36)
const extra={}
function add(key,input,expected){
 const id=key
 const p=chosen.get(id)
 assert.ok(p,id)
 const entries=extra[id]??(extra[id]=[])
 const prev=[...p.samples,...entries].find(s=>s.input.trim()===input.trim())
 if(prev)assert.equal(prev.expected,String(expected),id)
 else entries.push({input,expected:String(expected)})
}
const range=n=>Array.from({length:n},(_,i)=>i)
const arr=a=>[a.length,...a].join(' ')+'\n'
const target=(a,k)=>[a.length,...a,k].join(' ')+'\n'
const yes=x=>x?'YES':'NO'
const compare=(a,b)=>{for(let i=0;i<Math.min(a.length,b.length);i++){if(a[i]!==b[i])return a[i]<b[i]?-1:1}return a.length-b.length}
const bracket=a=>'[ '+a.join(' ')+' ]'
const list=a=>a.length?a.map(bracket).join('\n'):'NONE'
const lines=a=>a.length?a.join('\n'):'NONE'
const sum=a=>a.reduce((s,x)=>s+x,0)
const subsets=a=>range(1<<a.length).reverse().map(mask=>a.filter((_,i)=>mask>>(a.length-1-i)&1))
const perm=a=>a.length?a.flatMap((v,i)=>perm(a.filter((_,j)=>i!==j)).map(x=>[v,...x])):[[]]
const pal=s=>s===s.split('').reverse().join('')
let seed=0x53318
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
for(let n=1;n<=20;n++){
 add('recursion-print',n+'\n',range(n).map(i=>i+1).join(' '))
 add('recursion-print-name',n+' Code\n',Array(n).fill('Code').join('\n'))
 add('recursion-print-orders',n+'\n',range(n).map(i=>i+1).join(' ')+'\n'+range(n).map(i=>n-i).join(' '))
 add('recursion-sum-n',n+'\n',n*(n+1)/2)
 let f=1n;for(let k=2;k<=n;k++)f*=BigInt(k)
 add('recursion-factorial',n+'\n',f)
}
let f=0n,g=1n
for(let n=0;n<=90;n++){add('recursion-fibonacci',n+'\n',f);[f,g]=[g,f+g]}
for(const n of [2,4,19,123456789,1000000000000000]){
 const pow=(x,q)=>{let a=BigInt(x),p=BigInt(q),r=1n;while(p>0n){if(p&1n)r=r*a%1000000007n;a=a*a%1000000007n;p>>=1n}return r}
 add('recursion-good-numbers',n+'\n',pow(5,Math.ceil(n/2))*pow(4,Math.floor(n/2))%1000000007n)
}
for(const s of ['', '   ', '+','-','  +000123abc','  -2147483648','  -2147483649','2147483648','0'.repeat(180)+'7','+'+'9'.repeat(190),'  - 1','  12-34']){
 const m=/^ *([+-]?\d+)/.exec(s);let k=m?BigInt(m[1]):0n
 if(k>2147483647n)k=2147483647n;if(k< -2147483648n)k=-2147483648n
 add('recursion-atoi',s+'\n',k)
}
for(const x of [-5,-2,1,3,10])for(let n=-5;n<=5;n++)add('recursion-power',x+' '+n+'\n',(x**n).toFixed(8))
for(const s of ['A','Aa','aa','abca','1221a','z'.repeat(1000),'a'.repeat(999)+'b'].filter(s=>/^[A-Za-z]+$/.test(s)))add('recursion-palindrome',s+'\n',yes(pal(s)))
for(const s of ['','AB-bA','a 1 B','x'.repeat(1000),'a!B!A','1_A_1','A0a',';:!?','A man a plan a canal Panama']){
 const normalized=s.toLowerCase().replace(/[^a-z0-9]/g,'')
 add('recursion-normalized-palindrome',s+'\n',yes(pal(normalized)))
}
for(let n=1;n<=10;n++){
 const bins=range(1<<n).map(i=>i.toString(2).padStart(n,'0')).filter(s=>!s.includes('00'))
 add('recursion-binary-strings',n+'\n',bins.join('\n'))
}
for(let trial=0;trial<20;trial++){
 const n=1+rnd(6),a=range(n).map(()=>rnd(7)-3),k=rnd(11)-5
 add('recursion-reverse-array',arr(a),[...a].reverse().join(' '))
 add('recursion-sort-stack',arr(a),[...a].sort((x,y)=>y-x).join(' '))
 add('recursion-reverse-stack',arr(a),a.join(' '))
 const ss=subsets(a),valid=ss.filter(x=>sum(x)===k)
 for(const [id,val] of [['recursion-subsequence-sum',yes(valid.length)],['recursion-count-subsequence-sum',valid.length],['backtracking-all-target-subsequences',list(valid)],['backtracking-first-target-subsequence',list(valid.slice(0,1))]])add(id,target(a,k),val)
 add('backtracking-subset-sums',arr(a),ss.map(sum).sort((x,y)=>x-y).join(' '))
 const unique=[...new Set(ss.map(x=>JSON.stringify([...x].sort((x,y)=>x-y))))].map(JSON.parse).sort(compare)
 add('backtracking-unique-subsets',arr(a),list(unique))
 const p=[...new Set(a)].sort((x,y)=>x-y)
 add('backtracking-permutations',arr([...p].reverse()),list(perm(p).sort(compare)))
 const s=range(n).map(()=>String.fromCharCode(97+rnd(3))).join('')
 add('recursion-power-set',s+'\n',subsets([...s]).slice(0,-1).map(x=>x.join('')).sort().join('\n'))
 const partitions=[]
 for(let mask=0;mask<(1<<(n-1));mask++){let start=0,parts=[];for(let i=0;i<n;i++)if(i===n-1||mask>>i&1){parts.push(s.slice(start,i+1));start=i+1}if(parts.every(pal))partitions.push(parts)}
 add('backtracking-palindrome-partitions',s+'\n',list(partitions.sort(compare)))
 const positive=a.map(x=>x+4),t=rnd(13)
 const ones=[...new Set(subsets(positive).filter(x=>sum(x)===t).map(x=>JSON.stringify([...x].sort((x,y)=>x-y))))].map(JSON.parse).sort(compare)
 add('backtracking-combination-sum-ii',target(positive,t),list(ones))
 const candidates=[...new Set(positive)].sort((x,y)=>x-y),combos=[]
 // Enumerate multiplicities instead of the original take/skip branching.
 function mult(i,left,path){if(i===candidates.length){if(!left)combos.push(path);return}const v=candidates[i];for(let q=0;q*v<=left;q++)mult(i+1,left-q*v,[...path,...Array(q).fill(v)])}
 mult(0,t,[])
 add('backtracking-combination-sum',target([...candidates].reverse(),t),list(combos.sort(compare)))
 const picks=1+rnd(9),total=rnd(46)
 add('backtracking-combination-sum-iii',picks+' '+total+'\n',list(subsets(range(9).map(i=>i+1)).filter(x=>x.length===picks&&sum(x)===total).sort(compare)))
 const words=['a','b','ab','bc','aaa','c'].filter(()=>rnd(2))
 const reach=Array(n+1).fill(false);reach[0]=true
 for(let i=0;i<n;i++)if(reach[i])for(const w of words)if(s.startsWith(w,i))reach[i+w.length]=true
 add('backtracking-word-break',[s,words.length,...words].join(' ')+'\n',yes(reach[n]))
}
const groups=['abc','def','ghi','jkl','mno','pqrs','tuv','wxyz']
for(const d of ['2','79','234','928','7777','22222','4567']){
 let words=[''];for(const c of d)words=words.flatMap(w=>[...groups[Number(c)-2]].map(ch=>w+ch))
 add('backtracking-phone-letters',d+'\n',words.join('\n'))
}
for(let n=1;n<=6;n++){
 const valid=range(1<<(2*n)).map(i=>i.toString(2).padStart(2*n,'0').replaceAll('0','(').replaceAll('1',')')).filter(s=>{let balance=0;for(const c of s){balance+=c==='('?1:-1;if(balance<0)return false}return balance===0})
 add('backtracking-parentheses',n+'\n',valid.join('\n'))
}
for(let n=1;n<=8;n++){
 const solutions=perm(range(n).map(i=>i+1)).filter(a=>a.every((v,i)=>a.slice(0,i).every((u,j)=>Math.abs(v-u)!==i-j)))
 add('backtracking-n-queens',n+'\n',list(solutions.sort(compare)))
}
const directions=[[1,0,'D'],[0,-1,'L'],[0,1,'R'],[-1,0,'U']]
for(let trial=0;trial<20;trial++){
 const n=2+rnd(3),a=range(n*n).map(()=>rnd(4)>0?1:0),paths=[]
 function dfs(r,c,visited,path){const i=r*n+c;if(r<0||r>=n||c<0||c>=n||!a[i]||visited.has(i))return;if(i===n*n-1){paths.push(path);return}const v=new Set(visited);v.add(i);for(const [dr,dc,ch] of directions)dfs(r+dr,c+dc,v,path+ch)}
 dfs(0,0,new Set(),'')
 add('backtracking-rat-maze',[n,...a].join(' ')+'\n',lines(paths.sort()))
 const nv=1+rnd(6),edges=[]
 for(let i=0;i<nv;i++)for(let j=i+1;j<nv;j++)if(rnd(2))edges.push([i,j])
 const m=1+rnd(3)
 let possible=false
 for(let mask=0;mask<m**nv;mask++){const colors=range(nv).map(i=>Math.floor(mask/m**i)%m);if(edges.every(([i,j])=>colors[i]!==colors[j])){possible=true;break}}
 add('backtracking-graph-coloring',[nv,edges.length,...edges.flat(),m].join(' ')+'\n',yes(possible))
 const r=1+rnd(3),c=1+rnd(3),board=range(r).map(()=>range(c).map(()=>rnd(2)?'A':'B').join('')),word=range(1+rnd(6)).map(()=>rnd(2)?'A':'B').join('')
 // Enumerate all legal walk strings of the fixed length, then compare words.
 const walks=new Set()
 function visit(y,x,seen,s){if(y<0||y>=r||x<0||x>=c||seen.includes(y*c+x))return;const w=s+board[y][x];if(w.length===word.length){walks.add(w);return}for(const [dy,dx] of directions)visit(y+dy,x+dx,[...seen,y*c+x],w)}
 for(let y=0;y<r;y++)for(let x=0;x<c;x++)visit(y,x,[],'')
 add('backtracking-word-search',[r,c,...board,word].join(' ')+'\n',yes(walks.has(word)))
}
const board=['534678912','672195348','198342567','859761423','426853791','713924856','961537284','287419635','345286179']
for(let j=0;j<9;j++)add('backtracking-sudoku',board.map((row,i)=>i===j?row.slice(0,j)+'.'+row.slice(j+1):row).join(' ')+'\n',board.join('\n'))
const invalid=[...board];invalid[0]='554678912'
add('backtracking-sudoku',invalid.join(' ')+'\n','NONE')
for(const s of ['0','01','101','1234','999','2026','1010','10001']){
 const slots=s.length-1,exprs=[]
 for(let mask=0;mask<4**slots;mask++){
  let expr=s[0],labels=['','+','-','*']
  for(let i=0;i<slots;i++)expr+=labels[Math.floor(mask/4**i)%4]+s[i+1]
  const tokens=expr.match(/\d+|[+*-]/g)
  if(tokens.some(t=>/^0\d/.test(t)))continue
  // Reduce products first, then evaluate signed sums, no eval.
  let total=0,term=Number(tokens[0])
  for(let i=1;i<tokens.length;i+=2){const v=Number(tokens[i+1]);if(tokens[i]==='*')term*=v;else{total+=term;term=tokens[i]==='+'?v:-v}}
  exprs.push([expr,total+term])
 }
 for(const t of [0,1,6,-2,10,100])add('backtracking-expression-operators',s+' '+t+'\n',lines(exprs.filter(x=>x[1]===t).map(x=>x[0]).sort()))
}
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
 if(failures.length)throw new AggregateError(failures,"Recursion reference checks failed")
 console.log('Compiled '+compiled+' formatted solutions; '+cases+' total cases passed, including '+edgeCases+' additional edge cases.')
}finally{rmSync(scratch,{recursive:true,force:true})}
