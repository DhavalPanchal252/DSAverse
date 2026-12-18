/** Optional native C++ smoke test: all 14 Binary Search Tree reference implementations, independent of original-source review. */
import { registerHooks } from 'node:module'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn } from 'node:child_process'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=new Map(problems.filter(p=>editorials[p.id].module==='bst').map(p=>[p.id,p]))
// Deterministic, independent BigInt and small exhaustive oracles.
const extra={}
function add(id,input,expected){
 if(!chosen.has(id))throw Error('Unknown BST ID '+id)
 const entries=extra[id]??(extra[id]=[])
 if(![...chosen.get(id).samples,...entries].some(e=>e.input===input))entries.push({input,expected:String(expected)})
}
const arr=a=>a.length+'\n'+a.join(' ')+'\n'
const emit=a=>a.length?a.join(' '):'EMPTY'
const yn=b=>b?'YES':'NO'
const answer=v=>v===undefined?'NONE':String(v)
let seed=0x53315
const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
function node(v){return {v,l:null,r:null}}
function insertion(t,v){
 if(!t)return node(v)
 if(v<t.v)t.l=insertion(t.l,v)
 if(v>t.v)t.r=insertion(t.r,v)
 return t
}
function make(values){return values.reduce(insertion,null)}
function compact(t){
 if(!t)return []
 const q=[t],out=[]
 for(let i=0;i<q.length;i++){const p=q[i];out.push(p?p.v:'null');if(p)q.push(p.l,p.r)}
 while(out.at(-1)==='null')out.pop()
 return out
}
function keys(t,order){if(!t)return [];const l=keys(t.l,order),r=keys(t.r,order);return order==='pre'?[t.v,...l,...r]:[...l,t.v,...r]}
function inorderNodes(t){return t?[...inorderNodes(t.l),t,...inorderNodes(t.r)]:[]}
function rootPath(t,target){
 if(!t)return null
 if(t.v===target)return [t.v]
 const a=rootPath(t.l,target)??rootPath(t.r,target)
 return a?[t.v,...a]:null
}
function clone(t){return t?{v:t.v,l:clone(t.l),r:clone(t.r)}:null}
function remove(t,v){
 if(!t)return null
 if(v<t.v)t.l=remove(t.l,v)
 else if(v>t.v)t.r=remove(t.r,v)
 else if(!t.l||!t.r)return t.l??t.r
 else{
  t.v=Math.min(...keys(t.r,'in'))
  t.r=remove(t.r,t.v)
 }
 return t
}
function arbitrary(n){
 if(!n)return null
 const t=node(rnd(12)-6),slots=[[t,'l'],[t,'r']]
 for(let i=1;i<n;i++){
  const [p,k]=slots.splice(rnd(slots.length),1)[0];p[k]=node(rnd(12)-6)
  slots.push([p[k],'l'],[p[k],'r'])
 }
 return t
}
function valid(t){const a=keys(t,'in');return a.every((v,i)=>i===0||a[i-1]<v)}
function put(id,t,result,suffix=''){add('bst-'+id,arr(compact(t))+suffix,result)}
for(let trial=0;trial<65;trial++){
 const n=trial===0?0:1+rnd(20),set=new Set()
 while(set.size<n)set.add(rnd(80)-40)
 const values=[...set]
 if(trial%5===0&&values.length)values[0]=-2147483648
 if(trial%5===1&&values.length)values[values.length-1]=2147483647
 const t=make(values),sorted=[...values].sort((a,b)=>a-b)
 const query=trial%3===0&&n?values[rnd(n)]:rnd(100)-50
 put('search',t,yn(sorted.includes(query)),query+'\n')
 put('min-max',t,answer(sorted[0])+' '+answer(sorted.at(-1)))
 put('floor',t,answer(sorted.filter(v=>v<=query).at(-1)),query+'\n')
 put('ceil',t,answer(sorted.find(v=>v>=query)),query+'\n')
 put('insert',t,emit(compact(insertion(clone(t),query))),query+'\n')
 put('delete',t,emit(compact(remove(clone(t),query))),query+'\n')
 const k=trial%7===0?-1:rnd(n+3)
 put('kth-smallest',t,answer(k>0?sorted[k-1]:undefined),k+'\n')
 put('kth-largest',t,answer(k>0?sorted[n-k]:undefined),k+'\n')
 const u=trial%2?t:arbitrary(n)
 put('validate',u,yn(valid(u)))
 const a=n&&trial%3===0?values[rnd(n)]:query,b=n&&trial%4!==0?values[rnd(n)]:rnd(100)-50
 const p=rootPath(t,a),q=rootPath(t,b)
 let lca;if(p&&q){for(let i=0;i<Math.min(p.length,q.length)&&p[i]===q[i];i++)lca=p[i]}
 put('lca',t,answer(lca),a+' '+b+'\n')
 add('bst-from-preorder',arr(keys(t,'pre')),emit(compact(t)))
 put('predecessor-successor',t,answer(sorted.filter(v=>v<query).at(-1))+' '+answer(sorted.find(v=>v>query)),query+'\n')
 const target=n>1&&trial%3===0?values[0]+values[1]:rnd(200)-100
 let found=false
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(sorted[i]+sorted[j]===target)found=true
 put('two-sum',t,yn(found),target+'\n')
 const broken=clone(t),nodes=inorderNodes(broken)
 if(n>=2&&trial%3!==0){let i=rnd(n),j=trial%3===1?(i+1)%n:rnd(n-1);if(trial%3!==1&&j>=i)j++;[nodes[i].v,nodes[j].v]=[nodes[j].v,nodes[i].v]}
 // The expected tree is obtained by reassigning sorted keys to the same inorder slots.
 const fixed=clone(broken),fixedNodes=inorderNodes(fixed),fixedKeys=fixedNodes.map(p=>p.v).sort((a,b)=>a-b)
 for(let i=0;i<fixedNodes.length;i++)fixedNodes[i].v=fixedKeys[i]
 put('recover',broken,emit(compact(fixed)))
}
const lo=-2147483648,hi=2147483647
add('bst-floor','1\n-1\n-1\n',-1)
add('bst-ceil','1\n-1\n-1\n',-1)
add('bst-predecessor-successor','3\n0 -1 1\n0\n','-1 1')
add('bst-two-sum','3\n-2147483648 null -2147483647\n-4294967295\n','YES')
add('bst-two-sum','2\n2147483647 2147483646\n-3\n','NO')
add('bst-validate','2\n1 1\n','NO')
add('bst-lca','3\n0 -1 1\n-1 -1\n',-1)
// A 10,001-node skewed right spine fits exactly 20,001 compact tree tokens.
const n=10001,deep=[0];for(let i=1;i<n;i++)deep.push('null',i)
const input=arr(deep)
add('bst-search',input+(n-1)+'\n','YES')
add('bst-min-max',input,'0 '+(n-1))
add('bst-floor',input+hi+'\n',n-1)
add('bst-ceil',input+lo+'\n',0)
add('bst-insert',input+n+'\n',emit([...deep,'null',n]))
add('bst-delete',input+'0\n',emit(deep.slice(2)))
add('bst-kth-smallest',input+n+'\n',n-1)
add('bst-kth-largest',input+n+'\n',0)
add('bst-validate',input,'YES')
add('bst-lca',input+(n-2)+' '+(n-1)+'\n',n-2)
add('bst-predecessor-successor',input+(n-2)+'\n',(n-3)+' '+(n-1))
add('bst-two-sum',input+(2*n-3)+'\n','YES')
const swapped=[...deep];[swapped[0],swapped[swapped.length-1]]=[swapped.at(-1),swapped[0]]
add('bst-recover',arr(swapped),emit(deep))
const largeN=20001,pre=Array.from({length:largeN},(_,i)=>i),shape=[0]
for(let i=1;i<largeN;i++)shape.push('null',i)
add('bst-from-preorder',arr(pre),emit(shape))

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
