// Only public compiler binaries built from the existing installed package.
// The internal asset binding never forwards credentials or arbitrary user paths.
export interface StaticAssets {fetch(request:Request|URL|string):Promise<Response>}
const prefix='/compiler/browsercc/',manifestPath=prefix+'chunks/manifest.json'
const names=['clang.wasm','sysroot.tar'] as const
type Name=typeof names[number]
const chunkMax=4*1024*1024
const hex=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const int=(v:unknown,min:number,max:number):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=min&&v<=max
type Part={path:string;bytes:number;sha256:string}
type Entry={bytes:number;sha256:string;parts:Part[]}
const exact=(x:unknown,keys:string[]):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))
function parseManifest(value:unknown,name:Name):Entry{
 if(!exact(value,['version','files'])||value.version!==1||!exact(value.files,[...names]))throw Error('Invalid compiler asset manifest')
 const e=value.files[name]
 if(!exact(e,['bytes','sha256','parts'])||!int(e.bytes,1,64*1024*1024)||!hex(e.sha256)||!Array.isArray(e.parts)||e.parts.length<1||e.parts.length>16)throw Error('Invalid compiler asset')
 const parts:Part[]=[]
 for(const [i,p] of e.parts.entries()){
  if(!exact(p,['path','bytes','sha256'])||!int(p.bytes,1,chunkMax)||!hex(p.sha256)||p.path!==prefix+'chunks/'+name+'.'+i+'.'+p.sha256.slice(0,24)+'.bin'||i<e.parts.length-1&&p.bytes!==chunkMax)throw Error('Invalid compiler chunk')
  parts.push({path:p.path as string,bytes:p.bytes,sha256:p.sha256})
 }
 if(parts.reduce((sum,p)=>sum+p.bytes,0)!==e.bytes)throw Error('Invalid compiler asset size')
 return {bytes:e.bytes,sha256:e.sha256,parts}
}
async function bytes(response:Response,max:number){
 if(response.status!==200||response.headers.get('content-type')?.includes('text/html')||!response.body)throw Error('Compiler asset unavailable')
 const reader=response.body.getReader(),chunks:Uint8Array[]=[]
 let size=0
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw Error('Compiler asset oversized')}chunks.push(value)}}finally{reader.releaseLock()}
 const result=new Uint8Array(size);let offset=0
 for(const c of chunks){result.set(c,offset);offset+=c.byteLength}
 return result
}
const digest=async(b:Uint8Array)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b as Uint8Array<ArrayBuffer>)),n=>n.toString(16).padStart(2,'0')).join('')
export async function serveCompilerAsset(req:Request,assets:StaticAssets|undefined){
 const path=new URL(req.url).pathname,name=names.find(n=>path===prefix+n)
 if(!name||!assets||!['GET','HEAD'].includes(req.method))return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}})
 try{
  const response=await assets.fetch('https://assets.local'+manifestPath)
  const entry=parseManifest(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await bytes(response,16384))),name)
  const headers={'Content-Type':name==='clang.wasm'?'application/wasm':'application/x-tar','Cache-Control':'no-cache','ETag':'"'+entry.sha256+'"','X-DSAverse-Asset-Bytes':String(entry.bytes),'X-Content-Type-Options':'nosniff'}
  if(req.headers.get('If-None-Match')===headers.ETag)return new Response(null,{status:304,headers})
  if(req.method==='HEAD')return new Response(null,{status:200,headers:{...headers,'Content-Length':String(entry.bytes)}})
  let index=0
  const stream=new ReadableStream<Uint8Array>({async pull(controller){
   if(index===entry.parts.length){controller.close();return}
   const p=entry.parts[index++]
   try{
    // One bounded chunk at a time. Verify before exposing any bytes of the chunk.
    const data=await bytes(await assets.fetch('https://assets.local'+p.path),p.bytes)
    if(data.byteLength!==p.bytes||await digest(data)!==p.sha256)throw Error('Compiler chunk integrity mismatch')
    controller.enqueue(data)
    if(index===entry.parts.length)controller.close()
   }catch(error){controller.error(error)}
  }})
  // A missing or corrupt later chunk aborts the stream, rather than fabricating bytes.
  return new Response(stream,{headers:{...headers,'Content-Length':String(entry.bytes)}})
 }catch{return new Response('Compiler asset unavailable.',{status:503,headers:{'Cache-Control':'no-store','Content-Type':'text/plain'}})}
}
