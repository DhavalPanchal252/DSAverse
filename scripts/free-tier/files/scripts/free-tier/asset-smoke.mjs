// Entire real build checked locally, including the new browser loader. No live API.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync,rmSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createFreeAssets} from './assets.mjs'
import {createLoader} from './browser-loader.mjs'
import {root,inspectBuild} from '../judge-staging/plan.mjs'
const sha=b=>createHash('sha256').update(b).digest('hex'),dir=mkdtempSync(join(tmpdir(),'dsaverse-free-assets-'))
try{
 const dist=join(root,'apps/web/dist'),target=join(dir,'assets');const initial=inspectBuild(root)
 const report=createFreeAssets(dist,target)
 const manifest=JSON.parse(readFileSync(join(target,'compiler/browsercc/chunks/manifest.json'),'utf8')).files
 let calls=0
 const load=createLoader(manifest,'https://local.invalid/compiler/browsercc/'+report.loader,async(url)=>{
  calls++;const file=join(target,new URL(url).pathname.slice(1));return existsSync(file)?new Response(readFileSync(file)):new Response(null,{status:404})
 })
 for(const name of ['clang.wasm','sysroot.tar']){
  const expected=readFileSync(join(dist,'compiler/browsercc',name)),received=Buffer.from(await load(name));assert.deepEqual(received,expected)
  const before=calls;assert.strictEqual(await load(name),await load(name));assert.equal(calls,before)
  assert.equal(sha(readFileSync(join(dist,'compiler/browsercc',name))),sha(expected))
  console.log(name+' — '+received.length+' bytes reconstructed and verified by browser loader')
 }
 assert.equal(inspectBuild(root).indexSha256,initial.indexSha256)
 assert.deepEqual(createFreeAssets(dist,target),report)
 console.log(JSON.stringify({mode:'free-static-assets-verified',...report,staticChunkFetches:calls,cloudChanged:false},null,2))
}finally{rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:100})}
