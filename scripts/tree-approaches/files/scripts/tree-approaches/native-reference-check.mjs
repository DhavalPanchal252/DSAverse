/** Optional native C++ smoke test: all 35 Binary Tree reference implementations, independent of original-source review. */
import { registerHooks } from 'node:module'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn } from 'node:child_process'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials,matchesProblemOutput}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution}=await import('../../apps/web/src/roadmap/solution-model.ts')
const chosen=new Map(problems.filter(p=>editorials[p.id].module==='binary-trees').map(p=>[p.id,p]))
// Deterministic, independent BigInt and small exhaustive oracles.
const extra={}
function add(id,input,expected){
 if(!chosen.has(id))throw Error('Unknown tree ID '+id)
 const entries=extra[id]??(extra[id]=[])
 if(![...chosen.get(id).samples,...entries].some(e=>e.input===input))entries.push({input,expected:String(expected)})
}
const emit=a=>a.length?a.join(' '):'EMPTY'
const group=a=>a.length?a.map(emit).join(' | '):'EMPTY'
const yn=b=>b?'YES':'NO'
const arr=a=>a.length+'\n'+a.join(' ')+'\n'
const push=(id,t,out,suffix='')=>add('bt-'+id,arr(compact(t))+suffix,out)
let seed=0x53314
const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
function tree(n,value,complete=false){
 if(!n)return null
 const root={v:value(0),l:null,r:null,p:null}
 const slots=[[root,'l'],[root,'r']]
 for(let i=1;i<n;i++){
  const [p,k]=slots.splice(complete?0:rnd(slots.length),1)[0]
  const q={v:value(i),l:null,r:null,p};p[k]=q;slots.push([q,'l'],[q,'r'])
 }
 return root
}
function bfs(t){if(!t)return [];let a=[t];for(let i=0;i<a.length;i++)for(const c of [a[i].l,a[i].r])if(c)a.push(c);return a}
function tokens(t){const q=[t],out=[];for(let i=0;i<q.length;i++){const p=q[i];out.push(p?p.v:'null');if(p)q.push(p.l,p.r)}return out}
function compact(t){let a=tokens(t);while(a.at(-1)==='null')a.pop();return a}
function order(t,kind){if(!t)return [];const l=order(t.l,kind),r=order(t.r,kind);return kind==='pre'?[t.v,...l,...r]:kind==='in'?[...l,t.v,...r]:[...l,...r,t.v]}
function height(t){return t?1+Math.max(height(t.l),height(t.r)):0}
function balanced(t){return !t||(Math.abs(height(t.l)-height(t.r))<=1&&balanced(t.l)&&balanced(t.r))}
const leaf=t=>t&&!t.l&&!t.r
function paths(t,prev=[]){if(!t)return [];const a=[...prev,t.v];return leaf(t)?[a]:[...paths(t.l,a),...paths(t.r,a)]}
function distances(t){const q=[[t,0,t.v]],seen=new Set([t]);for(let i=0;i<q.length;i++){const [p,d,s]=q[i];for(const x of [p.l,p.r,p.p])if(x&&!seen.has(x)){seen.add(x);q.push([x,d+1,s+x.v])}}return q}
function mirror(a,b){return !a||!b?a===b:a.v===b.v&&mirror(a.l,b.r)&&mirror(a.r,b.l)}
function boundary(t){
 if(!t)return [];if(leaf(t))return [t.v]
 const l=[],r=[];for(let x=t.l;x&&!leaf(x);x=x.l??x.r)l.push(x.v)
 for(let x=t.r;x&&!leaf(x);x=x.r??x.l)r.push(x.v)
 return [t.v,...l,...paths(t).map(p=>p.at(-1)),...r.reverse()]
}
function coordinates(t){if(!t)return [];const q=[[t,0,0,0n]];for(let i=0;i<q.length;i++){const [p,d,c,j]=q[i];if(p.l)q.push([p.l,d+1,c-1,2n*j]);if(p.r)q.push([p.r,d+1,c+1,2n*j+1n])}return q}
function dfsCodec(t){return t?[t.v,...dfsCodec(t.l),...dfsCodec(t.r)]:['#']}
function sumOK(t){return !t||leaf(t)||(t.v===(t.l?.v??0)+(t.r?.v??0)&&sumOK(t.l)&&sumOK(t.r))}
function convert(t){if(!t||leaf(t))return;let sub=(t.l?.v??0)+(t.r?.v??0);if(sub<t.v){if(t.l)t.l.v=t.v;if(t.r)t.r.v=t.v}convert(t.l);convert(t.r);t.v=(t.l?.v??0)+(t.r?.v??0)}
for(let trial=0;trial<32;trial++){
 const n=trial===0?0:1+rnd(15),t=tree(n,()=>rnd(9)-4),a=bfs(t),coords=coordinates(t)
 const pre=order(t,'pre'),ino=order(t,'in'),post=order(t,'post'),all='PRE '+emit(pre)+' | IN '+emit(ino)+' | POST '+emit(post)
 push('create-tree',t,[t,t?.l,t?.r,t?.r?.l].map(x=>x?.v??'null').join(' '))
 push('recursive-orders',t,all);push('all-orders-one-stack',t,all)
 push('iterative-preorder',t,emit(pre));push('iterative-inorder',t,emit(ino));push('iterative-postorder-one-stack',t,emit(post));push('iterative-postorder-two-stacks',t,emit(post))
 const levels=[],cols=new Map(),indices=[]
 for(const [p,d,c,j] of coords){(levels[d]??=[]).push(p.v);(indices[d]??=[]).push(j);if(!cols.has(c))cols.set(c,[]);cols.get(c).push([p.v,d])}
 const columns=[...cols.entries()].sort((a,b)=>a[0]-b[0]).map(x=>x[1])
 push('level-order',t,group(levels));push('zigzag',t,group(levels.map((l,i)=>i%2?[...l].reverse():l)));push('right-view',t,emit(levels.map(l=>l.at(-1))))
 push('maximum-depth',t,height(t));push('balanced',t,yn(balanced(t)))
 let diam=0,best=-Infinity
 for(const p of a)for(const [,d,s] of distances(p)){diam=Math.max(diam,d);best=Math.max(best,s)}
 push('diameter',t,diam);push('max-path-sum',t,n?best:'NONE')
 const other=trial%2?t:tree(n,()=>rnd(9)-4)
 push('identical',t,yn(JSON.stringify(compact(t))===JSON.stringify(compact(other))),arr(compact(other)))
 push('boundary',t,emit(boundary(t)));push('vertical-order',t,group(columns.map(col=>[...col].sort((a,b)=>a[1]-b[1]||a[0]-b[0]).map(x=>x[0]))))
 push('top-view',t,emit(columns.map(c=>c[0][0])));push('bottom-view',t,emit(columns.map(c=>c.at(-1)[0])))
 push('symmetric',t,yn(!t||mirror(t.l,t.r)));push('root-leaf-paths',t,group(paths(t)))
 const i=rnd(n+1),j=rnd(n+1),k=rnd(n+2)
 let lca='NONE';if(a[i]&&a[j]){const ancestors=new Set();for(let x=a[i];x;x=x.p)ancestors.add(x);let y=a[j];while(!ancestors.has(y))y=y.p;lca=y.v}
 push('lca',t,lca,i+' '+j+'\n')
 const ds=a[i]?distances(a[i]):[]
 push('distance-k',t,emit(ds.filter(x=>x[1]===k).map(x=>x[0].v)),i+' '+k+'\n')
 push('spread-time',t,ds.length?ds.at(-1)[1]:-1,i+'\n')
 let width=0n;for(const l of indices){const w=l.at(-1)-l[0]+1n;if(w>width)width=w}push('max-width',t,width)
 push('children-sum',t,yn(sumOK(t)))
 const nonneg=tree(n,()=>rnd(20));const input=arr(compact(nonneg));convert(nonneg);add('bt-convert-children-sum',input,emit(order(nonneg,'in')))
 const complete=tree(n,i=>i,true);push('complete-count',complete,n)
 const unique=tree(n,i=>i-7);let uPre=order(unique,'pre'),uIn=order(unique,'in'),uPost=order(unique,'post')
 add('bt-build-pre-in',arr(uPre)+uIn.join(' ')+'\n',emit(compact(unique)))
 add('bt-build-in-post',arr(uIn)+uPost.join(' ')+'\n',emit(compact(unique)))
 push('dfs-codec',t,emit(dfsCodec(t))+' | '+emit(compact(t)));push('bfs-codec',t,emit(tokens(t).map(v=>v==='null'?'#':v))+' | '+emit(compact(t)))
 push('morris-inorder',t,emit(ino)+' | '+emit(compact(t)));push('morris-preorder',t,emit(pre)+' | '+emit(compact(t)));push('flatten',t,emit(pre))
}
// Width beyond 32 bits: two outer chains of a 60-level conceptual tree.
const wide={v:1,l:null,r:null};let left=wide,right=wide
for(let i=1;i<60;i++){left.l={v:1,l:null,r:null};right.r={v:1,l:null,r:null};left=left.l;right=right.r}
push('max-width',wide,1n<<59n)
const deepN=10000,deep=[1];for(let i=1;i<deepN;i++)deep.push('null',1)
add('bt-maximum-depth',arr(deep),deepN);add('bt-diameter',arr(deep),deepN-1);add('bt-max-path-sum',arr(deep),deepN);add('bt-balanced',arr(deep),'NO')
add('bt-flatten',arr(deep),emit(Array(deepN).fill(1)));add('bt-spread-time',arr(deep)+'0\n',deepN-1)
const uniqueRight=Array.from({length:deepN},(_,i)=>i),uniqueTokens=[0];for(let i=1;i<deepN;i++)uniqueTokens.push('null',i)
add('bt-build-pre-in',arr(uniqueRight)+uniqueRight.join(' ')+'\n',emit(uniqueTokens))
add('bt-build-in-post',arr(uniqueRight)+[...uniqueRight].reverse().join(' ')+'\n',emit(uniqueTokens))
add('bt-max-path-sum','3\n-2147483648 -2147483648 -2147483648\n',-2147483648)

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
