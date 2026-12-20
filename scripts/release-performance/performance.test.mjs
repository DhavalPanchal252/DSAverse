import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {problemIndex,hasProblem} from '../../apps/web/src/arena/problem-index.ts'
import {problems,editorials,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
import {matchesProblemOutput as compare} from '../../apps/web/src/arena/output.ts'
import {auditBuild} from './audit.mjs'

test('lightweight index contains exactly the current curriculum identities, source mappings and order',()=>{
 assert.deepEqual(problemIndex,problems.map(({id,title,level})=>({id,title,level,module:editorials[id].module,sourcePath:editorials[id].sourcePath})))
 assert.equal(new Set(problemIndex.map(p=>p.id)).size,problems.length)
 assert.ok(problemIndex.every(p=>hasProblem(p.id)))
 for(const id of ['','invalid','__proto__','toString',' ARRAY-SUM '])assert.equal(hasProblem(id),false)
 assert.ok(problemIndex.every(p=>Object.keys(p).length===5))
})
test('generated index is current and check mode never rewrites it',()=>{
 const path=new URL('../../apps/web/src/arena/problem-index.ts',import.meta.url)
 const original=readFileSync(path)
 const result=spawnSync(process.execPath,[fileURLToPath(new URL('./generate-index.mjs',import.meta.url)),'--check'],{encoding:'utf8'})
 assert.equal(result.status,0,result.stderr)
 assert.deepEqual(readFileSync(path),original)
})
test('output comparison uses the exact original exported grader without curriculum dependency',()=>{
 assert.equal(compare,matchesProblemOutput)
 for(const p of problems)for(const sample of p.samples)assert.equal(compare(sample.expected,sample.expected,p.id),true)
 assert.equal(compare('  * \r\n ***','  *\n ***','cpp-basics-15'),true)
 assert.equal(compare('*\n***','  *\n ***','cpp-basics-15'),false)
})
test('shell lazily loads content, retains provider and protects navigation during loading',()=>{
 const read=p=>readFileSync(new URL('../../apps/web/src/'+p,import.meta.url),'utf8')
 const app=read('App.tsx'),route=read('navigation/RouteContent.tsx'),scroll=read('navigation/ScrollMemory.tsx')
 assert.match(app,/lazy\(\(\) => import\('\.\/SourceLibrary'\)/)
 assert.match(app,/<RouteContent key=\{loc.pathname\}><Routes>/)
 assert.match(app,/<WorkspaceProvider><Shell\/>/)
 assert.match(route,/data-navigation-loading/);assert.match(route,/data-navigation-error/)
 assert.match(route,/window.location.reload\(\)/)
 assert.match(scroll,/if\(pending\)\{started=performance.now\(\);frame=requestAnimationFrame\(apply\);return\}/)
 assert.match(scroll,/hasProblem\(requested\)/)
})
test('production audit follows transitive imports and rejects an eager heavy chunk or missing asset',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dsaverse-perf-'))
 try{
  mkdirSync(join(dir,'.vite'));mkdirSync(join(dir,'assets'))
  const file='assets/main.js';writeFileSync(join(dir,file),'console.log("main")')
  const m={'index.html':{file,isEntry:true,dynamicImports:[]}}
  for(const name of ['arena/CodingArena','roadmap/LessonContent','SourceLibrary','visual/AlgorithmLab']){
   const key='src/'+name+'.tsx',asset='assets/'+name.split('/').at(-1)+'.js'
   writeFileSync(join(dir,asset),'export default function(){return null}')
   m[key]={file:asset,isDynamicEntry:true};m['index.html'].dynamicImports.push(key)
  }
  const save=()=>writeFileSync(join(dir,'.vite/manifest.json'),JSON.stringify(m))
  save();assert.equal(auditBuild(dir).js.bytes,19)
  m['index.html'].imports=['shared'];m.shared={file:'assets/shared.js',imports:['src/arena/CodingArena.tsx']}
  writeFileSync(join(dir,'assets/shared.js'),'export const value=1')
  save();assert.throws(()=>auditBuild(dir),/leaked/)
  m.shared.imports=[];m.shared.file='assets/missing.js';save();assert.throws(()=>auditBuild(dir),/ENOENT/)
 }finally{rmSync(dir,{recursive:true,force:true})}
})
