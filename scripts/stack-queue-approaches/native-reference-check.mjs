/** Optional native C++ smoke test: all 32 Stacks & Queues reference implementations, independent of original-source review. */
import { registerHooks } from 'node:module'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn } from 'node:child_process'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=new Map(problems.filter(p=>editorials[p.id].module==='stack-queue').map(p=>[p.id,p]))
// Fixed contract-boundary checks plus deterministic small independent oracles.
const extra={}
function add(id,input,expected){
 if(!chosen.has(id))throw Error('Unknown stack/queue ID '+id)
 const entries=extra[id]??(extra[id]=[])
 if(![...chosen.get(id).samples,...entries].some(e=>e.input===input))entries.push({input,expected:String(expected)})
}
const line=a=>a.join(' ')||'NONE'
const arr=a=>a.length+'\n'+a.join(' ')+'\n'
const fixed={
 'sq-balanced':[['([{}])[]\n','YES'],['((((\n','NO'],[')\n','NO']],
 'sq-infix-postfix':[['(a^b)^c\n','ab^c^'],['a/b*c\n','ab/c*']],
 'sq-infix-prefix':[['(a^b)^c\n','^^abc'],['a/b*c\n','*/abc']],
 'sq-prefix-infix':[['-a/bc\n','(a-(b/c))']],
 'sq-postfix-infix':[['abc/-\n','(a-(b/c))']],
 'sq-postfix-prefix':[['abc/-\n','-a/bc']],
 'sq2-prefix-postfix':[['-a/bc\n','abc/-']],
 'sq2-nge-subset':[['1\n7\n2\n1 2\n','NONE'],['2\n7 1\n0\n\n','NONE NONE']],
 'sq2-rainwater':[[arr([1000000000,0,0,0,1000000000]),'3000000000']],
 'sq2-asteroids':[[arr([2147483647,-2147483648]),'-2147483648'],[arr([-2147483648,-1]),'-2147483648 -1']],
 'sq2-subarray-minimums':[[arr(Array(1000).fill(1000000000)),'500500000000000']],
 'sq2-subarray-ranges':[[arr([-1000000000,1000000000,-1000000000]),'6000000000']],
 'sq2-remove-k-digits':[['000\n0\n','0'],['1000\n1\n','0'],['12345\n2\n','123'],['10\n1\n','0']],
 'sq2-histogram':[[arr([1000000000,1000000000,1000000000]),'3000000000']],
 'sq2-celebrity':[['0\n','-1'],['2\n1 1\n0 1\n','1']],
 'sq2-maximal-rectangle':[['3 0\n\n\n\n','0'],['3 3\n1 1 1\n1 1 1\n1 1 1\n','9']]
}
for(const [id,cases] of Object.entries(fixed))for(const [input,expected] of cases)add(id,input,expected)
const chain=Array(500).fill('a').join('+'),leftPrefix='+'.repeat(499)+'a'.repeat(500),leftPost='aa+'+'a+'.repeat(498)
add('sq-infix-postfix',chain+'\n',leftPost)
add('sq-infix-prefix',chain+'\n',leftPrefix)
const treeInfix='('.repeat(499)+'a'+ '+a)'.repeat(499)
add('sq-prefix-infix',leftPrefix+'\n',treeInfix)
add('sq-postfix-infix',leftPost+'\n',treeInfix)
add('sq-postfix-prefix',leftPost+'\n',leftPrefix)
add('sq2-prefix-postfix',leftPrefix+'\n',leftPost)
let seed=0x53a309
const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
for(let t=0;t<30;t++){
 const a=Array.from({length:random(13)},()=>random(9)-4), n=a.length
 const h=a.map(x=>Math.abs(x)), prices=h
 const circ=a.map((x,i)=>{for(let d=1;d<n;d++)if(a[(i+d)%n]>x)return a[(i+d)%n];return 'NONE'})
 const smaller=a.map((x,i)=>a.slice(i+1).find(y=>y<x)??'NONE')
 add('sq2-nge-circular',arr(a),line(circ))
 add('sq2-next-smaller',arr(a),line(smaller))
 const b=[...new Set(a)],q=Array.from({length:random(10)},()=>random(12)-5)
 const nge=q.map(x=>{const i=b.indexOf(x);return i<0?'NONE':b.slice(i+1).find(y=>y>x)??'NONE'})
 add('sq2-nge-subset',arr(q)+arr(b),line(nge))
 const indices=n?Array.from({length:random(10)},()=>random(n)):[]
 add('sq2-count-greater',arr(a)+arr(indices),line(indices.map(i=>a.slice(i+1).filter(x=>x>a[i]).length)))
 let water=0,minsum=0,ranges=0,area=0
 for(let i=0;i<n;i++){
  water+=Math.min(Math.max(...h.slice(0,i+1)),Math.max(...h.slice(i)))-h[i]
  let lo=Infinity,hi=-Infinity,minh=Infinity
  for(let j=i;j<n;j++){lo=Math.min(lo,a[j]);hi=Math.max(hi,a[j]);minh=Math.min(minh,h[j]);minsum+=lo;ranges+=hi-lo;area=Math.max(area,minh*(j-i+1))}
 }
 add('sq2-rainwater',arr(h),water);add('sq2-subarray-minimums',arr(a),minsum);add('sq2-subarray-ranges',arr(a),ranges);add('sq2-histogram',arr(h),area)
 const k=n?1+random(n):0,windows=[]
 if(k)for(let i=0;i+k<=n;i++)windows.push(Math.max(...a.slice(i,i+k)))
 add('sq2-window-max',arr(a)+k+'\n',line(windows))
 add('sq2-stock-span',arr(prices),line(prices.map((x,i)=>{let j=i;while(j>=0&&prices[j]<=x)j--;return i-j})))
 const ast=a.filter(x=>x!==0),survivors=[...ast]
 // Independent adjacent-pair simulation (no monotonic stack).
 for(let j=0;j+1<survivors.length;){const x=survivors[j],y=survivors[j+1];if(x>0&&y<0){if(x===-y)survivors.splice(j,2);else if(x>-y)survivors.splice(j+1,1);else survivors.splice(j,1);j=Math.max(0,j-1)}else j++}
 add('sq2-asteroids',arr(ast),line(survivors))
 const digits=Array.from({length:1+random(8)},()=>random(10)).join(''),del=random(digits.length+1),keep=digits.length-del
 let best=null
 for(let mask=0;mask<(1<<digits.length);mask++){let sub='';for(let j=0;j<digits.length;j++)if(mask&(1<<j))sub+=digits[j];if(sub.length===keep&&(best===null||sub<best))best=sub}
 add('sq2-remove-k-digits',digits+'\n'+del+'\n',(best??'').replace(/^0+/,'')||'0')
 const r=random(5),c=random(5),matrix=Array.from({length:r},()=>Array.from({length:c},()=>random(2)))
 let rectangle=0
 for(let i=0;i<r;i++)for(let j=0;j<c;j++)for(let x=i;x<r;x++)for(let y=j;y<c;y++){let ok=true;for(let z=i;z<=x;z++)for(let w=j;w<=y;w++)if(!matrix[z][w])ok=false;if(ok)rectangle=Math.max(rectangle,(x-i+1)*(y-j+1))}
 add('sq2-maximal-rectangle',r+' '+c+'\n'+matrix.map(row=>row.join(' ')).join('\n')+'\n',rectangle)
 const m=random(6),knows=Array.from({length:m},()=>Array.from({length:m},()=>random(2)))
 const celeb=knows.findIndex((row,i)=>row.every((v,j)=>i===j||(!v&&knows[j][i])))
 add('sq2-celebrity',arr(knows.map(row=>row.join(' '))),celeb)
}
// Model stateful structures with ordinary arrays (no stack/queue implementation reuse).
for(const [id,kind,capacity] of [
 ['sq-array-stack','stack',3],['sq-circular-queue','queue',3],
 ['sq-queue-stacks-push','queue',null],['sq-queue-stacks-lazy','queue',null],['sq-stack-one-queue','stack',null],['sq-stack-two-queues','stack',null],['sq-stack-linked','stack',null],['sq-queue-linked','queue',null],['sq-min-stack-pair','min',null],['sq-min-stack-encoded','min',null]
]){
 for(let trace=0;trace<5;trace++){
  const state=[],commands=[],results=[],queue=kind==='queue',min=kind==='min'
  const opts=[queue?'ENQUEUE':'PUSH',queue?'ENQUEUE':'PUSH',queue?'DEQUEUE':'POP',queue?'FRONT':'PEEK','SIZE','EMPTY',...(capacity!==null?['FULL']:[]),...(id==='sq-circular-queue'?['REAR']:[]),...(min?['MIN']:[])]
  for(let i=0;i<90;i++){
   const op=opts[random(opts.length)],v=[-2147483648,2147483647,-1,0,1,2,-8][random(7)]
   if(op==='ENQUEUE'||op==='PUSH'){commands.push(op+' '+v);if(state.length===capacity)results.push('FULL');else{state.push(v);results.push('OK')}}
   else{commands.push(op);let out
    if(op==='SIZE')out=state.length
    else if(op==='EMPTY')out=state.length?'NO':'YES'
    else if(op==='FULL')out=state.length===capacity?'YES':'NO'
    else if(!state.length)out='EMPTY'
    else if(op==='MIN')out=Math.min(...state)
    else if(op==='DEQUEUE')out=state.shift()
    else if(op==='POP')out=state.pop()
    else if(op==='FRONT')out=state[0]
    else out=state.at(-1)
    results.push(String(out))
   }
  }
  add(id,(capacity===null?'':capacity+' ')+commands.length+'\n'+commands.join('\n')+'\n',results.join('\n'))
 }
}
// LRU oracle: a simple array of [key,value] ordered least to most recent.
for(const capacity of [0,1,3,5])for(let t=0;t<4;t++){
 const state=[],commands=[],results=[]
 for(let i=0;i<90;i++){
  const key=random(8)-4,value=[-1,0,2147483647,-2147483648,8][random(5)],op=random(4)
  if(op===0){commands.push('SIZE');results.push(String(state.length));continue}
  const at=state.findIndex(x=>x[0]===key)
  if(op===1){commands.push('GET '+key);if(at<0)results.push('MISS');else{const item=state.splice(at,1)[0];state.push(item);results.push(String(item[1]))}}
  else{commands.push('PUT '+key+' '+value);if(at>=0)state.splice(at,1);if(capacity>0){if(state.length===capacity)state.shift();state.push([key,value])}results.push('OK')}
 }
 add('sq2-lru-cache',capacity+' '+commands.length+'\n'+commands.join('\n')+'\n',results.join('\n'))
}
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
