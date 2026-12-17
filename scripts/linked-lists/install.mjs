import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {resolve,dirname,basename} from 'node:path'
import {fileURLToPath} from 'node:url'
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..')
const read=p=>readFileSync(resolve(root,p),'utf8').replace(/\r\n/g,'\n')
const data=JSON.parse(readFileSync(resolve(here,'content.json'),'utf8'))
const marker='// DSAverse: Linked Lists curriculum part 1 v1',p='apps/web/src/arena/problems.ts',targets=new Map()
if(read(p).includes(marker)){console.log('Linked Lists Part 1 already installed. No files changed.');process.exit(0)}
function change(path,fn){targets.set(path,fn(read(path)))}
function swap(s,a,b){if(!s.includes(a))throw Error('Missing source anchor: '+a+'. Install Milestone 20 first; no files changed.');return s.replace(a,b)}
change(p,s=>{
 if(!s.includes('// DSAverse: Strings curriculum v1')||!s.includes('export const editorials: Record<string,Editorial>'))throw Error('Milestone 20 problem schema required; no files changed.')
 if(data.problems.some(p=>s.includes('"'+p.id+'"')||s.includes("'"+p.id+"'")))throw Error('Duplicate Linked Lists problem ID; no files changed.')
 if(Object.values(data.editorials).some(e=>s.includes('"'+e.sourcePath+'"')||s.includes("'"+e.sourcePath+"'")))throw Error('Duplicate Linked Lists source mapping; no files changed.')
 return s+'\n'+marker+'\nproblems.push(...'+JSON.stringify(data.problems,null,2)+')\nObject.assign(editorials, '+JSON.stringify(data.editorials,null,2)+')\n'
})
change('scripts/problem-content/content.test.mjs',s=>swap(swap(s,'assert.equal(problems.length,200)','assert.equal(problems.length,216)'),'assert.equal(linked.length,199)','assert.equal(linked.length,215)'))
change('scripts/roadmap/sheet.test.mjs',s=>swap(swap(swap(swap(s,'rows.filter(r=>r.problemId).length,200','rows.filter(r=>r.problemId).length,216'),'rows.filter(r=>r.source&&r.problemId).length,199','rows.filter(r=>r.source&&r.problemId).length,215'),'ready:200,bookmarks:1','ready:216,bookmarks:1'),'.groups.map(g=>g.name)','.groups.filter(g=>g.rows.some(r=>r.source)).map(g=>g.name)'))
const backup=resolve(root,'..',basename(root)+'-linked-lists-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
for(const path of targets.keys()){const dest=resolve(backup,path);mkdirSync(dirname(dest),{recursive:true});copyFileSync(resolve(root,path),dest)}
try{for(const [path,content] of targets)writeFileSync(resolve(root,path),content)}catch(err){for(const path of targets.keys())copyFileSync(resolve(backup,path),resolve(root,path));throw err}
console.log('Installed 16 Linked Lists Part 1 lessons (216 total practice problems). Backup: '+backup)
