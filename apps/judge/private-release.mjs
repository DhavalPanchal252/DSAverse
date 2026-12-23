import {open,lstat,realpath,mkdir,writeFile,readdir} from 'node:fs/promises'
import {constants} from 'node:fs'
import {createHash,randomBytes} from 'node:crypto'
import {resolve,relative,dirname,join,isAbsolute} from 'node:path'
import {fileURLToPath} from 'node:url'
import {privateIds,privateVersion,validatePrivateRegistry,parsePrivateRegistry,maxPrivateCases,sameRegistry} from '../api/src/judge/registry.ts'
import {checkerFor,expectedFor,canonicalInput,generateCases,checkOutput} from './contracts.mjs'
const root=fileURLToPath(new URL('../../',import.meta.url))
const exact=(x,keys)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))
const utf8=new TextDecoder('utf-8',{fatal:true})
const sha=s=>createHash('sha256').update(s).digest('hex')
const canonical=s=>s.replace(/\r\n/g,'\n')
export const suiteFile=r=>r.problemId+'.'+r.version+'.json'
function inside(parent,child){const path=relative(parent,child);return path===''||(!path.startsWith('..'+(process.platform==='win32'?'\\':'/'))&&path!=='..'&&!isAbsolute(path))}
async function externalDirectory(path,{create=false}={}){
 if(typeof path!=='string'||!isAbsolute(path))throw Error('Use an absolute private release directory outside the project')
 const project=await realpath(root)
 let actual
 if(create){
  const parent=await realpath(dirname(resolve(path)))
  actual=resolve(parent,relative(dirname(resolve(path)),resolve(path)))
  if(inside(project,actual))throw Error('Private release must be outside the project')
  // Existing output is never overwritten. Parent must exist and be trusted.
  await mkdir(actual,{mode:0o700})
 }else{
  const st=await lstat(path);if(!st.isDirectory()||st.isSymbolicLink())throw Error('Private directory must be a real directory')
  actual=await realpath(path)
 }
 if(inside(project,actual))throw Error('Private release must be outside the project')
 if(process.platform!=='win32'){
  const st=await lstat(actual)
  if((st.mode&0o077)!==0)throw Error('Restrict private directory permissions (0700)')
 }
 return actual
}
async function readBounded(path,max){
 const st=await lstat(path)
 if(!st.isFile()||st.isSymbolicLink()||st.size>max)throw Error('Invalid private release file')
 if(process.platform!=='win32'&&(st.mode&0o077)!==0)throw Error('Restrict release file permissions (0600)')
 const f=await open(path,constants.O_RDONLY|(constants.O_NOFOLLOW??0))
 try{
  const current=await f.stat()
  if(!current.isFile()||current.size>max)throw Error('Invalid private release file')
  const b=Buffer.alloc(max+1);let used=0
  while(used<b.length){const {bytesRead}=await f.read(b,used,b.length-used,null);if(!bytesRead)break;used+=bytesRead}
  if(used>max)throw Error('Private release file too large')
  return canonical(utf8.decode(b.subarray(0,used)))
 }finally{await f.close()}
}
export function validateSuite(raw,release){
 if(typeof raw!=='string'||Buffer.byteLength(raw)>524288||!validatePrivateRegistry([release])||sha(canonical(raw))!==release.digest)throw Error('Private suite digest mismatch')
 const suite=JSON.parse(canonical(raw))
 if(!exact(suite,['problemId','version','checker','cases'])||suite.problemId!==release.problemId||suite.version!==release.version||!privateVersion.test(suite.version)||suite.checker!==checkerFor(suite.problemId)||!Array.isArray(suite.cases)||suite.cases.length!==release.totalCases||suite.cases.length>maxPrivateCases)throw Error('Invalid private suite schema')
 const seen=new Set()
 for(const c of suite.cases){
  if(!exact(c,['input','expected'])||typeof c.input!=='string'||typeof c.expected!=='string'||Buffer.byteLength(c.input)>16384||Buffer.byteLength(c.expected)>32768||c.input.includes('\0')||c.expected.includes('\0'))throw Error('Invalid private case')
  const key=canonicalInput(c.input,suite.problemId)
  if(seen.has(key)||c.expected!==expectedFor(suite.problemId,c.input))throw Error('Duplicate or invalid private case')
  seen.add(key)
 }
 return {...suite,digest:release.digest}
}
export async function loadPrivateRelease(directory,configuredRegistry){
 const path=await externalDirectory(directory)
 const raw=await readBounded(join(path,'registry.json'),24000)
 const registry=parsePrivateRegistry(raw)
 if(!registry||configuredRegistry&&!sameRegistry(registry,configuredRegistry))throw Error('Private registry mismatch')
 const expectedFiles=new Set(['registry.json',...registry.map(suiteFile)])
 const files=await readdir(path)
 if(files.length!==expectedFiles.size||files.some(f=>!expectedFiles.has(f)))throw Error('Unexpected files in private release directory')
 const suites=[]
 for(const r of registry)suites.push(validateSuite(await readBounded(join(path,suiteFile(r)),524288),r))
 return {registry,suites}
}
export async function buildPrivateRelease(directory,problems,ids=privateIds){
 if(!Array.isArray(ids)||ids.length===0||ids.length>privateIds.length||new Set(ids).size!==ids.length||ids.some(id=>!privateIds.includes(id)))throw Error('Invalid problem selection')
 // Catalog sample agreement is a required precondition, not a source of hidden expected answers.
 const byId=new Map(problems.map(p=>[p.id,p]))
 const prepared=[]
 const version='private-v1-'+randomBytes(12).toString('hex')
 for(const problemId of ids){
  const problem=byId.get(problemId)
  if(!problem||!Array.isArray(problem.samples)||problem.samples.length===0)throw Error('Missing catalog contract')
  for(const s of problem.samples)if(!checkOutput(problemId,expectedFor(problemId,s.input),s.expected))throw Error('Public sample disagreement for '+problemId)
  const cases=generateCases(problemId,problem.samples)
  const suite={problemId,version,checker:checkerFor(problemId),cases}
  const bytes=JSON.stringify(suite,null,2)+'\n'
  const r={problemId,version,digest:sha(bytes),totalCases:cases.length}
  validateSuite(bytes,r)
  prepared.push({r,bytes})
 }
 const registry=validatePrivateRegistry(prepared.map(x=>x.r))
 if(!registry)throw Error('Invalid release metadata')
 const path=await externalDirectory(directory,{create:true})
 // Manifest written last, so interrupted generation cannot become a loadable release.
 for(const {r,bytes} of prepared)await writeFile(join(path,suiteFile(r)),bytes,{flag:'wx',mode:0o600})
 await writeFile(join(path,'registry.json'),JSON.stringify(registry)+'\n',{flag:'wx',mode:0o600})
 await loadPrivateRelease(path,registry)
 return {problemCount:registry.length,totalCases:registry.reduce((sum,r)=>sum+r.totalCases,0)}
}
