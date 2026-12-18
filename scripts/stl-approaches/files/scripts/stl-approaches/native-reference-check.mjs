/** Optional native verification: independent JS oracles for all 22 STL Practice references. */
import {registerHooks} from 'node:module'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=problems.filter(p=>editorials[p.id].module==='stl');assert.equal(chosen.length,22)
let seed=53322;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n},repeat=(n,gen)=>Array.from({length:n},(_,i)=>gen(i)),value=()=>rnd(41)-20
const asc=a=>[...a].sort((x,y)=>x-y),unique=a=>[...new Set(a)],empty=a=>a.length?a.join(' '):'EMPTY'
function input(a,...rest){return [a.length,...a,...rest.flat()].join(' ')+'\n'}
function permutations(s){const v=new Set;function visit(pref,remaining){if(!remaining.length){v.add(pref);return}for(let i=0;i<remaining.length;i++)visit(pref+remaining[i],remaining.slice(0,i)+remaining.slice(i+1))}visit('',s);return [...v].sort().join('\n')}
function caseFor(id,a,random=false){
 const n=a.length,x=random?value():-1000000,y=random?value():1000000,k=random?rnd(n):n-1
 let result,params=[]
 switch(id){
  case 'deque': result=[x,...a,y].join(' ')+'\n'+x+' '+y;params=[x,y];break
  case 'lists': result=[x,...a,y].join(' ');params=[x,y];break
  case 'iterator-begin':result=a[k];params=[k];break
  case 'iterator-end':result=a[n-1-k];params=[k];break
  case 'iterator-loop':result=a.join(' ')+'\n'+a.join(' ');break
  case 'lower-bound':{const s=asc(unique(a));result=(s.find(z=>z>=x)??'NONE')+' '+(s.find(z=>z>x)??'NONE');params=[x];break}
  case 'map':{const s=new Map;for(const z of a)s.set(z,(s.get(z)??0)+1);result=[s.get(x)??0,...[...s.keys()].sort((u,v)=>u-v).map(z=>z+' '+s.get(z))].join('\n');params=[x];break}
  case 'maxelement':result=Math.max(...a);break
  case 'multisets':{const copy=[...a],i=copy.indexOf(x);if(i>=0)copy.splice(i,1);result=empty(asc(copy.filter(z=>z!==y)));params=[x,y];break}
  case 'priorityqueue':{const s=asc(a);assert.ok(n>=2);result=[s[n-1],s[n-2],s[0],s[1]].join(' ');break}
  case 'queue':{assert.ok(n>=2);const arr=[...a];arr[n-1]+=x;result=[arr[0],arr[1],arr[n-1]].join(' ');params=[x];break}
  case 'sets':result=empty(asc(unique(a).filter(z=>z!==x)));params=[x];break
  case 'sort':{const s=asc(a);result=s.join(' ')+'\n'+[...s].reverse().join(' ');break}
  case 'stack':result=[...a].reverse().join(' ');break
  case 'unorderset':{const q=random?repeat(1+rnd(30),value):[a[0],a[n-1],x,y];const set=new Set(a);result=q.map(z=>set.has(z)?'YES':'NO').join('\n');params=[q.length,q];break}
  case 'vector':{const arr=[...a,x,y];result=[arr.length,arr[0],arr.at(-1)].join(' ')+'\n'+arr.join(' ');params=[x,y];break}
  case 'vector-insert':{const p=random?rnd(n+1):n,count=random?1+rnd(20):1000;result=(n+count)+'\n'+[...a.slice(0,p),...Array(count).fill(x),...a.slice(p)].join(' ');params=[p,count,x];break}
  case 'vector-erase':{const l=random?rnd(n+1):0,r=random?l+rnd(n-l+1):n;result=empty([...a.slice(0,l),...a.slice(r)]);params=[l,r];break}
  default:throw Error(id)
 }
 return {input:input(a,...params),expected:String(result)}
}
function extras(id){
 const name=id.slice(4)
 if(name==='permutation')return ['a','aaaaaa','fedcba','aabbcc','cba','zzyx',...repeat(30,()=>repeat(1+rnd(6),()=>String.fromCharCode(97+rnd(4))).join(''))].map(s=>({input:s+'\n',expected:permutations(s)}))
 if(name==='popcount')return [[0,1,2,3,255,256,1000000],...repeat(30,()=>repeat(1+rnd(50),()=>rnd(1000001))),repeat(1000,i=>i*1000)].map(a=>({input:input(a),expected:a.map(x=>x.toString(2).replaceAll('0','').length).join(' ')}))
 if(name==='pairs'||name==='sort-2'){
  const lists=[[[0,0]],[[-1000000,1000000],[1000000,-1000000],[0,0]],[[1,2],[2,2],[1,2],[0,2]],...repeat(30,()=>repeat(1+rnd(50),()=>[value(),value()])),repeat(1000,i=>[i%13-6,i%17-8])]
  return lists.map((a,i)=>{let k=i%a.length,expected,rest=[];if(name==='pairs'){const p=a[k];expected=[p[0],p[1],p[0]+p[1]].join(' ');rest=[k]}else expected=[...a].sort((x,y)=>x[1]-y[1]||y[0]-x[0]).map(p=>p.join(' ')).join('\n');return {input:[a.length,...a.flat(),...rest].join(' ')+'\n',expected}})
 }
 const min=name==='queue'||name==='priorityqueue'?2:1
 const arrays=[[0],[-1000000,1000000,0],[4,4,4,4],[-1,-1,0,1,1],...repeat(30,()=>repeat(min+rnd(80),value)),repeat(1000,i=>i%21-10)]
 const result=arrays.filter(a=>a.length>=min).map((a,i)=>caseFor(name,a,i>=4&&a.length!==1000))
 const add=(a,params,expected)=>result.push({input:input(a,...params),expected})
 if(name==='lower-bound'){add([1,2,2,3],[2],'2 3');add([-2,0],[9],'NONE NONE');add([-2,0],[0],'0 NONE')}
 if(name==='map')add([4,4,2],[9],'0\n2 1\n4 2')
 if(name==='multisets'){add([5,5,5],[5,5],'EMPTY');add([1,1,2,2,3],[1,2],'1 3')}
 if(name==='sets')add([7,7,7],[7],'EMPTY')
 if(name==='vector-insert'){add([1,2,3],[0,3,7],'6\n7 7 7 1 2 3');add([1,2,3],[1,2,0],'5\n1 0 0 2 3')}
 if(name==='vector-erase'){add([1,2,3],[0,0],'1 2 3');add([1,2,3],[3,3],'1 2 3');add([1,2,3,4],[1,3],'1 4')}
 if(name==='unorderset')add([1,1,2],[4,1,3,2,3],'YES\nNO\nYES\nNO')
 return result
}
const dir=mkdtempSync(join(tmpdir(),'dsaverse-stl-reference-'))
function run(cmd,args,input,timeout=60000){return new Promise((resolve,reject)=>{const child=spawn(cmd,args,{stdio:['pipe','pipe','pipe']});let out='',err='';const timer=setTimeout(()=>{child.kill();reject(Error('Timed out: '+cmd))},timeout);child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8');child.stdout.on('data',c=>{out+=c;if(out.length>4*1024*1024){child.kill();reject(Error('Output limit exceeded'))}});child.stderr.on('data',c=>{err+=c;if(err.length>4*1024*1024){child.kill();reject(Error('Diagnostic limit exceeded'))}});child.on('error',e=>{clearTimeout(timer);reject(e)});child.on('close',code=>{clearTimeout(timer);if(code===0)resolve(out);else reject(Error(cmd+' returned '+code+'\n'+err))});child.stdin.on('error',()=>{});child.stdin.end(input??'')})}
try{
 // Generate test fixtures before running the independent compiler jobs, making the seeded order deterministic.
 const tasks=chosen.map(p=>({p,extra:extras(p.id)})),fails=[];let cases=0,additional=0,compiled=0
 await Promise.all(Array.from({length:4},async()=>{for(;;){const job=tasks.shift();if(!job)return;const {p,extra}=job;try{const src=join(dir,p.id+'.cpp'),bin=join(dir,p.id+(process.platform==='win32'?'.exe':''));writeFileSync(src,formatSolution(editorials[p.id].solution));await run(process.env.CXX||'g++',['-std=c++20','-Wall','-Wextra','-Werror','-pedantic-errors','-O2',src,'-o',bin]);compiled++;const seen=new Set;for(const s of [...p.samples,...extra]){if(seen.has(s.input.trim()))continue;seen.add(s.input.trim());const actual=await run(bin,[],s.input,10000);assert.ok(matchesProblemOutput(actual,s.expected,p.id),p.id+' '+s.input.slice(0,100)+' expected '+s.expected.slice(0,100)+' got '+actual.slice(0,100));cases++;if(!p.samples.includes(s))additional++}console.log('PASS '+p.id+' ('+seen.size+' cases)')}catch(e){fails.push(e);console.error(p.id,e.message)}}}))
 if(fails.length)throw new AggregateError(fails,'STL reference checks failed')
 console.log('Compiled '+compiled+' formatted solutions; '+cases+' cases passed ('+additional+' additional).')
}finally{rmSync(dir,{recursive:true,force:true})}
