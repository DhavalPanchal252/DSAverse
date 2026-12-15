import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, writeFileSync, renameSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const repo = 'https://github.com/DhavalPanchal252/DSA-CPP';
export const folders = ['01_BASICS','02_STL','03_MATHS','04_Recursion','05_Hashing','06_Sorting','07_Arrays','08_Binary_Search','09_Strings','10_Linked_List','11_Stack_Queue','12_bit_Manipulation','13_Sliding_Window','14_heaps','15_Greedy','16_Binary_Trees','17_Binary_Search_Trees','18_Graphs','19_DP','20_Strings_Hard'];
const slugs = ['basics','stl','maths','recursion','hashing','sorting','arrays','binary-search','strings','linked-lists','stack-queue','bit-manipulation','sliding-window','heaps','greedy','binary-trees','bst','graphs','dp','advanced-strings'];
const allow = new Map(folders.map((f,i)=>[f,slugs[i]]));
const decoder = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
const collator = new Intl.Collator('en',{numeric:true,sensitivity:'base'});
const maxBlob=1024*1024, maxTotal=32*1024*1024;
function git(cwd,args,input){
 const r=spawnSync('git',args,{cwd,input,maxBuffer:64*1024*1024,windowsHide:true,env:{...process.env,GIT_TERMINAL_PROMPT:'0'}});
 if(r.error)throw r.error;
 if(r.status!==0)throw Error(`git ${args[0]} failed: ${r.stderr.toString().trim()}`);
 return r.stdout;
}
export function titleFor(path){
 const name=path.split('/').at(-1).replace(/\.cpp$/i,'').replace(/^\d+[ _.-]*/,'').trim();
 return (name.replace(/([A-Z]+)([A-Z][a-z])/g,'$1 $2').replace(/([a-z0-9])([A-Z])/g,'$1 $2').replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim()||'Untitled program').replace(/^./,c=>c.toUpperCase());
}
export function buildCatalog(checkout,destination){
 const commit=git(checkout,['rev-parse','HEAD']).toString().trim();
 if(!/^[a-f0-9]{40,64}$/.test(commit))throw Error('Unexpected commit identifier');
 const entries=decoder.decode(git(checkout,['ls-tree','-r','-z','HEAD'])).split('\0').filter(Boolean).flatMap(line=>{
  const sep=line.indexOf('\t');const [mode,type,hash]=line.slice(0,sep).split(' ');const path=line.slice(sep+1);const module=allow.get(path.split('/')[0]);
  return module&&type==='blob'&&['100644','100755'].includes(mode)&&path.endsWith('.cpp')?[{path,hash,module}]:[];
 }).sort((a,b)=>collator.compare(a.path,b.path)||a.path.localeCompare(b.path,'en'));
 if(!entries.length)throw Error('No matching C++ sources in committed HEAD');
 const counts=Object.fromEntries(slugs.map(s=>[s,0]));const ids=new Set();let total=0;
 const blobs=git(checkout,['cat-file','--batch'],Buffer.from(entries.map(e=>e.hash).join('\n')+'\n'));
 const parent=dirname(destination);mkdirSync(parent,{recursive:true});const staging=mkdtempSync(join(parent,'.catalog-stage-'));const backup=staging+'-previous';
 try{
  mkdirSync(join(staging,'sources'));let cursor=0;const items=[];
  for(const e of entries){
   const end=blobs.indexOf(10,cursor);if(end<0)throw Error('Truncated git batch response');
   const [hash,type,sizeText]=blobs.subarray(cursor,end).toString('ascii').split(' ');const size=Number(sizeText);cursor=end+1;
   if(hash!==e.hash||type!=='blob'||!Number.isSafeInteger(size)||size<0||size>maxBlob||cursor+size>=blobs.length||blobs[cursor+size]!==10)throw Error(`Invalid or oversized source: ${e.path}`);
   total+=size;if(total>maxTotal)throw Error('Catalog exceeds 32 MiB source budget');
   const code=decoder.decode(blobs.subarray(cursor,cursor+size));cursor+=size+1;
   if(code.includes('\0'))throw Error(`Non-text file: ${e.path}`);
   const id=createHash('sha256').update(e.path).digest('hex').slice(0,24);if(ids.has(id))throw Error('Source ID collision');ids.add(id);
   writeFileSync(join(staging,'sources',id+'.txt'),code,'utf8');counts[e.module]++;
   items.push({id,module:e.module,path:e.path,title:titleFor(e.path),bytes:size,lines:code.length?code.split(/\r\n|\n|\r/).length-( /[\r\n]$/.test(code)?1:0):0});
  }
  if(cursor!==blobs.length)throw Error('Unexpected trailing git batch data');
  writeFileSync(join(staging,'index.json'),JSON.stringify({version:1,repository:repo,commit,counts,items},null,2)+'\n','utf8');
  if(existsSync(destination))renameSync(destination,backup);
  try{renameSync(staging,destination)}catch(error){if(existsSync(backup))renameSync(backup,destination);throw error;}
  rmSync(backup,{recursive:true,force:true});
  return {commit,counts,total:items.length};
 }finally{rmSync(staging,{recursive:true,force:true});}
}
function main(){
 const args=process.argv.slice(2);if(args.length&&!(args.length===2&&args[0]==='--source'))throw Error('Usage: node scripts/ingest-dsa/ingest.mjs [--source path-to-local-git-repository]');
 const temp=args.length?null:mkdtempSync(join(tmpdir(),'dsaverse-ingest-'));
 try{const checkout=args.length?resolve(args[1]):join(temp,'repo');if(temp){console.log('Fetching public DSA repository (no checkout, no source execution)...');git(temp,['clone','--depth','1','--no-checkout','--branch','main',repo+'.git',checkout]);}
 const result=buildCatalog(checkout,join(root,'apps/web/public/catalog'));console.table(result.counts);console.log(`Imported ${result.total} C++ source files at ${result.commit}.`);console.log('Original source references only; no compilation or solution validation performed.');
 }finally{if(temp)rmSync(temp,{recursive:true,force:true});}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){try{main()}catch(e){console.error(e.message);process.exitCode=1;}}
