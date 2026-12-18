import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { mkdir, copyFile, stat } from 'node:fs/promises'

export const compilerFiles=['index.js','clang.js','lld.js','clang.wasm','lld.wasm','sysroot.tar']

export async function prepareCompilerAssets(source,target){
  // Validate the complete installed package before touching the public directory.
  for(const file of compilerFiles){
    const input=join(source,file)
    let info
    try{info=await stat(input)}catch{throw Error('Missing compiler asset: '+file)}
    if(!info.isFile()||info.size===0)throw Error('Invalid compiler asset: '+file)
  }
  await mkdir(target,{recursive:true})
  for(const file of compilerFiles){
    await copyFile(join(source,file),join(target,file))
    console.log('Prepared '+file)
  }
}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const root=fileURLToPath(new URL('../../',import.meta.url))
  const require=createRequire(join(root,'apps/web/package.json'))
  try{
    const source=dirname(require.resolve('browsercc'))
    const target=resolve(root,'apps/web/public/compiler/browsercc')
    await prepareCompilerAssets(source,target)
    console.log('Compiler assets ready for Vite. Do not commit these generated files.')
  }catch(error){
    console.error('Browser compiler setup failed. Run pnpm install --frozen-lockfile from the project root, then retry.')
    console.error(error instanceof Error?error.message:String(error))
    process.exitCode=1
  }
}
