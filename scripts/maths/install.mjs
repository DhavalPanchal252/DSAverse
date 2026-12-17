import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {resolve,dirname,basename} from 'node:path'
import {fileURLToPath} from 'node:url'
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..')
const read=p=>readFileSync(resolve(root,p),'utf8').replace(/\r\n/g,'\n')
const data=JSON.parse(readFileSync(resolve(here,'content.json'),'utf8'))
const marker='// DSAverse: Mathematics curriculum v1',p='apps/web/src/arena/problems.ts',targets=new Map()
if(read(p).includes(marker)){console.log('Mathematics already installed. No files changed.');process.exit(0)}
function change(path,fn){targets.set(path,fn(read(path)))}
function swap(s,a,b){if(!s.includes(a))throw Error('Missing source anchor: '+a+'. Install Milestone 11 first; no files changed.');return s.replace(a,b)}
change(p,s=>{
 if(!s.includes('// DSAverse: STL curriculum v1')||!s.includes('export const editorials: Record<string,Editorial>'))throw Error('Milestone 11 problem schema required; no files changed.')
 if(data.problems.some(p=>s.includes('"'+p.id+'"')||s.includes("'"+p.id+"'")))throw Error('Duplicate Mathematics problem ID; no files changed.')
 return s+'\n'+marker+'\nproblems.push(...'+JSON.stringify(data.problems,null,2)+')\nObject.assign(editorials, '+JSON.stringify(data.editorials,null,2)+')\n'
})
change('scripts/problem-content/content.test.mjs',s=>swap(swap(s,'assert.equal(problems.length,67)','assert.equal(problems.length,76)'),'assert.equal(linked.length,66)','assert.equal(linked.length,75)'))
change('scripts/roadmap/sheet.test.mjs',s=>swap(swap(swap(s,'rows.filter(r=>r.problemId).length,67','rows.filter(r=>r.problemId).length,76'),'rows.filter(r=>r.source&&r.problemId).length,66','rows.filter(r=>r.source&&r.problemId).length,75'),'ready:67,bookmarks:1','ready:76,bookmarks:1'))
const backup=resolve(root,'..',basename(root)+'-maths-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
for(const path of targets.keys()){const dest=resolve(backup,path);mkdirSync(dirname(dest),{recursive:true});copyFileSync(resolve(root,path),dest)}
try{for(const [path,content] of targets)writeFileSync(resolve(root,path),content)}catch(err){for(const path of targets.keys())copyFileSync(resolve(backup,path),resolve(root,path));throw err}
console.log('Installed 9 Mathematics lessons (76 total practice problems). Backup: '+backup)
