// Local test fixture for the exact dry-run Worker bundle with an in-memory D1-compatible
// SQLite adapter. No cloud emulator, remote database, production URL or learner cookies.
import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {mkdtemp,rm} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {tmpdir} from 'node:os'
import {randomBytes} from 'node:crypto'
import {buildPrivateRelease,loadPrivateRelease} from '../../apps/judge/private-release.mjs'
import {registryKey} from '../../apps/api/src/judge/registry.ts'
const origin='http://localhost:5173'
const randomToken=()=>randomBytes(32).toString('base64url')
const migrations=['0001_accounts_progress.sql','0002_workspace_sync.sql','0003_judge_submissions.sql','0004_judge_release_sets.sql','0005_judge_capacity.sql']
export function databaseAdapter(db){
 return {
  prepare(sql){
   let values=[]
   return {bind(...args){values=args;return this},
    async first(){return db.prepare(sql).get(...values)??null},
    async all(){return {results:db.prepare(sql).all(...values)}},
    runSync(){return db.prepare(sql).run(...values)},
    async run(){return this.runSync()}}
  },
  async batch(statements){
   db.exec('BEGIN')
   try{const results=statements.map(s=>s.runSync());db.exec('COMMIT');return results}
   catch(error){db.exec('ROLLBACK');throw error}
  }
 }
}
export async function openLocalApi(bundle,{accountCount=2,capacityProfile=undefined}={}){
 if(!Number.isInteger(accountCount)||accountCount<2||accountCount>500||![undefined,'classroom'].includes(capacityProfile))throw Error('Invalid synthetic fixture options')
 const temporary=await mkdtemp(join(tmpdir(),'dsa-live-check-'))
 let db,server,closed=false
 async function close(){
  if(closed)return;closed=true
  try{
   if(server?.listening)await new Promise((resolve,reject)=>{server.close(error=>error?reject(error):resolve());server.closeAllConnections()})
  }finally{try{db?.close()}finally{await rm(temporary,{recursive:true,force:true})}}
 }
 try{
  // Only execute the local trusted bundle produced by Wrangler --dry-run.
  const {default:worker}=await import(pathToFileURL(resolve(bundle)).href)
  if(typeof worker?.fetch!=='function')throw Error('Invalid local Worker bundle')
  const directory=join(temporary,'release'),{problems}=await import('../../apps/web/src/arena/problems.ts')
  await buildPrivateRelease(directory,problems,['array-sum','binary-search'])
  const {registry}=await loadPrivateRelease(directory),key=await registryKey(registry),runnerToken=randomToken()
  db=new DatabaseSync(':memory:')
  db.exec('PRAGMA foreign_keys=ON')
  for(const name of migrations)db.exec(readFileSync(new URL('../../apps/api/migrations/'+name,import.meta.url),'utf8'))
  const env={DB:databaseAdapter(db),APP_ORIGIN:origin,JUDGE_ENABLED:'true',JUDGE_RUNNER_TOKEN:runnerToken,JUDGE_MODE:'private-preview',JUDGE_PRIVATE_REGISTRY_KEY:key,...capacityProfile?{JUDGE_CAPACITY_PROFILE:capacityProfile}:{}}
  const accounts=[]
  for(const id of Array.from({length:accountCount},(_,i)=>String(i+1))){
   const user='gh:'+id,token=randomToken()
   const hash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))).toString('base64url')
   db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').run(user,id,'verification'+id,1,1)
   db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(hash,user,Date.now()+60*60*1000)
   accounts.push({user,token})
  }
  let local
  server=createServer(async(req,res)=>{
   try{
    const url=new URL(req.url,local)
    // Block all OAuth/auth routes (which can contact GitHub) and all external origins.
    if(url.origin!==local||!(url.pathname==='/api/health'||url.pathname==='/api/workspace'||url.pathname==='/api/progress'||url.pathname.startsWith('/api/judge/'))){res.writeHead(404);res.end();return}
    const chunks=[];let bytes=0
    for await(const part of req){bytes+=part.length;if(bytes>100000){res.writeHead(413);res.end();return}chunks.push(part)}
    const headers=new Headers()
    for(const [k,v] of Object.entries(req.headers))if(v!==undefined)headers.set(k,Array.isArray(v)?v.join(', '):v)
    const body=chunks.length?Buffer.concat(chunks):undefined
    const response=await worker.fetch(new Request(url,{method:req.method,headers,body}),env)
    res.statusCode=response.status
    for(const [k,v] of response.headers)res.setHeader(k,v)
    res.end(Buffer.from(await response.arrayBuffer()))
   }catch{res.statusCode=500;res.end(JSON.stringify({error:'Local verification fixture error'}))}
  })
  await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)})
  const bound=server.address()
  if(!bound||bound.address!=='127.0.0.1')throw Error('Verification API is not bound to IPv4 loopback')
  local='http://127.0.0.1:'+bound.port
  const request=async(path,method='GET',body,account=0)=>{
   if(!path.startsWith('/api/'))throw Error('Invalid local API path')
   const {user,token}=accounts[account]
   const headers={Cookie:'dsaverse_session='+token,'X-DSAverse-User':user,Origin:origin}
   if(body!==undefined)headers['Content-Type']='application/json'
   const res=await fetch(local+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(10000)})
   return {status:res.status,data:await res.json()}
  }
  return {request,close,registry,runnerConfig:{mode:'private-preview',key,url:local,token:runnerToken,runnerId:'isolated-live-check',directory}}
 }catch(error){await close();throw error}
}
