import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const data=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'))
const patterns=JSON.parse(readFileSync(new URL('./pattern-cases.json',import.meta.url),'utf8'))
const root=mkdtempSync(join(tmpdir(),'dsaverse-basics-'))
const compiler=process.env.CXX||'g++'
let count=0
const norm=s=>s.replace(/\r\n/g,'\n').split('\n').map(line=>line.replace(/[ \t]+$/g,'')).join('\n').replace(/\n+$/,'')
try{for(const p of data.problems){const src=join(root,p.id+'.cpp'),exe=join(root,p.id+(process.platform==='win32'?'.exe':''));writeFileSync(src,data.editorials[p.id].solution);const r=spawnSync(compiler,['-std=c++20','-Wall','-Wextra','-Werror','-pedantic-errors',src,'-o',exe],{encoding:'utf8',timeout:30000});assert.equal(r.status,0,`${p.id}: ${r.error??r.stderr}`);for(const s of patterns[p.id]??p.samples){const x=spawnSync(exe,[],{input:s.input,encoding:'utf8',timeout:3000});assert.equal(x.status,0,p.id);assert.equal(norm(x.stdout),norm(s.expected),`${p.id} input ${s.input}`);count++}}console.log(`Compiled ${data.problems.length} C++20 reference solutions; ${count} executions passed.`)}finally{rmSync(root,{recursive:true,force:true})}
