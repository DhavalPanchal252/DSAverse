import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {resolve,dirname,basename} from 'node:path'
import {fileURLToPath} from 'node:url'
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..')
const read=p=>readFileSync(resolve(root,p),'utf8').replace(/\r\n/g,'\n')
const data=JSON.parse(readFileSync(resolve(here,'content.json'),'utf8'))
const sourceMap=JSON.parse(readFileSync(resolve(here,'source-map.json'),'utf8'))
const ids=data.problems.map(p=>p.id),paths=sourceMap.map(s=>s.path)
if(ids.length!==7||new Set(ids).size!==7||Object.keys(data.editorials).length!==7||
   paths.length!==7||new Set(paths).size!==7||
   ids.some((id,i)=>!data.editorials[id]||data.editorials[id].module!=='dp'||
        data.editorials[id].sourcePath!==paths[i]||!/^19_DP\/2_DP_2D_3D_Grids\/(?:[7-9]|1[0-3])_/.test(paths[i]))){
 throw Error('Invalid DP Part 2 content or source map; no files changed.')
}
const marker='// DSAverse: DP grids curriculum v1',p='apps/web/src/arena/problems.ts',targets=new Map()
if(read(p).includes(marker)){console.log('DP Part 2 already installed. No files changed.');process.exit(0)}
function change(path,fn){targets.set(path,fn(read(path)))}
function swap(s,a,b){if(!s.includes(a))throw Error('Missing source anchor: '+a+'. Install Milestone 40 first; no files changed.');return s.replace(a,b)}
change(p,s=>{
 if(!s.includes('// DSAverse: DP 1D curriculum v1')||!s.includes('export const editorials: Record<string,Editorial>'))throw Error('Milestone 40 problem schema required; no files changed.')
 if(data.problems.some(p=>s.includes('"'+p.id+'"')||s.includes("'"+p.id+"'")))throw Error('Duplicate DP Part 2 problem ID; no files changed.')
 if(Object.values(data.editorials).some(e=>s.includes('"'+e.sourcePath+'"')||s.includes("'"+e.sourcePath+"'")))throw Error('Duplicate DP Part 2 source mapping; no files changed.')
 return s+'\n'+marker+'\nproblems.push(...'+JSON.stringify(data.problems,null,2)+')\nObject.assign(editorials, '+JSON.stringify(data.editorials,null,2)+')\n'
})
change('scripts/problem-content/content.test.mjs',s=>swap(swap(s,'assert.equal(problems.length,442)','assert.equal(problems.length,449)'),'assert.equal(linked.length,441)','assert.equal(linked.length,448)'))
change('scripts/roadmap/sheet.test.mjs',s=>swap(swap(swap(s,'rows.filter(r=>r.problemId).length,442','rows.filter(r=>r.problemId).length,449'),'rows.filter(r=>r.source&&r.problemId).length,441','rows.filter(r=>r.source&&r.problemId).length,448'),'ready:442,bookmarks:1','ready:449,bookmarks:1'))
const backup=resolve(root,'..',basename(root)+'-dp-grids-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
for(const path of targets.keys()){const dest=resolve(backup,path);mkdirSync(dirname(dest),{recursive:true});copyFileSync(resolve(root,path),dest)}
try{for(const [path,content] of targets)writeFileSync(resolve(root,path),content)}catch(err){for(const path of targets.keys())copyFileSync(resolve(backup,path),resolve(root,path));throw err}
console.log('Installed 7 DP Part 2 lessons (449 total practice problems). Backup: '+backup)
