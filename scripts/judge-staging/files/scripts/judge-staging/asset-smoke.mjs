// Local-only byte-for-byte smoke of the actual production build. No network or provider resources.
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync,rmSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {createStagingAssets,splitNames} from './assets.mjs'
import {root,inspectBuild} from './plan.mjs'
import {serveCompilerAsset} from '../../apps/api/src/compiler-assets.ts'
const dir=mkdtempSync(join(tmpdir(),'dsaverse-staging-build-'))
const sha=b=>createHash('sha256').update(b).digest('hex')
try{
 const dist=join(root,'apps/web/dist'),stage=join(dir,'assets'),build=inspectBuild(root)
 const report=createStagingAssets(dist,stage)
 const binding={async fetch(url){const file=join(stage,new URL(url).pathname.slice(1));return existsSync(file)?new Response(readFileSync(file)):new Response(null,{status:404})}}
 for(const name of splitNames){
  const path='/compiler/browsercc/'+name,original=readFileSync(join(dist,path)),response=await serveCompilerAsset(new Request('https://local.invalid'+path),binding)
  assert.equal(response.status,200);assert.equal(response.headers.get('content-length'),String(original.length))
  const rebuilt=Buffer.from(await response.arrayBuffer());assert.equal(sha(rebuilt),sha(original));assert.deepEqual(rebuilt,original)
  assert.equal(sha(readFileSync(join(dist,path))),sha(original))
  console.log(name+' — '+original.length+' bytes reconstructed exactly')
 }
 assert.equal(sha(readFileSync(join(stage,'index.html'))),build.indexSha256)
 console.log(JSON.stringify({mode:'local-build-verified',...report,remoteChanged:false},null,2))
}finally{rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:100})}
