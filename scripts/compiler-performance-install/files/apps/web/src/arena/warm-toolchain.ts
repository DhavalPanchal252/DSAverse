// browsercc 0.1.1's public factories and sysroot helpers. Keep its driver
// invocation and compile flags, but compile toolchain WASM to reusable modules.
// Create fresh Emscripten instances/filesystems per compilation; never reuse
// learner-controlled compiler state. Linked programs run in another worker.
const flags=['-std=c++20','-O0','-fno-exceptions','-Wl,--max-memory=67108864']
const fileName='main.cpp'
type Instance={
 FS:{writeFile:(name:string,data:string|Uint8Array)=>void;readFile:(name:string,options:{encoding:'binary'})=>Uint8Array}
 callMain:(args:string[])=>number
}
type Factory=(options:{
 thisProgram:string
 printErr:(text:string)=>void
 instantiateWasm?:(imports:WebAssembly.Imports,receive:(instance:WebAssembly.Instance,module:WebAssembly.Module)=>void)=>WebAssembly.Exports
})=>Promise<Instance>
type BrowserCC={
 Clang:Factory;LLD:Factory
 loadBinary?:(name:'clang.wasm'|'sysroot.tar')=>Promise<ArrayBuffer>
 getCompilerInvocation:(name:string,source:string,flags:string[])=>Promise<{compilerArgs:string[];compilerArtifact:string;linkerArgs:string[];linerArtifact:string}>
 setUpSysroot:(instance:Instance,sysroot:ArrayBuffer)=>void
}
async function fetchBinary(name:string,url:string){
 const response=await fetch(new URL(name,url),{credentials:'omit',redirect:'error',cache:'force-cache'})
 if(!response.ok||response.headers.get('content-type')?.includes('text/html')||!response.body)throw Error('Compiler assets unavailable. Reload Arena and try again.')
 const reader=response.body.getReader(),chunks:Uint8Array[]=[];let size=0
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>64*1024*1024){await reader.cancel();throw Error('Compiler asset exceeds size limit.')}chunks.push(value)}}
 finally{reader.releaseLock()}
 const out=new Uint8Array(size);let offset=0;for(const chunk of chunks){out.set(chunk,offset);offset+=chunk.byteLength}
 return out.buffer
}
export async function loadToolchain(url:string){
 const cc:BrowserCC=await import(/* @vite-ignore */url)
 // Free deployment exports the integrity-checking split asset loader. Local
 // and staging keep their existing contiguous-asset route.
 const binary=(name:'clang.wasm'|'sysroot.tar')=>cc.loadBinary?cc.loadBinary(name):fetchBinary(name,url)
 const [clangModule,lldModule,sysroot,invocation]=await Promise.all([
  binary('clang.wasm').then(bytes=>WebAssembly.compile(bytes)),
  fetchBinary('lld.wasm',url).then(bytes=>WebAssembly.compile(bytes)),
  binary('sysroot.tar'),
  cc.getCompilerInvocation(fileName,'int main() { return 0; }',flags),
 ])
 const instantiate=(factory:Factory,module:WebAssembly.Module,thisProgram:string,printErr:(text:string)=>void)=>factory({
  thisProgram,printErr,
  instantiateWasm(imports,receive){
   const instance=new WebAssembly.Instance(module,imports)
   receive(instance,module)
   return instance.exports
  }
 })
 async function object(source:string,printErr:(text:string)=>void){
  const clang=await instantiate(cc.Clang,clangModule,'clang++',printErr)
  clang.FS.writeFile(fileName,source)
  cc.setUpSysroot(clang,sysroot)
  // Emscripten callMain prepends argv[0] in place; never mutate cached args.
  if(clang.callMain([...invocation.compilerArgs])!==0)return null
  return new Uint8Array(clang.FS.readFile(invocation.compilerArtifact,{encoding:'binary'}))
 }
 async function link(binary:Uint8Array,printErr:(text:string)=>void){
  const lld=await instantiate(cc.LLD,lldModule,'wasm-ld',printErr)
  lld.FS.writeFile(invocation.compilerArtifact,binary)
  cc.setUpSysroot(lld,sysroot)
  if(lld.callMain([...invocation.linkerArgs])!==0)return null
  return WebAssembly.compile(new Uint8Array(lld.FS.readFile(invocation.linerArtifact,{encoding:'binary'})))
 }
 return {async compile(source:string){
  let compileOutput=''
  const printErr=(text:string)=>{if(compileOutput.length<32768)compileOutput=(compileOutput+text+'\n').slice(0,32768)}
  const binary=await object(source,printErr)
  const module=binary?await link(binary,printErr):null
  return {module,compileOutput}
 }}
}
