import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k))
export async function loadPilot(directory){
 const raw=(await readFile(join(directory,'array-sum.v1.json'),'utf8')).replace(/\r\n/g,'\n')
 if(Buffer.byteLength(raw)>131072)throw Error('Suite too large')
 const suite=JSON.parse(raw)
 if(!exact(suite,['problemId','version','cases'])||suite.problemId!=='array-sum'||suite.version!=='pilot-v1'||!Array.isArray(suite.cases)||suite.cases.length!==7)throw Error('Invalid pilot suite')
 for(const c of suite.cases){
  if(!exact(c,['input','expected'])||typeof c.input!=='string'||typeof c.expected!=='string'||Buffer.byteLength(c.input)>16384||!/^(-?\d+)$/.test(c.expected))throw Error('Invalid case')
  const a=c.input.trim().split(/\s+/)
  if(a.some(x=>!/^[-]?\d+$/.test(x)))throw Error('Invalid array')
  const [n,...v]=a.map(Number)
  if(!Number.isSafeInteger(n)||n<1||n>1000||v.length!==n||v.some(x=>!Number.isSafeInteger(x)||Math.abs(x)>1000000)||String(v.reduce((a,b)=>a+b,0))!==c.expected)throw Error('Case contract mismatch')
 }
 return {...suite,digest:createHash('sha256').update(raw).digest('hex')}
}
export function manifest(suite){return {problemId:suite.problemId,version:suite.version,digest:suite.digest,totalCases:suite.cases.length}}
