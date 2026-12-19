// Only independently validated contracts are enrolled. Never accept arbitrary IDs from config.
export const privateIds = [
 'array-sum','binary-search','two-sum','largest-element','second-extrema','is-sorted','remove-duplicates','rotate-left-one','move-zeroes','linear-search','max-subarray','bubble-sort','selection-sort','insertion-sort',
 'cpp-basics-04','cpp-basics-09','cpp-basics-10','cpp-basics-15',
 'stl-maxelement','stl-popcount','stl-sort','stl-stack',
 'maths-count-digits','maths-reverse-number','maths-palindrome','maths-armstrong','maths-divisors','maths-gcd','maths-prime','maths-prime-factorization','maths-sieve',
 'recursion-sum-n','recursion-factorial','recursion-fibonacci','recursion-palindrome','recursion-reverse-array'
] as const
export const privateVersion = /^private-v1-[0-9a-f]{24}$/
export const maxPrivateCases=12
export type Release = {problemId:string;version:string;digest:string;totalCases:number}
export function canonicalReleases(items:readonly Release[]):Release[]{
 return items.map(({problemId,version,digest,totalCases})=>({problemId,version,digest,totalCases})).sort((a,b)=>a.problemId<b.problemId?-1:a.problemId>b.problemId?1:0)
}
export function validatePrivateRegistry(value:unknown):Release[]|null{
 if(!Array.isArray(value)||value.length<1||value.length>privateIds.length)return null
 const ids=new Set<string>(),out:Release[]=[]
 for(const r of value){
  if(!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).length!==4||!['problemId','version','digest','totalCases'].every(k=>Object.hasOwn(r,k)))return null
  if(typeof r.problemId!=='string'||!(privateIds as readonly string[]).includes(r.problemId)||ids.has(r.problemId)||typeof r.version!=='string'||!privateVersion.test(r.version)||typeof r.digest!=='string'||!/^[a-f0-9]{64}$/.test(r.digest)||!Number.isSafeInteger(r.totalCases)||r.totalCases<4||r.totalCases>maxPrivateCases)return null
  ids.add(r.problemId);out.push({problemId:r.problemId,version:r.version,digest:r.digest,totalCases:r.totalCases})
 }
 return canonicalReleases(out)
}
export function parsePrivateRegistry(raw:unknown):Release[]|null{
 if(typeof raw!=='string'||!raw||raw.length>24000)return null
 try{return validatePrivateRegistry(JSON.parse(raw))}catch{return null}
}
export async function registryKey(releases:readonly Release[]):Promise<string>{
 const data=new TextEncoder().encode(JSON.stringify(canonicalReleases(releases)))
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('')
}
export function sameRegistry(actual:unknown,expected:readonly Release[]):boolean{
 if(!Array.isArray(actual)||actual.length!==expected.length)return false
 const seen=new Set<string>()
 for(const r of actual){
  if(!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).length!==4||!['problemId','version','digest','totalCases'].every(k=>Object.hasOwn(r,k))||seen.has(r.problemId))return false
  const want=expected.find(x=>x.problemId===r.problemId)
  if(!want||r.version!==want.version||r.digest!==want.digest||r.totalCases!==want.totalCases)return false
  seen.add(r.problemId)
 }
 return true
}
