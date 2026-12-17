import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {resolve,dirname,basename} from 'node:path'
import {fileURLToPath} from 'node:url'
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..')
const read=p=>readFileSync(resolve(root,p),'utf8').replace(/\r\n/g,'\n')
const data=JSON.parse(readFileSync(resolve(here,'content.json'),'utf8'))
const sourceMap=JSON.parse(readFileSync(resolve(here,'source-map.json'),'utf8'))
const ids=data.problems.map(p=>p.id),paths=sourceMap.map(s=>s.path)
if(ids.length!==12||new Set(ids).size!==12||Object.keys(data.editorials).length!==12||
   paths.length!==12||new Set(paths).size!==12||
   ids.some((id,i)=>!data.editorials[id]||data.editorials[id].module!=='heaps'||
        data.editorials[id].sourcePath!==paths[i]||!paths[i].startsWith('14_heaps/'))){
 throw Error('Invalid Heaps content or source map; no files changed.')
}
const marker='// DSAverse: Heaps curriculum v1',p='apps/web/src/arena/problems.ts',targets=new Map()
if(read(p).includes(marker)){console.log('Heaps already installed. No files changed.');process.exit(0)}
function change(path,fn){targets.set(path,fn(read(path)))}
function swap(s,a,b){if(!s.includes(a))throw Error('Missing source anchor: '+a+'. Install Milestone 27 first; no files changed.');return s.replace(a,b)}
change(p,s=>{
 if(!s.includes('// DSAverse: Sliding Window curriculum v1')||!s.includes('export const editorials: Record<string,Editorial>'))throw Error('Milestone 27 problem schema required; no files changed.')
 if(data.problems.some(p=>s.includes('"'+p.id+'"')||s.includes("'"+p.id+"'")))throw Error('Duplicate Heaps problem ID; no files changed.')
 if(Object.values(data.editorials).some(e=>s.includes('"'+e.sourcePath+'"')||s.includes("'"+e.sourcePath+"'")))throw Error('Duplicate Heaps source mapping; no files changed.')
 return s+'\n'+marker+'\nproblems.push(...'+JSON.stringify(data.problems,null,2)+')\nObject.assign(editorials, '+JSON.stringify(data.editorials,null,2)+')\n'
})
change('scripts/problem-content/content.test.mjs',s=>swap(swap(s,'assert.equal(problems.length,302)','assert.equal(problems.length,314)'),'assert.equal(linked.length,301)','assert.equal(linked.length,313)'))
change('scripts/roadmap/sheet.test.mjs',s=>swap(swap(swap(s,'rows.filter(r=>r.problemId).length,302','rows.filter(r=>r.problemId).length,314'),'rows.filter(r=>r.source&&r.problemId).length,301','rows.filter(r=>r.source&&r.problemId).length,313'),'ready:302,bookmarks:1','ready:314,bookmarks:1'))
// Milestone 27 hard-coded the total inside its module test. Keep its lower
// bound, but centralize exact global counts in the catalog and roadmap tests.
change('scripts/sliding-window/sliding-window.test.mjs',s=>swap(s,'assert.equal(problems.length,302)','assert.ok(problems.length>=302)'))
const backup=resolve(root,'..',basename(root)+'-heaps-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
for(const path of targets.keys()){const dest=resolve(backup,path);mkdirSync(dirname(dest),{recursive:true});copyFileSync(resolve(root,path),dest)}
try{for(const [path,content] of targets)writeFileSync(resolve(root,path),content)}catch(err){for(const path of targets.keys())copyFileSync(resolve(backup,path),resolve(root,path));throw err}
console.log('Installed 12 Heaps lessons (314 total practice problems). Backup: '+backup)
