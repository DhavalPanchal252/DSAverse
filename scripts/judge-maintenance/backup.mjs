// Offline recovery rehearsal. Reads operator-supplied, closed SQLite backup and private R2 object copies.
// Never imports SQL, writes to a database, accesses Cloudflare, or prints learner data.
import {DatabaseSync} from 'node:sqlite'
import {createHash,createHmac,timingSafeEqual} from 'node:crypto'
import {createReadStream,existsSync,lstatSync,readFileSync,openSync,closeSync,constants,readdirSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import {receiptSource} from '../../apps/api/src/judge/archive.ts'
import {limits} from '../../apps/api/src/judge/releases.ts'

export const DAY=86400000
export const sha=s=>createHash('sha256').update(s).digest('hex')
export const hex=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s)
export const uuid=s=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(s)
export const integer=(n,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max
export const exact=(x,keys)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))
export function fileInfo(path,max=Number.MAX_SAFE_INTEGER){
 const f=lstatSync(path)
 if(!f.isFile()||!integer(f.size,1,max))throw Error('invalid backup file')
 return f
}
export function directory(path){if(!lstatSync(path).isDirectory())throw Error('invalid directory');return path}
export function backupPaths(path){
 const root=directory(resolve(path)),snapshot=join(root,'database.sqlite'),objects=directory(join(root,'objects'))
 const safe=()=>{fileInfo(snapshot);for(const s of ['-wal','-shm','-journal'])if(existsSync(snapshot+s))throw Error('snapshot has SQLite sidecars')}
 safe()
 return {root,snapshot,objects,safe}
}
export async function fileDigest(path){
 const stat=fileInfo(path),hash=createHash('sha256')
 const fd=openSync(path,constants.O_RDONLY|(constants.O_NOFOLLOW??0))
 try{for await(const chunk of createReadStream(path,{fd,autoClose:false}))hash.update(chunk)}
 finally{closeSync(fd)}
 const after=fileInfo(path)
 if(stat.size!==after.size||stat.mtimeMs!==after.mtimeMs||stat.ino!==after.ino||stat.dev!==after.dev)throw Error('file changed during verification')
 return {sha256:hash.digest('hex'),bytes:stat.size}
}
export function openSnapshot(paths){
 paths.safe()
 const db=new DatabaseSync(paths.snapshot,{readOnly:true,allowExtension:false})
 try{db.exec('PRAGMA query_only=ON; PRAGMA trusted_schema=OFF;');return db}catch(e){db.close();throw e}
}
function requiredSchema(db){
 // Compare required migration objects and columns with the installed migration schema, not with untrusted SQL.
 const expected=new DatabaseSync(':memory:')
 try{
  const dir=new URL('../../apps/api/migrations/',import.meta.url)
  for(const n of readdirSync(dir).filter(n=>/^000[1-7]_.+\.sql$/.test(n)).sort())expected.exec(readFileSync(new URL(n,dir),'utf8'))
  const objects=expected.prepare("SELECT type,name FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' AND type IN ('table','index','trigger') ORDER BY name").all()
  const exists=db.prepare('SELECT 1 AS ok FROM sqlite_schema WHERE type=? AND name=?')
  for(const {name,type} of objects){
   if(!exists.get(type,name))throw Error('missing migration object')
   if(type==='table'){
    const fields=x=>x.prepare('SELECT name,type,"notnull",pk FROM pragma_table_info(?) ORDER BY cid').all(name)
    if(JSON.stringify(fields(db))!==JSON.stringify(fields(expected)))throw Error('unexpected table schema')
   }
  }
  return objects.filter(o=>o.type==='table').map(o=>o.name)
 }finally{expected.close()}
}
export const candidateProof=row=>sha(JSON.stringify(['dsaverse-backup-candidate-v1',row.id,row.user_id,row.request_id,row.source_hash,row.created_at]))
function validSource(row){
 if(!uuid(row.id)||!hex(row.source_hash)||typeof row.source!=='string'||!row.source.trim()||row.source.includes('\0')||Buffer.byteLength(row.source)>limits.sourceBytes||sha(row.source)!==row.source_hash)throw Error('hot source integrity')
}
function readObject(paths,key){
 if(!/^judge-source-v1\/[0-9a-f-]{36}$/.test(key)||!uuid(key.slice('judge-source-v1/'.length)))throw Error('invalid archive object')
 const prefix=directory(join(paths.objects,'judge-source-v1')),p=join(prefix,key.slice('judge-source-v1/'.length))
 const stat=fileInfo(p,limits.sourceBytes+29),data=readFileSync(p)
 if(data.length!==stat.size||data.length<30)throw Error('invalid archive object')
 return data
}
export function sealKey(env){
 const secret=env.JUDGE_MAINTENANCE_SEAL_KEY
 if(!hex(secret)||[env.JUDGE_ARCHIVE_KEY,env.JUDGE_ARCHIVE_TOKEN,env.JUDGE_OPERATIONS_TOKEN,env.JUDGE_RUNNER_TOKEN].includes(secret))throw Error('distinct backup seal secret required')
 return secret
}
const fields=['version','origin','backupAt','verifiedAt','snapshotSha','snapshotBytes','archiveDigest','archiveBytes','receipts','archived','hot','tableCount']
function signature(value,key){return createHmac('sha256',Buffer.from(key,'hex')).update(JSON.stringify(fields.map(k=>value[k]))).digest('hex')}
export function checkSeal(seal,{origin,key,now=Date.now()}){
 if(!exact(seal,[...fields,'signature'])||seal.version!==1||seal.origin!==origin||!hex(seal.signature)||!hex(seal.snapshotSha)||!hex(seal.archiveDigest)||!['backupAt','verifiedAt','snapshotBytes','archiveBytes','receipts','archived','hot','tableCount'].every(k=>integer(seal[k]))||seal.receipts!==seal.archived+seal.hot||seal.verifiedAt<seal.backupAt||seal.verifiedAt>now||now-seal.backupAt>DAY||!integer(seal.snapshotBytes,1)||!integer(seal.tableCount,1)||!timingSafeEqual(Buffer.from(seal.signature,'hex'),Buffer.from(signature(seal,key),'hex')))throw Error('invalid or stale backup seal')
 return seal
}
export async function verifyBackup({path,origin,backupAt,now=Date.now(),archiveKey,key}){
 if(!integer(backupAt,now-DAY,now)||!hex(key)||!hex(archiveKey)||key===archiveKey)throw Error('backup configuration')
 const paths=backupPaths(path),before=await fileDigest(paths.snapshot),db=openSnapshot(paths)
 let receipts=0,archived=0,archiveBytes=0,tableCount=0
 const inventory=createHash('sha256')
 try{
  if(db.prepare('PRAGMA integrity_check').all().some(r=>r.integrity_check!=='ok')||db.prepare('PRAGMA foreign_key_check').get())throw Error('database integrity')
  tableCount=requiredSchema(db).length
  // Iterate one source at a time; never load a full classroom database into memory.
  for(const row of db.prepare('SELECT id,user_id,request_id,source,source_hash,archive_key,archived_at,status,lease_id,lease_until,created_at FROM judge_submissions ORDER BY id').iterate()){
   receipts++
   if(row.archive_key===null){if(row.archived_at!==null)throw Error('invalid hot pointer');validSource(row);continue}
   if(['queued','running'].includes(row.status)||row.lease_id!==null||row.lease_until!==null)throw Error('invalid archived pointer')
   const data=readObject(paths,row.archive_key)
   await receiptSource({JUDGE_ARCHIVE_KEY:archiveKey,JUDGE_SOURCE_ARCHIVE:{get:async k=>k===row.archive_key?{size:data.length,arrayBuffer:async()=>Uint8Array.from(data).buffer}:null}},row)
   inventory.update(JSON.stringify([row.archive_key,sha(data)]))
   archived++;archiveBytes+=data.length
  }
  if(db.prepare('SELECT retained FROM judge_capacity_totals WHERE singleton=1').get()?.retained!==receipts||db.prepare('SELECT archived FROM judge_archive_totals WHERE singleton=1').get()?.archived!==archived)throw Error('counter mismatch')
 }finally{db.close()}
 paths.safe()
 const after=await fileDigest(paths.snapshot)
 if(before.sha256!==after.sha256||before.bytes!==after.bytes)throw Error('snapshot changed')
 const seal={version:1,origin,backupAt,verifiedAt:now,snapshotSha:before.sha256,snapshotBytes:before.bytes,archiveDigest:inventory.digest('hex'),archiveBytes,receipts,archived,hot:receipts-archived,tableCount}
 return {...seal,signature:signature(seal,key)}
}
export async function openVerifiedBackup({path,seal,origin,key,now}){
 checkSeal(seal,{origin,key,now})
 const paths=backupPaths(path),file=await fileDigest(paths.snapshot)
 if(file.sha256!==seal.snapshotSha||file.bytes!==seal.snapshotBytes)throw Error('backup changed')
 const db=openSnapshot(paths)
 let select
 try{select=db.prepare('SELECT id,user_id,request_id,source,source_hash,created_at,archive_key FROM judge_submissions WHERE id=?')}catch(e){db.close();throw e}
 return {close:()=>db.close(),matches:c=>{
  const row=select.get(c.id)
  // Require a complete, hot copy of this exact source in the independently verified snapshot.
  if(!row||row.archive_key!==null||candidateProof(row)!==c.proof)return false
  validSource(row)
  return true
 }}
}
