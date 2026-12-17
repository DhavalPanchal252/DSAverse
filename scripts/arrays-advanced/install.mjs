import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {resolve,dirname,basename} from 'node:path'
import {fileURLToPath} from 'node:url'
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..')
const read=p=>readFileSync(resolve(root,p),'utf8').replace(/\r\n/g,'\n')
const data=JSON.parse(readFileSync(resolve(here,'content.json'),'utf8'))
const marker='// DSAverse: Arrays curriculum part 2 v1',p='apps/web/src/arena/problems.ts',targets=new Map()
if(read(p).includes(marker)){console.log('Arrays Part 2 already installed. No files changed.');process.exit(0)}
function change(path,fn){targets.set(path,fn(read(path)))}
function swap(s,a,b){if(!s.includes(a))throw Error('Missing source anchor: '+a+'. Install Milestone 16 first; no files changed.');return s.replace(a,b)}
change(p,s=>{
 if(!s.includes('// DSAverse: Arrays curriculum part 1 v1')||!s.includes('export const editorials: Record<string,Editorial>'))throw Error('Milestone 16 problem schema required; no files changed.')
 if(data.problems.some(p=>s.includes('"'+p.id+'"')||s.includes("'"+p.id+"'")))throw Error('Duplicate Arrays problem ID; no files changed.')
 if(Object.values(data.editorials).some(e=>s.includes('"'+e.sourcePath+'"')||s.includes("'"+e.sourcePath+"'")))throw Error('Duplicate Arrays source mapping; no files changed.')
 return s+'\n'+marker+'\nproblems.push(...'+JSON.stringify(data.problems,null,2)+')\nObject.assign(editorials, '+JSON.stringify(data.editorials,null,2)+')\n'
})
change('scripts/problem-content/content.test.mjs',s=>swap(swap(s,'assert.equal(problems.length,139)','assert.equal(problems.length,155)'),'assert.equal(linked.length,138)','assert.equal(linked.length,154)'))
change('scripts/roadmap/sheet.test.mjs',s=>swap(swap(swap(swap(s,'rows.filter(r=>r.problemId).length,139','rows.filter(r=>r.problemId).length,155'),'rows.filter(r=>r.source&&r.problemId).length,138','rows.filter(r=>r.source&&r.problemId).length,154'),'ready:139,bookmarks:1','ready:155,bookmarks:1'),'raw=m.rows.find(r=>!r.problemId)','raw=buildSheet([source(\'arrays\',\'07_Arrays/fixture_pending.cpp\',1)]).find(m=>m.module.slug===\'arrays\').rows.find(r=>!r.problemId)'))
change('scripts/arrays/arrays.test.mjs',s=>swap(s,"const es=Object.values(editorials).filter(e=>e.module==='arrays');assert.equal(es.length,26)","const previousPaths=new Set([...oldPaths,...newPaths].map(p=>'07_Arrays/'+p));const es=Object.values(editorials).filter(e=>e.module==='arrays'&&(!e.sourcePath||previousPaths.has(e.sourcePath)));assert.equal(es.length,26)"))
const backup=resolve(root,'..',basename(root)+'-arrays-advanced-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
for(const path of targets.keys()){const dest=resolve(backup,path);mkdirSync(dirname(dest),{recursive:true});copyFileSync(resolve(root,path),dest)}
try{for(const [path,content] of targets)writeFileSync(resolve(root,path),content)}catch(err){for(const path of targets.keys())copyFileSync(resolve(backup,path),resolve(root,path));throw err}
console.log('Installed 16 Arrays Part 2 lessons (155 total practice problems). Backup: '+backup)
