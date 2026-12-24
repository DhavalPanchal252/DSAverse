// Single dedicated maintenance host. A crash leaves a durable hold and lock; no silent retries.
import {mkdirSync,lstatSync,existsSync,readFileSync,writeFileSync,openSync,closeSync,fsyncSync,renameSync,rmdirSync,unlinkSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {randomUUID} from 'node:crypto'
import {integer,exact,hex,sha,DAY} from './backup.mjs'

export function privateDir(path){
 const dir=resolve(path),st=lstatSync(dir)
 if(!st.isDirectory()||process.platform!=='win32'&&((st.mode&0o077)!==0||typeof process.getuid==='function'&&st.uid!==process.getuid()))throw Error('state directory must be operator-owned and private')
 return dir
}
export function readJson(path){
 const st=lstatSync(path)
 if(!st.isFile()||st.size>16384||process.platform!=='win32'&&(st.mode&0o077)!==0)throw Error('invalid state file')
 return JSON.parse(readFileSync(path,'utf8'))
}
function syncDirectory(dir){
 if(process.platform==='win32')return
 const fd=openSync(dir,'r')
 try{fsyncSync(fd)}finally{closeSync(fd)}
}
export function atomicJson(dir,name,value){
 const dest=join(dir,name),tmp=join(dir,'.tmp-'+randomUUID())
 if(existsSync(dest)&&!lstatSync(dest).isFile())throw Error('unsafe state path')
 const fd=openSync(tmp,'wx',0o600)
 try{try{writeFileSync(fd,JSON.stringify(value)+'\n');fsyncSync(fd)}finally{closeSync(fd)};renameSync(tmp,dest);syncDirectory(dir)}
 finally{if(existsSync(tmp))unlinkSync(tmp)}
}
export async function locked(dir,fn){
 const lock=join(dir,'maintenance.lock')
 mkdirSync(lock,{mode:0o700});syncDirectory(dir)
 try{return await fn()}finally{rmdirSync(lock);syncDirectory(dir)}
}
export function validState(s,origin){
 if(!exact(s,['version','originHash','day','lastAt','archiveReserved','repairReserved','pending','hold'])||s.version!==1||s.originHash!==sha(origin)||!integer(s.day)||!integer(s.lastAt)||s.day!==Math.floor(s.lastAt/DAY)||!integer(s.archiveReserved,0,6000)||!integer(s.repairReserved,0,300)||!(s.pending===null||exact(s.pending,['action','amount'])&&['archive','repair'].includes(s.pending.action)&&integer(s.pending.amount,1,s.pending.action==='archive'?5:100))||!(s.hold===null||['uncertain-mutation','verification-failed','backup-mismatch','protocol-mismatch'].includes(s.hold)))throw Error('invalid maintenance state')
 return s
}
export function initialize(dir,origin,now=Date.now()){
 if(existsSync(join(dir,'state.json')))throw Error('state already initialized')
 const s={version:1,originHash:sha(origin),day:Math.floor(now/DAY),lastAt:now,archiveReserved:0,repairReserved:0,pending:null,hold:null}
 atomicJson(dir,'state.json',s);return s
}
export function loadState(dir,origin,now){
 const s=validState(readJson(join(dir,'state.json')),origin)
 if(now<s.lastAt)throw Error('clock moved backwards')
 if(Math.floor(now/DAY)>s.day){
  // Preserve unresolved reservations/holds across midnight; budget resets only on clean state.
  if(s.pending||s.hold)return s
  s.day=Math.floor(now/DAY);s.archiveReserved=0;s.repairReserved=0
 }
 s.lastAt=now;return s
}
