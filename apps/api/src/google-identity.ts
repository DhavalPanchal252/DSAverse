// Google's fixed OIDC endpoints; never accept a key URL, algorithm or issuer
// supplied by an untrusted token. No tokens or email addresses are persisted.
const JWKS='https://www.googleapis.com/oauth2/v3/certs'
const maxJwt=16384
const validB64=(v:string)=>/^[A-Za-z0-9_-]+$/.test(v)&&v.length%4!==1
const bytes=(v:string)=>{
 if(!validB64(v))throw Error('Invalid token encoding')
 return Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-v.length%4)%4)),c=>c.charCodeAt(0))
}
const parse=(v:string)=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes(v)))
type Json=Record<string,unknown>
const obj=(v:unknown):v is Json=>!!v&&typeof v==='object'&&!Array.isArray(v)
export async function boundedJson(response:Response,max=65536):Promise<Json>{
 if(response.redirected||!response.ok||!response.body)throw Error('Identity service unavailable')
 const reader=response.body.getReader(),chunks:Uint8Array[]=[];let size=0
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw Error('Oversized identity response')}chunks.push(value)}}finally{reader.releaseLock()}
 const all=new Uint8Array(size);let offset=0;for(const c of chunks){all.set(c,offset);offset+=c.length}
 const data:unknown=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(all));if(!obj(data))throw Error('Invalid identity response');return data
}
type KeyCache={keys:Map<string,JsonWebKey>;expires:number}
let cache:KeyCache|undefined
let pending:Promise<KeyCache>|undefined
let refreshedAt=0
async function loadKeys(fetcher:typeof fetch,now:number){
 if(!pending)pending=(async()=>{
  // Same no-follow policy as OAuth token/profile requests: non-2xx or
  // already-redirected responses are rejected by boundedJson.
  const res=await fetcher(JWKS,{redirect:'manual',signal:AbortSignal.timeout(8000)})
  const data=await boundedJson(res)
  if(!Array.isArray(data.keys)||data.keys.length<1||data.keys.length>20)throw Error('Invalid Google signing keys')
  const keys=new Map<string,JsonWebKey>()
  for(const key of data.keys){
   if(!obj(key)||key.kty!=='RSA'||typeof key.kid!=='string'||! /^[A-Za-z0-9_-]{1,128}$/.test(key.kid)||typeof key.n!=='string'||key.n.length<340||key.n.length>700||!validB64(key.n)||typeof key.e!=='string'||key.e.length>8||!validB64(key.e)||key.alg!==undefined&&key.alg!=='RS256'||key.use!==undefined&&key.use!=='sig')continue
   if(keys.has(key.kid))throw Error('Duplicate Google signing key')
   keys.set(key.kid,{kty:'RSA',n:key.n,e:key.e,alg:'RS256',ext:true,key_ops:['verify']})
  }
  if(!keys.size)throw Error('No Google signing keys')
  const seconds=Number(res.headers.get('cache-control')?.match(/(?:^|,)\s*max-age=(\d+)/i)?.[1]??60)
  cache={keys,expires:now+Math.max(0,Math.min(600,seconds))*1000};refreshedAt=now;return cache
 })().finally(()=>{pending=undefined})
 return await pending
}
export function googleName(v:unknown){
 const s=typeof v==='string'?v.replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g,'').trim():''
 return Array.from(s).slice(0,60).join('')||'Google learner'
}
export async function verifyGoogleToken(token:string,clientId:string,nonce:string,fetcher:typeof fetch=fetch,now=Date.now()){
 if(typeof token!=='string'||token.length<100||token.length>maxJwt||!nonce||!clientId)throw Error('Invalid Google token')
 const parts=token.split('.');if(parts.length!==3)throw Error('Invalid Google token')
 const header:unknown=parse(parts[0]),claims:unknown=parse(parts[1])
 if(!obj(header)||header.alg!=='RS256'||typeof header.kid!=='string'||! /^[A-Za-z0-9_-]{1,128}$/.test(header.kid)||header.crit!==undefined||header.jku!==undefined||header.jwk!==undefined||header.x5u!==undefined||!obj(claims))throw Error('Invalid Google token header')
 const seconds=Math.floor(now/1000)
 if((claims.iss!=='https://accounts.google.com'&&claims.iss!=='accounts.google.com')||claims.aud!==clientId||claims.azp!==undefined&&claims.azp!==clientId||claims.nonce!==nonce||typeof claims.sub!=='string'||! /^[A-Za-z0-9_-]{1,255}$/.test(claims.sub)||typeof claims.exp!=='number'||typeof claims.iat!=='number'||!Number.isSafeInteger(claims.exp)||!Number.isSafeInteger(claims.iat)||claims.exp<=seconds||claims.iat>seconds+60||claims.iat<seconds-600||claims.exp-claims.iat>7200||claims.exp<=claims.iat||claims.nbf!==undefined&&(typeof claims.nbf!=='number'||claims.nbf>seconds+60))throw Error('Invalid Google token claims')
 let current=cache&&cache.expires>now?cache:await loadKeys(fetcher,now)
 if(!current.keys.has(header.kid)&&now-refreshedAt>=30000)current=await loadKeys(fetcher,now)
 const jwk=current.keys.get(header.kid);if(!jwk)throw Error('Unknown Google signing key')
 const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify'])
 if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,bytes(parts[2]),new TextEncoder().encode(parts[0]+'.'+parts[1])))throw Error('Invalid Google signature')
 return {subject:claims.sub,login:googleName(claims.name??claims.given_name)}
}
