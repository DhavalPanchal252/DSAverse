import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {resolve,dirname,basename} from 'node:path'
import {fileURLToPath} from 'node:url'
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..')
const read=p=>readFileSync(resolve(root,p),'utf8').replace(/\r\n/g,'\n')
const data=JSON.parse(readFileSync(resolve(here,'content.json'),'utf8'))
const sourceMap=JSON.parse(readFileSync(resolve(here,'source-map.json'),'utf8'))
const ids=data.problems.map(p=>p.id),paths=sourceMap.map(s=>s.path)
if(ids.length!==11||new Set(ids).size!==11||Object.keys(data.editorials).length!==11||
   paths.length!==11||new Set(paths).size!==11||
   ids.some((id,i)=>!data.editorials[id]||data.editorials[id].module!=='graphs'||
        data.editorials[id].sourcePath!==paths[i]||!/^18_Graphs\/4_MST_DSU\/(?:4[2-9]|5[0-2])_/.test(paths[i]))){
 throw Error('Invalid Graphs Part 5 content or source map; no files changed.')
}
const marker='// DSAverse: Graphs MST DSU curriculum v1',p='apps/web/src/arena/problems.ts',targets=new Map()
if(read(p).includes(marker)){console.log('Graphs Part 5 already installed. No files changed.');process.exit(0)}
function change(path,fn){targets.set(path,fn(read(path)))}
function swap(s,a,b){if(!s.includes(a))throw Error('Missing source anchor: '+a+'. Install Milestone 37 first; no files changed.');return s.replace(a,b)}
change(p,s=>{
 if(!s.includes('// DSAverse: Graphs shortest path curriculum v1')||!s.includes('export const editorials: Record<string,Editorial>'))throw Error('Milestone 37 problem schema required; no files changed.')
 if(data.problems.some(p=>s.includes('"'+p.id+'"')||s.includes("'"+p.id+"'")))throw Error('Duplicate Graphs Part 5 problem ID; no files changed.')
 if(Object.values(data.editorials).some(e=>s.includes('"'+e.sourcePath+'"')||s.includes("'"+e.sourcePath+"'")))throw Error('Duplicate Graphs Part 5 source mapping; no files changed.')
 return s+'\n'+marker+'\nproblems.push(...'+JSON.stringify(data.problems,null,2)+')\nObject.assign(editorials, '+JSON.stringify(data.editorials,null,2)+')\n'
})
change('scripts/problem-content/content.test.mjs',s=>swap(swap(s,'assert.equal(problems.length,422)','assert.equal(problems.length,433)'),'assert.equal(linked.length,421)','assert.equal(linked.length,432)'))
change('scripts/roadmap/sheet.test.mjs',s=>swap(swap(swap(s,'rows.filter(r=>r.problemId).length,422','rows.filter(r=>r.problemId).length,433'),'rows.filter(r=>r.source&&r.problemId).length,421','rows.filter(r=>r.source&&r.problemId).length,432'),'ready:422,bookmarks:1','ready:433,bookmarks:1'))
const backup=resolve(root,'..',basename(root)+'-graphs-mst-dsu-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
for(const path of targets.keys()){const dest=resolve(backup,path);mkdirSync(dirname(dest),{recursive:true});copyFileSync(resolve(root,path),dest)}
try{for(const [path,content] of targets)writeFileSync(resolve(root,path),content)}catch(err){for(const path of targets.keys())copyFileSync(resolve(backup,path),resolve(root,path));throw err}
console.log('Installed 11 Graphs Part 5 lessons (433 total practice problems). Backup: '+backup)
