// Runs only in the browser compiler worker. Static asset URLs are immutable and
// content-addressed. There is no service worker, judge API call or remote compiler.
const fileNames=['clang.wasm','sysroot.tar']
const chunkMax=4*1024*1024
const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const integer=(v,lo,hi)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi
const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
function validate(manifest,base){
 if(!manifest||Object.keys(manifest).sort().join(',')!==[...fileNames].sort().join(','))throw Error('Invalid compiler manifest.')
 for(const name of fileNames){
  const e=manifest[name]
  if(!e||!integer(e.bytes,1,64*1024*1024)||!hex(e.sha256)||!Array.isArray(e.parts)||!integer(e.parts.length,1,16))throw Error('Invalid compiler manifest.')
  let size=0
  for(let i=0;i<e.parts.length;i++){
   const p=e.parts[i],expected=new URL('chunks/'+name+'.'+i+'.'+String(p?.sha256).slice(0,24)+'.bin',base)
   if(!p||!hex(p.sha256)||!integer(p.bytes,1,chunkMax)||i<e.parts.length-1&&p.bytes!==chunkMax||p.path!==expected.pathname)throw Error('Invalid compiler chunk.')
   size+=p.bytes
  }
  if(size!==e.bytes)throw Error('Invalid compiler size.')
 }
}
export function createLoader(manifest,base,fetcher=fetch){
 validate(manifest,base)
 const loaded=new Map()
 async function chunk(p,cache){
  const res=await fetcher(new URL(p.path,base).href,{cache,credentials:'omit',redirect:'error'})
  if(!res.ok||res.headers.get('content-type')?.includes('text/html')||!res.body)throw Error('Compiler download unavailable.')
  const data=new Uint8Array(p.bytes),reader=res.body.getReader();let offset=0
  try{
   while(true){const {done,value}=await reader.read();if(done)break;if(offset+value.byteLength>data.length){await reader.cancel();throw Error('Compiler chunk exceeds expected size.')};data.set(value,offset);offset+=value.byteLength}
  }finally{reader.releaseLock()}
  if(offset!==data.length||await digest(data)!==p.sha256)throw Error('Compiler chunk integrity check failed.')
  return data
 }
 async function assemble(name){
  const e=manifest[name],out=new Uint8Array(e.bytes);let next=0
  const download=async()=>{
   while(next<e.parts.length){
    const i=next++,p=e.parts[i]
    let part
    try{part=await chunk(p,'force-cache')}catch{part=await chunk(p,'reload')}
    out.set(part,i*chunkMax)
   }
  }
  // Bounded parallelism reduces cold-start latency; memory is bounded by the
  // original compiler binary plus three chunk buffers per binary.
  await Promise.all(Array.from({length:Math.min(3,e.parts.length)},download))
  if(await digest(out)!==e.sha256)throw Error('Compiler integrity check failed.')
  return out.buffer
 }
 return function loadBinary(name){
  if(!fileNames.includes(name))return Promise.reject(Error('Unknown compiler binary.'))
  if(!loaded.has(name)){
   const promise=assemble(name).catch(e=>{if(loaded.get(name)===promise)loaded.delete(name);throw e})
   loaded.set(name,promise)
  }
  return loaded.get(name)
 }
}
