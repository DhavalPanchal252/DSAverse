import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {localOrigin,smokePlatform} from './smoke.mjs'
const root=new URL('../../apps/web/public/',import.meta.url)
const json=d=>Response.json(d)
function fixture(broken=false){
 return async url=>{
  const u=new URL(url),p=u.pathname
  if(p==='/api/health')return broken?new Response('unavailable',{status:503}):json({success:true,status:'healthy'})
  if(p==='/api/auth/session')return json({user:null,configured:false})
  if(p==='/api/progress')return new Response('unauthorized',{status:401})
  if(p.startsWith('/catalog/')||p.startsWith('/approach-sources/')){
   const bytes=readFileSync(new URL(p.slice(1),root))
   return new Response(bytes,{headers:{'content-type':p.endsWith('.json')?'application/json':'text/plain'}})
  }
  if(p.startsWith('/compiler/')){
   if(broken&&p.endsWith('clang.wasm'))return new Response('<!doctype html><div id="root"></div>',{headers:{'content-type':'text/html'}})
   return new Response(p.endsWith('.wasm')?new Uint8Array([0,97,115,109,1,0,0,0]):'fixture asset',{headers:{'content-type':'application/octet-stream'}})
  }
  return new Response('<!doctype html><div id="root"></div>',{headers:{'content-type':'text/html'}})
 }
}
test('smoke checker only permits local HTTP origins and rejects credentials and non-root URLs',()=>{
 assert.equal(localOrigin('http://localhost:5173'),'http://localhost:5173');assert.equal(localOrigin('http://127.0.0.1:5173'),'http://127.0.0.1:5173')
 for(const v of ['https://example.com','http://example.com','http://a:b@localhost:5173','http://localhost:5173/path','http://localhost:5173/?q=1'])assert.throws(()=>localOrigin(v),/local HTTP origin/)
})
test('HTTP smoke checker covers all routes, pinned assets, compiler files and guest API and detects HTML fallback',async()=>{
 const ok=await smokePlatform('http://localhost:5173',fixture())
 assert.equal(ok.length,44);assert.equal(ok.filter(x=>!x.ok).length,0,JSON.stringify(ok.filter(x=>!x.ok)))
 const bad=await smokePlatform('http://localhost:5173',fixture(true))
 assert.deepEqual(bad.filter(x=>!x.ok).map(x=>x.name),['Browser compiler clang.wasm','API health'])
})
