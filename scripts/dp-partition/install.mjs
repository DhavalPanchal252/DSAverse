import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {resolve,dirname,basename} from 'node:path'
import {fileURLToPath} from 'node:url'
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..')
const read=p=>readFileSync(resolve(root,p),'utf8').replace(/\r\n/g,'\n')
const data=JSON.parse(readFileSync(resolve(here,'content.json'),'utf8'))
const sourceMap=JSON.parse(readFileSync(resolve(here,'source-map.json'),'utf8'))
const ids=data.problems.map(p=>p.id),paths=sourceMap.map(s=>s.path)
if(ids.length!==6||new Set(ids).size!==6||Object.keys(data.editorials).length!==6||
   paths.length!==6||new Set(paths).size!==6||
   ids.some((id,i)=>!data.editorials[id]||data.editorials[id].module!=='dp'||
        data.editorials[id].sourcePath!==paths[i]||!/^19_DP\/7_DP_MCM_Partition\/5[1-6]_/.test(paths[i]))){
 throw Error('Invalid DP Part 7 content or source map; no files changed.')
}
const marker='// DSAverse: DP partition curriculum v1',p='apps/web/src/arena/problems.ts',targets=new Map()
if(read(p).includes(marker)){console.log('DP Part 7 already installed. No files changed.');process.exit(0)}
function change(path,fn){targets.set(path,fn(read(path)))}
function swap(s,a,b){if(!s.includes(a))throw Error('Missing source anchor: '+a+'. Install Milestone 45 first; no files changed.');return s.replace(a,b)}
change(p,s=>{
 if(!s.includes('// DSAverse: DP LIS curriculum v1')||!s.includes('export const editorials: Record<string,Editorial>'))throw Error('Milestone 45 problem schema required; no files changed.')
 if(data.problems.some(p=>s.includes('"'+p.id+'"')||s.includes("'"+p.id+"'")))throw Error('Duplicate DP Part 7 problem ID; no files changed.')
 if(Object.values(data.editorials).some(e=>s.includes('"'+e.sourcePath+'"')||s.includes("'"+e.sourcePath+"'")))throw Error('Duplicate DP Part 7 source mapping; no files changed.')
 return s+'\n'+marker+'\nproblems.push(...'+JSON.stringify(data.problems,null,2)+')\nObject.assign(editorials, '+JSON.stringify(data.editorials,null,2)+')\n'
})
change('scripts/problem-content/content.test.mjs',s=>swap(swap(s,'assert.equal(problems.length,486)','assert.equal(problems.length,492)'),'assert.equal(linked.length,485)','assert.equal(linked.length,491)'))
change('scripts/roadmap/sheet.test.mjs',s=>swap(swap(swap(s,'rows.filter(r=>r.problemId).length,486','rows.filter(r=>r.problemId).length,492'),'rows.filter(r=>r.source&&r.problemId).length,485','rows.filter(r=>r.source&&r.problemId).length,491'),'ready:486,bookmarks:1','ready:492,bookmarks:1'))
const backup=resolve(root,'..',basename(root)+'-dp-partition-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
for(const path of targets.keys()){const dest=resolve(backup,path);mkdirSync(dirname(dest),{recursive:true});copyFileSync(resolve(root,path),dest)}
try{for(const [path,content] of targets)writeFileSync(resolve(root,path),content)}catch(err){for(const path of targets.keys())copyFileSync(resolve(backup,path),resolve(root,path));throw err}
console.log('Installed 6 DP Part 7 lessons (492 total practice problems). Backup: '+backup)
