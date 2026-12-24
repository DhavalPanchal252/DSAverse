// Build a separate, reviewed static deployment tree; never alter apps/web/dist.
import {createHash} from 'node:crypto'
import {readdirSync,lstatSync,readFileSync,writeFileSync,mkdirSync,existsSync,rmSync,renameSync} from 'node:fs'
import {join,dirname,relative} from 'node:path'
import {randomUUID} from 'node:crypto'
export const maxAsset=25*1024*1024,chunkBytes=4*1024*1024
export const splitNames=['clang.wasm','sysroot.tar']
const prefix='compiler/browsercc/'
const sha=b=>createHash('sha256').update(b).digest('hex')
const allowed=p=>/^(?:index\.html|dsaverse\.svg|favicon\.svg|icons\.svg|assets\/[A-Za-z0-9._-]+\.(?:js|css|ttf)|approach-sources\/[a-z0-9-]+\.json|catalog\/index\.json|catalog\/sources\/[a-f0-9]{24}\.txt|compiler\/browsercc\/(?:index\.js|clang\.js|lld\.js|clang\.wasm|lld\.wasm|sysroot\.tar))$/.test(p)
function list(dir,base=dir){
 if(!lstatSync(dir).isDirectory())throw Error('Expected regular asset directory')
 const files=[]
 for(const name of readdirSync(dir).sort()){
  const path=join(dir,name),st=lstatSync(path),rel=relative(base,path).replaceAll('\\','/')
  if(st.isDirectory()){files.push(...list(path,base));continue}
  if(!st.isFile()||(st.size===0&&!/^catalog\/sources\/[a-f0-9]{24}\.txt$/.test(rel))||st.size>64*1024*1024)throw Error('Unexpected static file or size')
  files.push(rel)
 }
 return files
}
export function createStagingAssets(dist,destination){
 const files=list(dist),publicFiles=files.filter(p=>p!=='.vite/manifest.json')
 if(publicFiles.length>19000||!publicFiles.every(allowed)||!['index.html',...['index.js','clang.js','lld.js','clang.wasm','lld.wasm','sysroot.tar'].map(n=>prefix+n)].every(p=>publicFiles.includes(p)))throw Error('Unexpected build tree; build a clean public app')
 const expected=new Map(),chunks={}
 for(const name of publicFiles){
  const data=readFileSync(join(dist,name))
  if(splitNames.some(n=>name===prefix+n)){
   const file=name.slice(prefix.length),parts=[]
   for(let i=0,offset=0;offset<data.length;i++,offset+=chunkBytes){
    const part=data.subarray(offset,offset+chunkBytes),digest=sha(part),path=prefix+'chunks/'+file+'.'+i+'.'+digest.slice(0,24)+'.bin'
    parts.push({path:'/'+path,bytes:part.length,sha256:digest});expected.set(path,part)
   }
   chunks[file]={bytes:data.length,sha256:sha(data),parts}
  }else{
   if(data.length>maxAsset)throw Error('Static asset exceeds the provider limit')
   expected.set(name,data)
  }
 }
 expected.set(prefix+'chunks/manifest.json',Buffer.from(JSON.stringify({version:1,files:chunks})))
 const verify=dir=>{
  const actual=list(dir).sort(),want=[...expected.keys()].sort()
  if(JSON.stringify(actual)!==JSON.stringify(want))throw Error('Existing staging assets differ; use a new reviewed release directory')
  for(const [path,bytes] of expected)if(bytes.length>maxAsset||sha(readFileSync(join(dir,path)))!==sha(bytes))throw Error('Staging asset integrity mismatch')
 }
 if(existsSync(destination)){verify(destination)}
 else{
  const temp=destination+'-tmp-'+randomUUID()
  mkdirSync(temp,{mode:0o700})
  try{
   for(const [name,data] of expected){const p=join(temp,name);mkdirSync(dirname(p),{recursive:true});writeFileSync(p,data,{flag:'wx'})}
   verify(temp);renameSync(temp,destination)
  }catch(e){rmSync(temp,{recursive:true,force:true,maxRetries:5,retryDelay:100});throw e}
 }
 return {fileCount:expected.size,bytes:[...expected.values()].reduce((n,b)=>n+b.length,0),split:Object.fromEntries(Object.entries(chunks).map(([k,v])=>[k,{bytes:v.bytes,sha256:v.sha256,parts:v.parts.length}]))}
}
