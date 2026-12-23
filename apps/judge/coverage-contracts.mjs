// Operator-side, bounded reference algorithms for the 54.6.6 reviewed batch.
// Nothing in this module is used by the web frontend or imported by the Worker.
import {randomInt,randomBytes} from 'node:crypto'
import {expandedPrivateIds} from '../api/src/judge/registry.ts'
const ids=new Set(expandedPrivateIds)
export const isExpanded=id=>ids.has(id)
const M=1000000,B=1000000000
const MIN=-2147483648,MAX=2147483647
const requireContract=x=>{if(!x)throw Error('Input violates reviewed problem contract')}
const bounded=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi
const seq=n=>Array.from({length:n},(_,i)=>i+1)
const sorted=a=>[...a].sort((a,b)=>a-b)
const yn=x=>x?'YES':'NO'
const tokens=s=>{requireContract(typeof s==='string'&&s.trim().length>0);return s.trim().split(/[ \t\r\n]+/)}
const integer=s=>{requireContract(typeof s==='string'&&/^-?(0|[1-9]\d*)$/.test(s));const n=Number(s);requireContract(Number.isSafeInteger(n));return n}
const range=(n,lo,hi)=>{requireContract(bounded(n,lo,hi));return n}
const nums=s=>tokens(s).map(integer)
const exact=(input,count,lo,hi)=>{const a=nums(input);requireContract(a.length===count&&a.every(x=>bounded(x,lo,hi)));return a}
const format=a=>a.length?a.join(' '):'EMPTY'
const freq=a=>{const f=new Map();for(const x of a)f.set(x,(f.get(x)??0)+1);return f}
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const lower=letters.toLowerCase()
const random=(a,b)=>randomInt(a,b+1)
const pick=a=>a[random(0,a.length-1)]
const word=(n,alphabet=lower)=>Array.from({length:n},()=>pick(alphabet)).join('')
const randArray=(n,lo=-M,hi=M)=>Array.from({length:n},()=>random(lo,hi))
const shuffled=a=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=random(0,i);[r[i],r[j]]=[r[j],r[i]]}return r}
const scalar=x=>String(x)+'\n'
const arr=(a,...tail)=>[a.length,...a,...tail].join(' ')+'\n'
const line=(...a)=>a.join('\n')+'\n'
const copies=(n,fn)=>Array.from({length:n},fn)
const patternId=id=>/^cpp-basics-(09|1[0-9]|2[0-9]|3[01])$/.test(id)
const lineIds=new Set(['cpp-basics-03','recursion-normalized-palindrome','recursion-atoi','strings-remove-outer-parentheses','strings-reverse-words','strings-largest-odd','strings-common-prefix','strings-isomorphic','strings-rotation','strings-anagram','strings-frequency-sort','strings-parentheses-depth','strings-roman-to-int','strings-atoi','strings-exact-k-distinct','strings-beauty-sum','strings-longest-palindrome'])
export const isLineInput=id=>lineIds.has(id)
const twoLines=new Set(['cpp-basics-03','strings-isomorphic','strings-rotation','strings-anagram','strings-exact-k-distinct'])
// Remove only the optional final line terminator. Never trim or collapse meaningful
// spaces, blank words, empty second lines, or line boundaries.
export function contractLines(id,input){
 requireContract(typeof input==='string'&&!input.includes('\0'))
 const a=input.replace(/\r\n/g,'\n').split('\n')
 requireContract(a.every(x=>!x.includes('\r')))
 const count=id==='strings-common-prefix'?range(integer(a[0]),0,1000)+1:twoLines.has(id)?2:1
 if(a.length===count+1&&a.at(-1)==='')a.pop()
 else if(count>1&&a.length===count&&a.at(-1)==='')throw Error('Missing final input line')
 requireContract(a.length===count)
 return a
}
const printable=(s,max)=>{requireContract(s.length<=max&&/^[ -~]*$/.test(s));return s}
function patternMax(id){return id==='cpp-basics-21'?9: /^cpp-basics-2[3-7]$/.test(id)?26:10}
function pattern(id,n){
 const up=seq(n),down=[...up].reverse(),diamond=[...up,...down.slice(1)]
 const stars=r=>Array(r).fill('*').join(' ')
 const numbers=r=>seq(r).join(' ')
 const center=r=>' '.repeat(n-r)+'*'.repeat(2*r-1)
 const wing=r=>'*'.repeat(r)+' '.repeat(2*(n-r))+'*'.repeat(r)
 const alpha=r=>[...letters.slice(0,r)].join(' ')
 let rows
 switch(id){
  case 'cpp-basics-11':rows=up.map(numbers);break
  case 'cpp-basics-12':rows=up.map(r=>Array(r).fill(r).join(' '));break
  case 'cpp-basics-13':rows=down.map(stars);break
  case 'cpp-basics-14':rows=down.map(numbers);break
  case 'cpp-basics-16':rows=up.map(center);break
  case 'cpp-basics-17':rows=down.map(center);break
  case 'cpp-basics-18':rows=diamond.map(center);break
  case 'cpp-basics-19':rows=diamond.map(stars);break
  case 'cpp-basics-20':rows=up.map(r=>seq(r).map(c=>(r+c+1)%2).join(' '));break
  case 'cpp-basics-21':rows=up.map(r=>seq(r).join('')+' '.repeat(2*(n-r))+seq(r).reverse().join(''));break
  case 'cpp-basics-22':{let next=1;rows=up.map(r=>Array.from({length:r},()=>next++).join(' '));break}
  case 'cpp-basics-23':rows=up.map(alpha);break
  case 'cpp-basics-24':rows=down.map(alpha);break
  case 'cpp-basics-25':rows=up.map(r=>Array(r).fill(letters[r-1]).join(' '));break
  case 'cpp-basics-26':rows=up.map(r=>' '.repeat(n-r)+letters.slice(0,r)+[...letters.slice(0,r-1)].reverse().join(''));break
  case 'cpp-basics-27':rows=up.map(r=>[...letters.slice(n-r,n)].join(' '));break
  case 'cpp-basics-28':rows=[...down,...up].map(wing);break
  case 'cpp-basics-29':rows=diamond.map(wing);break
  case 'cpp-basics-30':rows=up.map(r=>r===1||r===n?'*'.repeat(n):'*'+' '.repeat(n-2)+'*');break
  case 'cpp-basics-31':rows=Array.from({length:2*n-1},(_,r)=>Array.from({length:2*n-1},(_,c)=>1+Math.max(Math.abs(n-1-r),Math.abs(n-1-c))).join(' '));break
  default:throw Error('Missing reviewed pattern')
 }
 return rows.join('\n')
}
function cppExpected(id,input){
 if(patternId(id))return pattern(id,exact(input,1,1,patternMax(id))[0])
 switch(id){
  case 'cpp-basics-01':{const [name,age,...rest]=tokens(input);requireContract(!rest.length&&/^[A-Za-z]{1,30}$/.test(name));return 'Hello '+name+'! You are '+range(integer(age),0,120)+' years old.'}
  case 'cpp-basics-02':{
   const a=tokens(input);requireContract(a.length===5)
   const x=range(integer(a[0]),MIN,MAX);requireContract(/^-?(0|[1-9]\d{0,18})$/.test(a[1]))
   const y=BigInt(a[1]);requireContract(y>=-(1n<<63n)&&y<(1n<<63n)&&/^[A-Za-z]$/.test(a[2]))
   const fixed=(str,d)=>{requireContract(/^-?(0|[1-9]\d*)(?:\.\d+)?$/.test(str));const v=Number(str);requireContract(Math.abs(v)<=1000&&Number.isInteger(v*8));return Object.is(v,-0)?'-'+(0).toFixed(d):v.toFixed(d)}
   return [x,y.toString(),a[2],fixed(a[3],3),fixed(a[4],9)].join('\n')
  }
  case 'cpp-basics-03':{
   const [sentence,r]=contractLines(id,input);printable(sentence,100);printable(r,100)
   requireContract(sentence.length>0&&sentence.trim()===sentence&&r.trim().split(/ +/).length===2)
   const [a,b]=r.trim().split(/ +/);requireContract(a.length>0&&b.length>0)
   return [sentence,a,a+' '+b].join('\n')
  }
  case 'cpp-basics-05':{const a=exact(input,11,-M,M);return [a[1],a[1]+5,a[9]].join('\n')}
  case 'cpp-basics-06':{const a=tokens(input);requireContract(a.length===1&&/^[A-Za-z]{1,100}$/.test(a[0]));return a[0]+'\nx'+a[0].slice(1)}
  case 'cpp-basics-07':{const [n]=exact(input,1,1,100),s=seq(n).map(x=>x-1).join(' ');return [s,s,s].join('\n')}
  case 'cpp-basics-08':{const [n]=exact(input,1,-M,M);return [n+1,n,n+1].join(' ')}
  default:throw Error('Missing reviewed basics contract')
 }
}
function stlExpected(id,input){
 if(id==='stl-permutation'){
  const a=tokens(input);requireContract(a.length===1&&/^[a-z]{1,6}$/.test(a[0]))
  const output=[];const counts=freq(a[0]);const chars=[...counts.keys()].sort()
  function visit(prefix){if(prefix.length===a[0].length){output.push(prefix);return}for(const c of chars){const n=counts.get(c);if(n){counts.set(c,n-1);visit(prefix+c);counts.set(c,n)}}}
  visit('');return output.join('\n')
 }
 const [n,...rest]=nums(input);range(n,1,1000)
 const p=id==='stl-pairs'||id==='stl-sort-2',len=n*(p?2:1)
 requireContract(rest.length>=len)
 const a=rest.slice(0,len),tail=rest.slice(len)
 requireContract(a.every(x=>bounded(x,-M,M)))
 const need=(count)=>requireContract(tail.length===count)
 const values=count=>{need(count);requireContract(tail.every(x=>bounded(x,-M,M)));return tail}
 const [x,y,z]=tail,s=()=>sorted(a)
 switch(id){
  case 'stl-deque':case 'stl-lists':{values(2);const out=[x,...a,y].join(' ');return id==='stl-deque'?out+'\n'+x+' '+y:out}
  case 'stl-iterator-begin':case 'stl-iterator-end':need(1);range(x,0,n-1);return String(a[id==='stl-iterator-begin'?x:n-1-x])
  case 'stl-iterator-loop':need(0);return a.join(' ')+'\n'+a.join(' ')
  case 'stl-lower-bound':{values(1);const b=s();return (b.find(v=>v>=x)??'NONE')+' '+(b.find(v=>v>x)??'NONE')}
  case 'stl-map':{values(1);const f=freq(a);return [f.get(x)??0,...[...f.keys()].sort((a,b)=>a-b).map(k=>k+' '+f.get(k))].join('\n')}
  case 'stl-multisets':{values(2);const b=s(),i=b.indexOf(x);if(i>=0)b.splice(i,1);return format(b.filter(v=>v!==y))}
  case 'stl-pairs':need(1);range(x,0,n-1);return [a[2*x],a[2*x+1],a[2*x]+a[2*x+1]].join(' ')
  case 'stl-priorityqueue':{need(0);range(n,2,1000);const b=s();return [b.at(-1)+' '+b.at(-2),b[0]+' '+b[1]].join('\n')}
  case 'stl-queue':values(1);range(n,2,1000);a[n-1]+=x;return a[0]+'\n'+a[1]+' '+a[n-1]
  case 'stl-sets':values(1);return format([...new Set(s())].filter(v=>v!==x))
  case 'stl-sort-2':{need(0);const pairs=seq(n).map(i=>[a[2*i-2],a[2*i-1]]);return pairs.sort((a,b)=>a[1]-b[1]||b[0]-a[0]).map(p=>p.join(' ')).join('\n')}
  case 'stl-unorderset':{range(x,1,1000);need(x+1);const queries=tail.slice(1);requireContract(queries.every(v=>bounded(v,-M,M)));const set=new Set(a);return queries.map(v=>yn(set.has(v))).join('\n')}
  case 'stl-vector':values(2);return [n+2,a[0],y].join(' ')+'\n'+[...a,x,y].join(' ')
  case 'stl-vector-insert':need(3);range(x,0,n);range(y,1,1000);range(z,-M,M);return (n+y)+'\n'+[...a.slice(0,x),...Array(y).fill(z),...a.slice(x)].join(' ')
  case 'stl-vector-erase':need(2);range(x,0,n);range(y,x,n);return format([...a.slice(0,x),...a.slice(y)])
  default:throw Error('Missing reviewed STL contract')
 }
}
function atoi(s){
 const m=/^ *([+-]?)([0-9]+)/.exec(s)
 if(!m)return '0'
 let v=0;const bound=m[1]==='-'?2147483648:2147483647
 for(const c of m[2]){v=v*10+Number(c);if(v>=bound){v=bound;break}}
 return String(m[1]==='-'?-v:v)
}
function recursionExpected(id,input){
 if(id==='recursion-print-name'){const [n,w,...rest]=tokens(input);requireContract(!rest.length&&/^[A-Za-z]{1,30}$/.test(w));return Array(range(integer(n),1,100)).fill(w).join('\n')}
 if(id==='recursion-normalized-palindrome'){
  const [s]=contractLines(id,input);printable(s,1000);const clean=s.replace(/[^A-Za-z0-9]/g,'').toLowerCase();return yn(clean===[...clean].reverse().join(''))
 }
 if(id==='recursion-atoi'){const [s]=contractLines(id,input);return atoi(printable(s,200))}
 if(id==='recursion-sort-stack'||id==='recursion-reverse-stack'){
  const [n,...a]=nums(input);range(n,0,100);requireContract(a.length===n&&a.every(x=>bounded(x,-M,M)))
  return format(id==='recursion-sort-stack'?sorted(a).reverse():a)
 }
 if(id==='recursion-binary-strings'){
  const [n]=exact(input,1,1,12),out=[]
  for(let i=0;i<2**n;i++){const s=i.toString(2).padStart(n,'0');if(!s.includes('00'))out.push(s)}
  return out.join('\n')
 }
 const [n]=exact(input,1,1,100),a=seq(n)
 if(id==='recursion-print')return a.join(' ')
 if(id==='recursion-print-orders')return a.join(' ')+'\n'+a.reverse().join(' ')
 throw Error('Missing reviewed recursion contract')
}
function atMost(s,k){
 if(k<0)return 0
 const f=new Uint32Array(26);let l=0,total=0,distinct=0
 for(let r=0;r<s.length;r++){
  const c=s.charCodeAt(r)-97;if(f[c]++===0)distinct++
  while(distinct>k){const d=s.charCodeAt(l++)-97;if(--f[d]===0)distinct--}
  total+=r-l+1
 }
 return total
}
function parentheses(s){
 let depth=0,max=0,out=''
 for(const c of s){
  if(c==='('){if(depth)out+=c;depth++;max=Math.max(max,depth)}
  else if(c===')'){depth--;requireContract(depth>=0);if(depth)out+=c}
 }
 requireContract(depth===0);return {max,out}
}
function stringExpected(id,input){
 const rows=contractLines(id,input),s=rows[0],t=rows[1],max=100000
 switch(id){
  case 'strings-remove-outer-parentheses':requireContract(s.length<=max&&/^[()]*$/.test(s));return parentheses(s).out||'NONE'
  case 'strings-reverse-words':requireContract(s.length<=max&&/^[A-Za-z0-9 ]*$/.test(s));return s.split(' ').filter(Boolean).reverse().join(' ')||'NONE'
  case 'strings-largest-odd':requireContract(s.length<=max&&/^(0|[1-9][0-9]*)$/.test(s));for(let i=s.length-1;i>=0;i--)if(Number(s[i])%2)return s.slice(0,i+1);return 'NONE'
  case 'strings-common-prefix':{
   const a=rows.slice(1);requireContract(a.every(w=>/^[a-z]*$/.test(w))&&a.reduce((n,w)=>n+w.length,0)<=max)
   if(!a.length)return 'NONE'
   let p=a[0];for(const w of a){let i=0;while(i<p.length&&i<w.length&&p[i]===w[i])i++;p=p.slice(0,i);if(!p)break}return p||'NONE'
  }
  case 'strings-isomorphic':{
   printable(s,max);printable(t,max);if(s.length!==t.length)return 'NO'
   const f=new Map(),b=new Map();for(let i=0;i<s.length;i++){if(f.has(s[i])&&f.get(s[i])!==t[i]||b.has(t[i])&&b.get(t[i])!==s[i])return 'NO';f.set(s[i],t[i]);b.set(t[i],s[i])}return 'YES'
  }
  case 'strings-rotation':printable(s,max);printable(t,max);return yn(s.length===t.length&&(s+s).includes(t))
  case 'strings-anagram':{printable(s,max);printable(t,max);const a=freq(s),b=freq(t);return yn(a.size===b.size&&[...a].every(([c,k])=>b.get(c)===k))}
  case 'strings-frequency-sort':{requireContract(s.length<=max&&/^[A-Za-z0-9]*$/.test(s));const f=freq(s);return [...f.keys()].sort((a,b)=>f.get(b)-f.get(a)||a.charCodeAt(0)-b.charCodeAt(0)).map(c=>c.repeat(f.get(c))).join('')||'NONE'}
  case 'strings-parentheses-depth':return String(parentheses(printable(s,max)).max)
  case 'strings-roman-to-int':{
   requireContract(s.length>0&&/^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(s))
   const v={I:1,V:5,X:10,L:50,C:100,D:500,M:1000};let sum=0
   for(let i=0;i<s.length;i++)sum+=v[s[i]]<(v[s[i+1]]??0)?-v[s[i]]:v[s[i]]
   return String(sum)
  }
  case 'strings-atoi':return atoi(printable(s,max))
  case 'strings-exact-k-distinct':{requireContract(s.length<=max&&/^[a-z]*$/.test(s));const k=range(integer(t),0,26);return String(atMost(s,k)-atMost(s,k-1))}
  case 'strings-beauty-sum':{
   requireContract(s.length<=500&&/^[a-z]*$/.test(s));let total=0
   for(let l=0;l<s.length;l++){const f=new Uint16Array(26);for(let r=l;r<s.length;r++){f[s.charCodeAt(r)-97]++;let hi=0,lo=Infinity;for(const count of f)if(count){hi=Math.max(hi,count);lo=Math.min(lo,count)}total+=hi-lo}}return String(total)
  }
  case 'strings-longest-palindrome':{
   requireContract(s.length<=2000&&/^[a-z]*$/.test(s));let begin=0,length=0
   for(let i=0;i<s.length;i++)for(const right of [i,i+1]){let l=i,r=right;while(l>=0&&r<s.length&&s[l]===s[r]){const len=r-l+1;if(len>length||len===length&&l<begin){begin=l;length=len}l--;r++}}
   return s.slice(begin,begin+length)||'NONE'
  }
  default:throw Error('Missing reviewed string contract')
 }
}
export function expandedExpected(id,input){
 requireContract(isExpanded(id))
 if(id.startsWith('cpp-basics-'))return cppExpected(id,input)
 if(id.startsWith('stl-'))return stlExpected(id,input)
 if(id.startsWith('recursion-'))return recursionExpected(id,input)
 if(id.startsWith('strings-'))return stringExpected(id,input)
 if(id.startsWith('sorting-recursive-')){const [n,...a]=nums(input);range(n,1,500);requireContract(a.length===n&&a.every(v=>bounded(v,-B,B)));return sorted(a).join(' ')}
 throw Error('Missing reviewed contract')
}
// Candidate pools are deliberate edge cases plus fresh cryptographic random values.
// Full generated corpora and digests are never committed.
function cppCases(id){
 if(patternId(id)){
  const max=patternMax(id);return [1,max,2,max-1,3,4,5,6,7,8,...shuffled(seq(max))].filter(n=>n<=max).map(scalar)
 }
 switch(id){
  case 'cpp-basics-01':return [line('A 0'),line('Z 120'),line('a'.repeat(30)+' 18'),line('Aa 1'),...copies(20,()=>line(word(random(1,30),letters+lower)+' '+random(0,120)))]
  case 'cpp-basics-02':return ['0 -9223372036854775808 Z -1000 1000','2147483647 9223372036854775807 a 1000 -1000','-2147483648 0 A -0.125 0.125','1 9007199254740993 q 0 0','-9 -9007199254740993 x 0.875 -0.625',...copies(20,()=>[random(MIN,MAX),randomBytes(8).readBigInt64BE().toString(),pick(letters+lower),random(-8000,8000)/8,random(-8000,8000)/8].join(' '))].map(scalar)
  case 'cpp-basics-03':return [line('A','a b'),line('a  b','x  y'),line('x'.repeat(100),'one two'),line('Hello, DSA!','z y'),...copies(20,()=>line(word(random(1,20),letters+lower)+' '+word(random(1,20)),word(random(1,12))+' '+word(random(1,12))))]
  case 'cpp-basics-05':return [Array(11).fill(0),Array(11).fill(M),Array(11).fill(-M),seq(11),seq(11).reverse(),...copies(20,()=>randArray(11))].map(a=>scalar(a.join(' ')))
  case 'cpp-basics-06':return ['x','A','z','x'.repeat(100),'Z'.repeat(100),...copies(20,()=>word(random(1,100),letters+lower))].map(scalar)
  case 'cpp-basics-07':return [1,100,2,99,3,10,...copies(20,()=>random(1,100))].map(scalar)
  case 'cpp-basics-08':return [-M,M,-1,0,1,2,...copies(20,()=>random(-M,M))].map(scalar)
 }
 throw Error('Missing basics generator')
}
function stlCases(id){
 if(id==='stl-permutation')return ['a','aaa','aaaaaa','abcdef','fedcba','aabbcc','abca','zy','ababab','abc',...copies(20,()=>word(random(2,6),'abcxyz'))].map(scalar)
 const arrays=[[0],[M],[-M],[0,0],[M,-M],[5,5,5],[-2,-1,0,1,2],[4,3,2,1],randArray(1000,-20,20),randArray(1000),[7,0,7,-1,7],[1,2,1,2,3],...copies(18,()=>randArray(random(1,60),-20,20))]
 if(id==='stl-pairs'||id==='stl-sort-2'){
  const pairs=[[[0,0]],[[M,-M]],[[1,2],[2,1],[3,1]],[[5,5],[5,5],[-1,5]],[[2,-1],[-2,-1],[1,1]],copies(1000,()=>randArray(2,-40,40)),...copies(20,()=>copies(random(1,40),()=>randArray(2,-M,M)))]
  return pairs.map((a,i)=>scalar([a.length,...a.flat(),...(id==='stl-pairs'?[i===5?a.length-1:i%3===0?0:random(0,a.length-1)]:[])].join(' ')))
 }
 return arrays.map((original,i)=>{
  const a=(id==='stl-priorityqueue'||id==='stl-queue')&&original.length===1?[...original,original[0]]:original,n=a.length,first=a[0],last=a.at(-1)
  const x=i%4===0?first:i%4===1?-M:i%4===2?M:random(-M,M),y=i%3===0?x:i%3===1?last:random(-M,M)
  switch(id){
   case 'stl-deque':case 'stl-lists':case 'stl-multisets':case 'stl-vector':return arr(a,x,y)
   case 'stl-iterator-begin':case 'stl-iterator-end':return arr(a,i%3===0?0:i%3===1?n-1:random(0,n-1))
   case 'stl-iterator-loop':case 'stl-priorityqueue':return arr(a)
   case 'stl-lower-bound':case 'stl-map':case 'stl-queue':case 'stl-sets':return arr(a,x)
   case 'stl-unorderset':{const q=i===8?Array.from({length:1000},()=>random(-25,25)):[first,last,x,y,0];return arr(a,q.length,...q)}
   case 'stl-vector-insert':return arr(a,i%3===0?0:i%3===1?n:random(0,n),i===8?1000:random(1,10),x)
   case 'stl-vector-erase':{const l=i%4===0||i%4===1?0:random(0,n);return arr(a,l,i%4===0?n:i%4===1?l:random(l,n))}
   default:throw Error('Missing STL generator')
  }
 })
}
const atoiEdges=['',' ','0','-0','+','-','+ 3','--1','+-1','  -0042tail','2147483647','2147483648','-2147483648','-2147483649','9'.repeat(100),'   words 9']
function atoiCases(max){return ['', '  ', '  -0042tail', '2147483647','2147483648','-2147483648','-2147483649','-'.padEnd(max,'9'),'0'.repeat(max-1)+'1','+-1',...atoiEdges,...copies(16,()=>pick(['','+','-','  -','  +'])+word(random(1,25),'0123456789')+word(random(1,10)))].map(scalar)}
function recursionCases(id){
 switch(id){
  case 'recursion-print':case 'recursion-print-orders':return [1,100,2,99,3,10,...copies(20,()=>random(1,100))].map(scalar)
  case 'recursion-print-name':return ['1 A','100 '+word(30,letters+lower),'2 Noah',...copies(20,()=>random(1,100)+' '+word(random(1,30),letters+lower))].map(scalar)
  case 'recursion-normalized-palindrome':{const half=word(499,letters+lower);return ['','!!!','A','Aa','0P','A man, a plan, a canal: Panama','No lemon, no melon','0-0',half+'!!'+[...half].reverse().join('').toUpperCase(),' '.repeat(1000),...copies(16,()=>{const p=word(random(1,40),letters+lower+'0123456789');return pick([p,p+'!'+[...p].reverse().join(''),p+'0'])})].map(scalar)}
  case 'recursion-atoi':return atoiCases(200)
  case 'recursion-sort-stack':case 'recursion-reverse-stack':return [[],[0],[-M],[M,-M],[0,0],[5,4,3,2,1],[1,2,3,4,5],randArray(100,-M,M),randArray(100,-2,2),...copies(20,()=>randArray(random(0,100),-M,M))].map(a=>arr(a))
  case 'recursion-binary-strings':return [1,12,2,11,3,4,5,6,7,8,9,10].map(scalar)
 }
 throw Error('Missing recursion generator')
}
const romanPairs=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]
function roman(n){let s='';for(const [v,c] of romanPairs)while(n>=v){n-=v;s+=c}return s}
function balanced(n){let s='',open=0,left=n;while(left||open){if(left&&(!open||random(0,1))){s+='(';left--;open++}else{s+=')';open--}}return s}
function stringCases(id){
 switch(id){
  case 'strings-remove-outer-parentheses':return ['','()','()()','(())','(()())','((()))()','('.repeat(6000)+')'.repeat(6000),'()'.repeat(6000),...copies(20,()=>balanced(random(1,100)))].map(scalar)
  case 'strings-reverse-words':return ['',' ','  hello   world  ','A','A B C','1 2 3','  a  ',('abc '.repeat(3000)).trim(),...copies(20,()=>copies(random(1,30),()=>word(random(1,12),letters+lower+'0123')).join(' '.repeat(random(1,5))))].map(scalar)
  case 'strings-largest-odd':return ['0','2','1','9','1000','123456','2468','7'.repeat(12000),'1'+'0'.repeat(11999),...copies(20,()=>pick('123456789')+word(random(1,100),'0123456789'))].map(scalar)
  case 'strings-common-prefix':{
   const a=[[],[''],['solo'],['abc',''],['flower','flow','flight'],['a','b'],['a','ab','abc'],['x'.repeat(6000),'x'.repeat(6000)],Array(1000).fill('same'),...copies(20,()=>{const p=word(random(1,10));return copies(random(2,15),()=>p+word(random(0,12)))})]
   return a.map(w=>line(w.length,...w))
  }
  case 'strings-isomorphic':case 'strings-rotation':case 'strings-anagram':{
   const long=word(6000,'abCD 9'),rotate=(a,n)=>a.slice(n)+a.slice(0,n)
   const edges=[['',''],['','a'],['a','a'],['ab','aa'],['ab','ba'],['aab','abb'],['Aa','aa'],['a b','ab '],[long,id==='strings-isomorphic'?long.replace(/a/g,'x'):id==='strings-rotation'?rotate(long,3000):[...long].reverse().join('')],['a  b','a b '],[' ','']]
   const fresh=copies(20,()=>{
    const a=word(random(2,80),'abCD 9'),n=random(0,a.length-1)
    if(random(0,1))return [a,id==='strings-isomorphic'?a.replace(/a/g,'x').replace(/b/g,'y'):id==='strings-rotation'?rotate(a,n):shuffled([...a]).join('')]
    return [a,word(a.length,'abCD 9')]
   })
   return [...edges,...fresh].map(a=>line(...a))
  }
  case 'strings-frequency-sort':return ['','a','A1a1','tree','bbaa','abcABC012','Z'.repeat(12000),'ab'.repeat(6000),...copies(20,()=>word(random(1,100),letters+lower+'0123456789'))].map(scalar)
  case 'strings-parentheses-depth':return ['','hello','()','()()','((()))','a(b(c)d)e','('.repeat(6000)+')'.repeat(6000),...copies(20,()=>[...balanced(random(1,80))].map(c=>random(0,1)?c:'a'+c).join(''))].map(scalar)
  case 'strings-roman-to-int':return [1,4,9,40,90,400,900,3999,1994,3888,...copies(20,()=>random(1,3999))].map(n=>scalar(roman(n)))
  case 'strings-atoi':return atoiCases(12000)
  case 'strings-exact-k-distinct':return [['',0],['',1],['abc',0],['aaa',1],['abc',3],['abc',4],['pqpqs',2],['a'.repeat(12000),1],[lower.repeat(461),26],...copies(20,()=>[word(random(1,140),'abcdef'),random(0,8)])].map(a=>line(...a))
  case 'strings-beauty-sum':return ['','a','aaaa','abc','aabcb','aaaaab','ab'.repeat(250),word(500),...copies(20,()=>word(random(2,50),'abcde'))].map(scalar)
  case 'strings-longest-palindrome':return ['','a','ab','babad','cbbd','aaaa','racecarxyz','abacdfgdcaba','a'.repeat(2000),'ab'.repeat(1000),...copies(20,()=>{const p=word(random(1,50),'abcd');return word(4)+p+[...p].reverse().join('')+word(4)})].map(scalar)
 }
 throw Error('Missing string generator')
}
export function expandedCandidates(id){
 requireContract(isExpanded(id))
 if(id.startsWith('cpp-basics-'))return cppCases(id)
 if(id.startsWith('stl-'))return stlCases(id)
 if(id.startsWith('recursion-'))return recursionCases(id)
 if(id.startsWith('strings-'))return stringCases(id)
 if(id.startsWith('sorting-recursive-'))return [[0],[B],[-B],[B,-B],[5,5,5],seq(500),seq(500).reverse(),randArray(500,-B,B),randArray(500,-2,2),...copies(20,()=>randArray(random(1,100),-B,B))].map(a=>arr(a))
 throw Error('Missing reviewed generator')
}
