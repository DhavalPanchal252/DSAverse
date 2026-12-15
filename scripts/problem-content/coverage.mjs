import { readFileSync,writeFileSync } from 'node:fs'
import { resolve,dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { editorials,problems } from '../../apps/web/src/arena/problems.ts'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..')
const catalog=JSON.parse(readFileSync(resolve(root,'apps/web/public/catalog/index.json'),'utf8'))
if(!Array.isArray(catalog.items))throw Error('Invalid source catalog; run the importer first.')
const paths=new Set(Object.values(editorials).map(e=>e.sourcePath).filter(Boolean));const counts={};const missing=[]
for(const entry of catalog.items){const bucket=counts[entry.module]??={total:0,linked:0};bucket.total++;if(paths.has(entry.path))bucket.linked++;else missing.push({module:entry.module,path:entry.path})}
console.table(counts);const linked=catalog.items.length-missing.length
const result={commit:catalog.commit,practiceProblems:problems.length,sourceFiles:catalog.items.length,linked,missing:missing.length,modules:counts,remaining:missing}
writeFileSync(resolve(root,'docs/problem-content-coverage.json'),JSON.stringify(result,null,2)+'\n');console.log(`${linked}/${catalog.items.length} source references have linked complete practice problems. ${missing.length} remaining. Report: docs/problem-content-coverage.json`)
