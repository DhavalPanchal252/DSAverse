import {randomInt} from 'node:crypto'
import {privateIds,maxPrivateCases} from '../api/src/judge/registry.ts'
import {isExpanded,isLineInput,contractLines,expandedExpected,expandedCandidates} from './coverage-contracts.mjs'
const M=1000000,MIN=-2147483648,MAX=2147483647
const arrayIds=new Set(['array-sum','binary-search','two-sum','largest-element','second-extrema','is-sorted','remove-duplicates','rotate-left-one','move-zeroes','linear-search','max-subarray','bubble-sort','selection-sort','insertion-sort','stl-maxelement','stl-popcount','stl-sort','stl-stack','recursion-reverse-array'])
const patterns=new Set(['cpp-basics-09','cpp-basics-10','cpp-basics-15'])
const targets=new Set(['binary-search','two-sum','linear-search'])
const yn=x=>x?'YES':'NO'
const sorted=a=>[...a].sort((a,b)=>a-b)
const bounded=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi
const requireContract=x=>{if(!x)throw Error('Input violates reviewed problem contract')}
const nums=input=>{
 requireContract(typeof input==='string'&&input.trim().length>0)
 const tokens=input.trim().split(/[ \t\r\n]+/)
 requireContract(tokens.every(x=>/^-?(0|[1-9]\d*)$/.test(x)))
 const values=tokens.map(Number);requireContract(values.every(Number.isSafeInteger));return values
}
const arrInput=(id,input)=>{
 const [n,...rest]=nums(input),targeted=targets.has(id)
 requireContract(bounded(n,1,1000)&&rest.length===n+Number(targeted))
 const a=rest.slice(0,n),target=rest[n]
 requireContract(a.every(x=>bounded(x,id==='stl-popcount'?0:-M,M))&&(!targeted||bounded(target,-M,M)))
 if(id==='binary-search'||id==='remove-duplicates')requireContract(a.every((x,i)=>!i||(id==='binary-search'?a[i-1]<x:a[i-1]<=x)))
 return {a,target}
}
function exactNums(input,count,lo,hi){const a=nums(input);requireContract(a.length===count&&a.every(n=>bounded(n,lo,hi)));return a}
function prime(n){if(n<2)return false;if(n%2===0)return n===2;for(let i=3;i*i<=n;i+=2)if(n%i===0)return false;return true}
function factors(n){const out=[];for(let p=2;p*p<=n;p++)if(n%p===0){out.push(p);while(n%p===0)n/=p}if(n>1)out.push(n);return out}
function divisors(n){const lo=[],hi=[];for(let i=1;i*i<=n;i++)if(n%i===0){lo.push(i);if(i*i!==n)hi.push(n/i)}return [...lo,...hi.reverse()]}
function sieve(n){const marked=new Uint8Array(n);let count=0;for(let p=2;p<n;p++)if(!marked[p]){count++;for(let j=p*p;j<n;j+=p)marked[j]=1}return count}
export function checkerFor(id){if(!privateIds.includes(id))throw Error('Unsupported contract');return /^cpp-basics-(09|1[0-9]|2[0-9]|3[01])$/.test(id)?'pattern':'tokens'}
export function checkOutput(id,actual,expected){
 if(typeof actual!=='string'||typeof expected!=='string'||actual.includes('\0')||actual.includes('\ufffd'))return false
 if(checkerFor(id)==='pattern'){
  const normalize=x=>x.replace(/\r\n/g,'\n').split('\n').map(line=>line.replace(/[ \t]+$/g,'')).join('\n').replace(/\n+$/,'')
  return normalize(actual)===normalize(expected)
 }
 const normalize=x=>x.trim().replace(/\s+/g,' ')
 return normalize(actual)===normalize(expected)
}
// Trusted, bounded reference oracles. No evaluation of learner code, shell or external programs.
export function expectedFor(id,input){
 checkerFor(id)
 if(isExpanded(id))return expandedExpected(id,input)
 if(arrayIds.has(id)){
  const {a,target}=arrInput(id,input),s=()=>sorted(a)
  switch(id){
   case 'array-sum':return String(a.reduce((sum,x)=>sum+x,0))
   case 'binary-search':return String(a.indexOf(target))
   case 'linear-search':return yn(a.includes(target))
   case 'two-sum':{const seen=new Set();for(const x of a){if(seen.has(target-x))return 'YES';seen.add(x)}return 'NO'}
   case 'largest-element':case 'stl-maxelement':return String(Math.max(...a))
   case 'second-extrema':{const u=[...new Set(s())];return u.length<2?'NONE':u[1]+' '+u.at(-2)}
   case 'is-sorted':return yn(a.every((x,i)=>!i||a[i-1]<=x))
   case 'remove-duplicates':return [...new Set(a)].join(' ')
   case 'rotate-left-one':return [...a.slice(1),a[0]].join(' ')
   case 'move-zeroes':{const u=a.filter(x=>x!==0);return [...u,...Array(a.length-u.length).fill(0)].join(' ')}
   case 'max-subarray':{let best=a[0],ending=a[0];for(const x of a.slice(1)){ending=Math.max(x,ending+x);best=Math.max(best,ending)}return String(best)}
   case 'bubble-sort':case 'selection-sort':case 'insertion-sort':return s().join(' ')
   case 'stl-sort':{const u=s();return u.join(' ')+'\n'+u.reverse().join(' ')}
   case 'stl-popcount':return a.map(x=>x.toString(2).split('1').length-1).join(' ')
   case 'stl-stack':case 'recursion-reverse-array':return [...a].reverse().join(' ')
  }
 }
 if(id==='cpp-basics-04')return String(Math.max(...exactNums(input,3,-M,M)))
 if(patterns.has(id)){
  const [n]=exactNums(input,1,1,10)
  return Array.from({length:n},(_,i)=>id==='cpp-basics-15'?' '.repeat(n-1-i)+'*'.repeat(2*i+1):Array(id==='cpp-basics-09'?n:i+1).fill('*').join(' ')).join('\n')
 }
 if(id==='recursion-palindrome'){
  requireContract(typeof input==='string'&&/^[A-Za-z]{1,1000}$/.test(input.trim()))
  const word=input.trim();return yn(word===[...word].reverse().join(''))
 }
 if(id==='maths-gcd'){let [a,b]=exactNums(input,2,0,1000000000);while(b)[a,b]=[b,a%b];return String(a)}
 if(id==='maths-divisors'||id==='maths-prime-factorization'){
  const [n]=exactNums(input,1,1,1000000000);return id==='maths-divisors'?divisors(n).join(' '):n===1?'NONE':factors(n).join(' ')
 }
 if(id==='maths-sieve'){const [n]=exactNums(input,1,0,M);return String(sieve(n))}
 if(id==='recursion-sum-n'){const [n]=exactNums(input,1,0,1000);return String(n*(n+1)/2)}
 if(id==='recursion-factorial'){const [n]=exactNums(input,1,0,20);let p=1n;for(let i=2n;i<=BigInt(n);i++)p*=i;return String(p)}
 if(id==='recursion-fibonacci'){const [n]=exactNums(input,1,0,90);let a=0n,b=1n;for(let i=0;i<n;i++)[a,b]=[b,a+b];return String(a)}
 const [n]=exactNums(input,1,id==='maths-armstrong'?0:MIN,MAX)
 const digits=String(Math.abs(n)),reversed=digits.split('').reverse().join('')
 switch(id){
  case 'maths-count-digits':return String(digits.length)
  case 'maths-reverse-number':{const r=Number(reversed)*(n<0?-1:1);return String(bounded(r,MIN,MAX)?r:0)}
  case 'maths-palindrome':return yn(n>=0&&digits===reversed)
  case 'maths-armstrong':return yn([...digits].reduce((sum,x)=>sum+Number(x)**digits.length,0)===n)
  case 'maths-prime':return yn(prime(n))
  default:throw Error('Missing oracle')
 }
}
const random=(a,b)=>randomInt(a,b+1)
const arr=(a,t)=>a.length+'\n'+a.join(' ')+'\n'+(t===undefined?'':t+'\n')
const scalar=n=>String(n)+'\n'
const randArray=(n,lo=-M,hi=M)=>Array.from({length:n},()=>random(lo,hi))
const uniqueSorted=n=>{const s=new Set();while(s.size<n)s.add(random(-M,M));return sorted(s)}
const pick=a=>a[random(0,a.length-1)]
const shuffled=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=random(0,i);[b[i],b[j]]=[b[j],b[i]]}return b}
export const canonicalInput=(input,id)=>isLineInput(id)?JSON.stringify(contractLines(id,input)):input.trim().split(/[ \t\r\n]+/).join(' ')
function candidates(id){
 if(isExpanded(id))return expandedCandidates(id)
 if(id==='binary-search'){
  const big=uniqueSorted(1000),mid=big[500],short=uniqueSorted(16),miss=()=>{let n;do n=random(-M,M);while(big.includes(n));return n}
  return [arr([-M],-M),arr([M],-M),arr([-M,0,M],-M),arr([-M,0,M],M),arr([-M,0,M],1),arr(big,mid),arr(big,big.at(-1)),arr(big,miss()),arr(short,short[0]),arr(short,short.at(-1)),arr(uniqueSorted(100),random(-M,M)),arr(uniqueSorted(5),random(-M,M)),arr(uniqueSorted(1000),random(-M,M))]
 }
 if(id==='two-sum'){
  const x=random(-499999,499999),y=random(-500000,500000),other=randArray(998)
  return [arr([x],2*x),arr([x,x],2*x),arr([-M,M],0),arr([0,0],0),arr([2,4,6],1),arr([-5,-4,9],-9),arr([1,3,8],16),arr([y,...other,-y],0),arr(randArray(1000,1,M),-1),arr(randArray(14),random(-M,M)),arr(randArray(50),random(-M,M)),arr(randArray(9),random(-M,M)),arr([x,y],x+y)]
 }
 if(arrayIds.has(id)){
  const big=randArray(1000,id==='stl-popcount'?0:-M,M)
  const base=[[M],[-M],[0],[0,0,0],[M,-M,M,-M],[9,8,7,6,5],big,[-9,-8,-7],[-3,-2,-1,0,1,2,3],[7,0,7,0,-3,0,1],[M,M,M],randArray(1000,-3,3),randArray(random(5,60)),randArray(12)]
  if(id==='linear-search')return [arr([M],M),arr([-M],M),arr([0,4,0],0),arr([-1,-1],-1),arr([-3,5,9],9),arr(big,big[0]),arr(big,big.at(-1)),arr(randArray(1000,1,M),0),arr(randArray(40),random(-M,M)),arr(randArray(18),random(-M,M)),arr(randArray(80),random(-M,M)),arr(randArray(7),random(-M,M)),arr(randArray(70),0)]
  if(id==='stl-popcount')return [[0],[M],[1,2,4,8,16],[255,256,257],[104857-1,104857,104857+1],[524287,524288,524289],big,randArray(1000,0,7),randArray(20,0,M),randArray(60,0,M),randArray(2,0,M),randArray(100,0,M),randArray(15,0,M)].map(a=>arr(a))
  if(id==='max-subarray')return [[-M],[-9,-3,-7],[0,0,0],[M,M],[-1,2,-1,3,-10],[5,-100,6],[-2,0,-3],[M,-M,M,-M],Array(1000).fill(M),big,randArray(1000,-3,3),randArray(20),randArray(45)].map(a=>arr(a))
  return base.map(a=>arr(id==='remove-duplicates'?sorted(a):a))
 }
 if(patterns.has(id))return Array.from({length:10},(_,i)=>scalar(i+1))
 if(id==='cpp-basics-04')return [[-M,-M,-M],[M,0,-M],[0,M,-M],[0,-M,M],[0,0,0],[M,M,-M],[-5,-7,-6],...Array.from({length:10},()=>randArray(3))].map(a=>a.join(' ')+'\n')
 if(id==='recursion-palindrome'){
  const alphabet='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',word=n=>Array.from({length:n},()=>pick(alphabet)).join(''),half=word(500),mid=word(250)
  return ['A','Aa','aa','ab','aAaa','ZzZ',half+[...half].reverse().join(''),word(1000),mid+'A'+[...mid].reverse().join(''),word(3),word(15),word(25),word(7)].map(s=>s+'\n')
 }
 if(id==='maths-gcd')return [[0,0],[0,1000000000],[1000000000,0],[1,999999937],[1000000000,1000000000],[999999999,1000000000],[2,4],[36,24],[random(1,50000)*10,random(1,50000)*10],[random(1,1000000000),random(1,1000000000)],[random(1,1000000000),random(1,1000000000)],[random(1,1000000000),random(1,1000000000)],[random(1,1000000000),random(1,1000000000)]].map(x=>x.join(' ')+'\n')
 const config={
  'maths-count-digits':[[0,MIN,MAX,-1,9,10,999999999,-1000000000],MIN,MAX],
  'maths-reverse-number':[[0,MIN,MAX,-1000,1000000000,1463847412,-1463847412,1534236469],MIN,MAX],
  'maths-palindrome':[[0,MIN,MAX,-11,1,1001,1000000001,1000000000,2147447412],0,MAX],
  'maths-armstrong':[[0,1,9,10,370,371,407,9474,548834,MAX],0,MAX],
  'maths-divisors':[[1,2,36,49,9973,1000000000,999950884,999999937],1,1000000000],
  'maths-prime':[[MIN,-1,0,1,2,3,4,49,2147483647,2147483646],MIN,MAX],
  'maths-prime-factorization':[[1,2,64,81,49,1000000000,999999937,999950884],1,1000000000],
  'maths-sieve':[[0,1,2,3,4,11,1000000,999983],0,M],
  'recursion-sum-n':[[0,1,2,999,1000],0,1000],
  'recursion-factorial':[[0,1,2,3,12,13,19,20],0,20],
  'recursion-fibonacci':[[0,1,2,3,46,47,89,90],0,90]
 }[id]
 if(!config)throw Error('Missing generator')
 const [edge,lo,hi]=config
 return [...edge,...Array.from({length:24},()=>random(lo,hi))].map(scalar)
}
export function generateCases(id,publicSamples=[]){
 checkerFor(id)
 const publicKeys=new Set(publicSamples.map(s=>canonicalInput(s.input,id))),seen=new Set(),cases=[]
 const pool=candidates(id).filter(input=>Buffer.byteLength(input)<=16384)
 // Output remains bounded by the unchanged sandbox and suite limits.
 // Retain important boundary cases even when they happen to be public samples.
 // Reserve at least two slots for fresh non-public candidates when the domain permits.
 const add=input=>{
  const key=canonicalInput(input,id)
  if(seen.has(key)||cases.length>=maxPrivateCases)return
  const expected=expectedFor(id,input)
  if(Buffer.byteLength(expected)>32768)return
  seen.add(key);cases.push({input,expected})
 }
 for(const input of pool.slice(0,10))add(input)
 for(const input of [...pool].reverse())if(!publicKeys.has(canonicalInput(input,id)))add(input)
 for(const input of pool)add(input)
 if(cases.length<4)throw Error('Insufficient distinct cases')
 return shuffled(cases)
}
