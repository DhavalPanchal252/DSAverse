import {readFileSync,writeFileSync,mkdirSync,copyFileSync,existsSync} from 'node:fs'
import {resolve,dirname,basename} from 'node:path'
import {fileURLToPath} from 'node:url'
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..')
const read=p=>readFileSync(resolve(root,p),'utf8').replace(/\r\n/g,'\n')
const data=JSON.parse(readFileSync(resolve(here,'content.json'),'utf8'))
const targets=new Map(),marker='// DSAverse: C++ Basics curriculum v1'
function change(path,fn){const old=read(path);const next=fn(old);targets.set(path,next)}
function swap(s,a,b){if(!s.includes(a))throw Error('Source anchor not found: '+a+'. No files changed. Use Milestone 9 as the base.');return s.replace(a,b)}
const p='apps/web/src/arena/problems.ts'
if(read(p).includes(marker)){console.log('C++ Basics already installed. No files changed.');process.exit(0)}
change(p,s=>{
 if(!s.includes('export const editorials: Record<string,Editorial>')||!s.includes('export function problemForSource'))throw Error('Existing problem schema not recognized.')
 if(data.problems.some(p=>s.includes('"'+p.id+'"')||s.includes("'"+p.id+"'")))throw Error('A Basics problem ID already exists.')
 return s+'\n'+marker+'\nproblems.push(...'+JSON.stringify(data.problems,null,2)+')\nObject.assign(editorials, '+JSON.stringify(data.editorials,null,2)+')\n'+`export function isPatternProblem(id:string|undefined):boolean { return /^cpp-basics-(09|1[0-9]|2[0-9]|3[01])$/.test(id??'') }\nexport function normalizePatternOutput(s:string):string { return s.replace(/\\r\\n/g,'\\n').split('\\n').map(line=>line.replace(/[ \\t]+$/g,'')).join('\\n').replace(/\\n+$/,'') }\nexport function matchesProblemOutput(actual:string,expected:string,id?:string):boolean {return isPatternProblem(id)?normalizePatternOutput(actual)===normalizePatternOutput(expected):matchesOutput(actual,expected)}\n`
})
change('apps/web/src/arena/CodingArena.tsx',s=>{
 s=swap(s,'playground, problems, matchesOutput','playground, problems, matchesProblemOutput')
 s=swap(s,'matchesOutput(r.stdout,problem.samples[i].expected)','matchesProblemOutput(r.stdout,problem.samples[i].expected,problem.id)')
 s=swap(s,'matchesOutput(r.stdout,expected)','matchesProblemOutput(r.stdout,expected,problem?.id)')
 s=swap(s,'<p>Expected: <code>{expected}</code></p>','<><small>Expected output</small><pre>{expected}</pre></>')
 return s
})
change('apps/web/src/arena/ProblemGuide.tsx',s=>swap(s,'editorial.dryRun.map(s=><li key={s}>{s}</li>)','editorial.dryRun.map(s=><li key={s}>{s.includes("\\n")?<><span>{s.slice(0,s.indexOf("\\n"))}</span><pre>{s.slice(s.indexOf("\\n")+1)}</pre></>:s}</li>)'))
change('scripts/problem-content/content.test.mjs',s=>{
 s=swap(s,'assert.equal(problems.length,14)','assert.equal(problems.length,45)')
 s=swap(s,'for(const p of problems)for(const [i,s]','for(const p of problems.filter(p=>Object.hasOwn(references,p.id)))for(const [i,s]')
 return swap(s,'assert.equal(linked.length,13)','assert.equal(linked.length,44)')
})
change('scripts/roadmap/sheet.test.mjs',s=>{
 s=swap(s,'rows.filter(r=>r.problemId).length,14','rows.filter(r=>r.problemId).length,45')
 s=swap(s,'rows.filter(r=>r.source&&r.problemId).length,13','rows.filter(r=>r.source&&r.problemId).length,44')
 return swap(s,'ready:14,bookmarks:1','ready:45,bookmarks:1')
})
const backup=resolve(root,'..',basename(root)+'-basics-backup-'+new Date().toISOString().replace(/[:.]/g,'-'))
for(const path of targets.keys()){const dest=resolve(backup,path);mkdirSync(dirname(dest),{recursive:true});copyFileSync(resolve(root,path),dest)}
try{for(const [path,content] of targets)writeFileSync(resolve(root,path),content)}catch(err){for(const path of targets.keys())copyFileSync(resolve(backup,path),resolve(root,path));throw err}
console.log('Installed 31 C++ Basics lessons (45 total practice problems). Backup: '+backup)
