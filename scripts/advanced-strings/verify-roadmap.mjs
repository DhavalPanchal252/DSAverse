import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {registerHooks} from 'node:module'
const here=fileURLToPath(new URL('.',import.meta.url)),root=resolve(here,'../..')
registerHooks({resolve(specifier,context,next){
 if(context.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(specifier))return next(specifier+'.ts',context)
 return next(specifier,context)
}})
const {buildSheet,stats}=await import('../../apps/web/src/roadmap/model.ts')
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const expected=JSON.parse(readFileSync(resolve(here,'source-map.json'),'utf8'))
const want=new Set(expected.map(s=>s.path))
const args=process.argv.slice(2)
if(args.length>1){console.error('Usage: node scripts/advanced-strings/verify-roadmap.mjs [path-to-catalog-index.json]');process.exit(2)}
const path=args[0]?resolve(args[0]):resolve(root,'apps/web/public/catalog/index.json')
try{
 const c=JSON.parse(readFileSync(path,'utf8'))
 if(!Array.isArray(c.items))throw Error('Invalid catalog: items array missing.')
 const imported=c.items.filter(e=>e?.module==='advanced-strings')
 const importedPaths=new Set(imported.map(e=>e.path))
 const missing=expected.filter(s=>!importedPaths.has(s.path)).map(s=>s.path)
 const unexpected=imported.filter(e=>!want.has(e.path)).map(e=>e.path)
 if(missing.length||unexpected.length||imported.length!==15||importedPaths.size!==15){
  console.error('Advanced Strings catalog does not exactly match the delivered source snapshot.')
  if(missing.length)console.error('Missing:',missing.join('\n'))
  if(unexpected.length)console.error('Unexpected:',unexpected.join('\n'))
  throw Error('Review your generated catalog before installing or renaming source paths.')
 }
 const sheet=buildSheet(c.items),module=sheet.find(m=>m.module.slug==='advanced-strings')
 if(!module)throw Error('Advanced Strings module missing.')
 const rows=module.rows
 const ready=rows.filter(r=>r.source&&r.problemId&&editorials[r.problemId]?.sourcePath===r.source.path&&problems.some(p=>p.id===r.problemId))
 console.table(rows.map(r=>({lesson:r.title,source:r.source?.path??'(missing)',ready:ready.includes(r)?'YES':'NO'})))
 if(rows.length!==15||ready.length!==15||new Set(ready.map(r=>r.problemId)).size!==15)throw Error('Not all 15 source rows are linked to unique complete lessons.')
 const total=stats(sheet.flatMap(m=>m.rows),{})
 console.log('PASS: Advanced Strings — 15 ready, 0 source only.')
 console.log(`Whole roadmap: ${total.ready}/${total.total} ready; completion checkboxes are unchanged.`)
}catch(e){console.error('FAIL:',e.message);if(e.code==='ENOENT')console.error('Generate your source catalog with node scripts/ingest-dsa/ingest.mjs, then try again.');process.exitCode=1}
