import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdir, copyFile, stat } from 'node:fs/promises'
const root=fileURLToPath(new URL('../../',import.meta.url))
const require=createRequire(join(root,'apps/web/package.json'))
const source=dirname(require.resolve('browsercc'))
const target=resolve(root,'apps/web/public/compiler/browsercc')
const files=['index.js','clang.js','lld.js','clang.wasm','lld.wasm','sysroot.tar']
await mkdir(target,{recursive:true})
for(const file of files){const input=join(source,file);if(!(await stat(input)).isFile())throw Error(`Missing compiler asset: ${file}`);await copyFile(input,join(target,file));console.log(`Prepared ${file}`)}
console.log('Compiler assets ready for local Vite development. Do not commit these generated files.')
