import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {resolve,dirname,basename} from 'node:path'
import {fileURLToPath} from 'node:url'
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..')
const read=p=>readFileSync(resolve(root,p),'utf8').replace(/\r\n/g,'\n')
const data=JSON.parse(readFileSync(resolve(here,'content.json'),'utf8'))
const sourceMap=JSON.parse(readFileSync(resolve(here,'source-map.json'),'utf8'))
const ids=data.problems.map(p=>p.id),paths=sourceMap.map(s=>s.path)
if(ids.length!==15||new Set(ids).size!==15||Object.keys(data.editorials).length!==15||
   paths.length!==15||new Set(paths).size!==15||
   ids.some((id,i)=>!data.editorials[id]||data.editorials[id].module!=='advanced-strings'||
        data.editorials[id].sourcePath!==paths[i]||!/^20_Strings_Hard\/(?:0[1-9]|1[0-5])_/.test(paths[i]))){
 throw Error('Invalid Advanced Strings content or source map; no files changed.')
}
const marker='// DSAverse: Advanced Strings curriculum v1',p='apps/web/src/arena/problems.ts',targets=new Map()
const current=read(p)
const installed=current.includes(marker)
function change(path,fn){const before=read(path),after=fn(before);if(after!==before)targets.set(path,after)}
function swap(s,a,b){
 if(s.includes(b)&&!s.includes(a))return s
 if(!s.includes(a))throw Error('Missing source anchor: '+a+'. Install the completed DP squares curriculum first; no files changed.')
 return s.replace(a,b)
}
if(!current.includes('// DSAverse: DP squares curriculum v1')||!current.includes('export const editorials: Record<string,Editorial>'))throw Error('Completed DP squares curriculum required; no files changed.')
if(!installed){
 change(p,s=>{
  if(data.problems.some(p=>s.includes('"'+p.id+'"')||s.includes("'"+p.id+"'")))throw Error('Duplicate Advanced Strings problem ID; no files changed.')
  if(Object.values(data.editorials).some(e=>s.includes('"'+e.sourcePath+'"')||s.includes("'"+e.sourcePath+"'")))throw Error('Duplicate Advanced Strings source mapping; no files changed.')
  return s+'\n'+marker+'\nproblems.push(...'+JSON.stringify(data.problems,null,2)+')\nObject.assign(editorials, '+JSON.stringify(data.editorials,null,2)+')\n'
 })
}else if(ids.some(id=>!current.includes('"'+id+'"'))||paths.some(path=>!current.includes('"'+path+'"'))){
 throw Error('Advanced Strings marker exists but content is incomplete. Restore the registry or merge the package manually; no files changed.')
}
change('scripts/problem-content/content.test.mjs',s=>swap(swap(s,'assert.equal(problems.length,494)','assert.equal(problems.length,509)'),'assert.equal(linked.length,493)','assert.equal(linked.length,508)'))
change('scripts/roadmap/sheet.test.mjs',s=>swap(swap(swap(s,'rows.filter(r=>r.problemId).length,494','rows.filter(r=>r.problemId).length,509'),'rows.filter(r=>r.source&&r.problemId).length,493','rows.filter(r=>r.source&&r.problemId).length,508'),'ready:494,bookmarks:1','ready:509,bookmarks:1'))

// A stale comparator in the delivered pre-Advanced-Strings Arena prevents sample counts
// from rendering (and fails type checking). Apply only the exact known one-line repair.
// If the full audit or a local fix has already repaired it, leave the Arena unchanged.
const arena='apps/web/src/arena/CodingArena.tsx'
const old='matchesOutput(r.stdout,problem.samples[i].expected)'
const fixed='matchesProblemOutput(r.stdout,problem.samples[i].expected,problem.id)'
change(arena,s=>{
 if(!s.includes(old))return s
 if(!s.includes("import { playground, problems, matchesProblemOutput } from './problems'"))throw Error('Unexpected Coding Arena comparator; preserve local changes and inspect the code before installing.')
 if(s.split(old).length!==2)throw Error('Unexpected duplicate sample comparator; no files changed.')
 return s.replace(old,fixed)
})
if(!targets.size){console.log('Advanced Strings already installed and ready. No files changed.');process.exit(0)}
const backup=resolve(root,'..',basename(root)+'-advanced-strings-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
mkdirSync(backup)
for(const path of targets.keys()){const dest=resolve(backup,path);mkdirSync(dirname(dest),{recursive:true});copyFileSync(resolve(root,path),dest)}
try{for(const [path,content] of targets)writeFileSync(resolve(root,path),content)}catch(err){for(const path of targets.keys())copyFileSync(resolve(backup,path),resolve(root,path));throw err}
console.log('Milestone 50: 15 Advanced Strings lessons ready (509 total practice problems). Backup: '+backup)
if(targets.has(arena))console.log('Repaired the obsolete Coding Arena sample-count comparator.')
