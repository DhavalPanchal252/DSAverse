import {createHash,randomUUID} from 'node:crypto'
import {existsSync,lstatSync,readFileSync,writeFileSync,readdirSync,rmSync,renameSync} from 'node:fs'
import {join,relative} from 'node:path'
import {createStagingAssets,maxAsset} from '../judge-staging/assets.mjs'
const sha=b=>createHash('sha256').update(b).digest('hex')
const compiler='compiler/browsercc/'
const browserccIndexSha='0265e7fccbf29facb65db6cc59045bec746fc184fe5f0fdf05aa0150d9699570'
const normalized=s=>s.replaceAll('\r\n','\n')
export function patchCompilerIndex(source,loader){
 if(!/^free-loader\.[a-f0-9]{24}\.js$/.test(loader))throw Error('Invalid loader name')
 // Explicit integration points in the locked browsercc 0.1.1 module. Any package
 // upgrade needs a reviewed adaptation and fresh real-browser compile test.
 const before='import Clang from "./clang.js";'
 const after='import ClangCore from "./clang.js";\nimport {loadBinary} from "./'+loader+'";\nexport {loadBinary};\nconst Clang = async (options) => ClangCore(options.instantiateWasm ? options : {...options, wasmBinary: await loadBinary("clang.wasm")});'
 const sysroot='await (await fetch(new URL("sysroot.tar", import.meta.url).href)).arrayBuffer()'
 function replace(s,from,to){if(s.split(from).length!==2)throw Error('Unexpected browsercc integration point');return s.replace(from,to)}
 return replace(replace(source,before,after),sysroot,'await loadBinary("sysroot.tar")')
}
function inventory(dir,base=dir){
 if(!lstatSync(dir).isDirectory())throw Error('Invalid asset directory')
 const files=[]
 for(const name of readdirSync(dir).sort()){
  const p=join(dir,name),st=lstatSync(p)
  if(st.isDirectory()){files.push(...inventory(p,base));continue}
  if(!st.isFile()||st.size>maxAsset)throw Error('Invalid staging asset')
  files.push({path:relative(base,p).replaceAll('\\','/'),bytes:st.size,sha256:sha(readFileSync(p))})
 }
 return files
}
export function createFreeAssets(dist,destination){
 const temp=destination+'-tmp-'+randomUUID()
 try{
  const report=createStagingAssets(dist,temp)
  const indexPath=join(temp,compiler,'index.js'),source=normalized(readFileSync(indexPath,'utf8'))
  if(sha(source)!==browserccIndexSha)throw Error('Unreviewed browsercc index; use the locked dependency and clean build')
  const manifest=JSON.parse(readFileSync(join(temp,compiler,'chunks/manifest.json'),'utf8'))
  const loaderSource=normalized(readFileSync(new URL('./browser-loader.mjs',import.meta.url),'utf8'))+'\nexport const loadBinary=createLoader('+JSON.stringify(manifest.files)+',import.meta.url);\n'
  const loader='free-loader.'+sha(loaderSource).slice(0,24)+'.js'
  writeFileSync(join(temp,compiler,loader),loaderSource,{flag:'wx'})
  writeFileSync(indexPath,patchCompilerIndex(source,loader))
  const htmlPath=join(temp,'index.html'),html=readFileSync(htmlPath,'utf8')
  if((html.match(/<html\s/g)??[]).length!==1||html.includes('data-dsaverse-deployment'))throw Error('Unexpected app HTML')
  writeFileSync(htmlPath,html.replace('<html ','<html data-dsaverse-deployment="free-pilot" '))
  // Only immutable hash-named assets get long browser caching. Other assets
  // retain ETag revalidation so current HTML/compiler entry points stay fresh.
  writeFileSync(join(temp,'_headers'),'/compiler/browsercc/chunks/*.bin\n  Cache-Control: public, max-age=31536000, immutable\n/compiler/browsercc/'+loader+'\n  Cache-Control: public, max-age=31536000, immutable\n',{flag:'wx'})
  const files=inventory(temp)
  if(files.length>19000)throw Error('Too many public files')
  if(existsSync(destination)){if(JSON.stringify(inventory(destination))!==JSON.stringify(files))throw Error('Existing free assets differ; use a new clean release directory')}
  else renameSync(temp,destination)
  return {fileCount:files.length,totalBytes:files.reduce((n,f)=>n+f.bytes,0),maxFileBytes:Math.max(...files.map(f=>f.bytes)),indexSha256:files.find(f=>f.path==='index.html').sha256,loader,split:report.split,compilerRoutesThroughWorker:0}
 }finally{if(existsSync(temp))rmSync(temp,{recursive:true,force:true,maxRetries:5,retryDelay:100})}
}
