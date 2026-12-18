import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createNavigationMemory,navigationStorageKey,navigationLimit,isPosition,isText,isFlags,isPage,isBoolean,oneOf,listRoute,shouldRestore,windowKey,clampPosition} from '../../apps/web/src/navigation/session.ts'
class Storage{
 values=new Map()
 getItem(key){return this.values.get(key)??null}
 setItem(key,value){this.values.set(key,value)}
}
test('tab-local UI values survive a new navigation-memory instance and keep separate page scopes',()=>{
 const storage=new Storage(),a=createNavigationMemory(storage)
 a.write('roadmap:filters',{query:'deque',module:'stl',level:'Foundation',status:'todo'})
 a.write('roadmap:expanded',{stl:true,arrays:false});a.write('roadmap:groups',{'stl/Problems & examples':false})
 a.write('bank:all:query','deque');a.write('bank:stl:query','stack');a.write('sources:all:page',2)
 a.write(windowKey('/roadmap'),{x:0,y:1504});a.write('region:stl',{x:125,y:200})
 const b=createNavigationMemory(storage)
 assert.deepEqual(b.read('roadmap:filters',{},v=>!!v&&typeof v==='object'),{query:'deque',module:'stl',level:'Foundation',status:'todo'})
 assert.deepEqual(b.read('roadmap:expanded',{},isFlags),{stl:true,arrays:false})
 assert.deepEqual(b.read('roadmap:groups',{},isFlags),{'stl/Problems & examples':false})
 assert.equal(b.read('bank:all:query','',isText),'deque')
 assert.equal(b.read('bank:stl:query','',isText),'stack')
 assert.equal(b.read('sources:all:page',1,isPage),2)
 assert.deepEqual(b.read(windowKey('/roadmap'),{x:0,y:0},isPosition),{x:0,y:1504})
 assert.deepEqual(b.read('region:stl',{x:0,y:0},isPosition),{x:125,y:200})
 assert.equal(createNavigationMemory(new Storage()).read('bank:all:query','',isText),'')
})
test('storage denial still preserves SPA state; malformed or incompatible records fall back',()=>{
 const blocked=createNavigationMemory({getItem(){throw Error('denied')},setItem(){throw Error('denied')}})
 blocked.write('roadmap:expanded',{stl:true})
 assert.deepEqual(blocked.read('roadmap:expanded',{},isFlags),{stl:true})
 const s=new Storage();s.setItem(navigationStorageKey,'not-json')
 assert.equal(createNavigationMemory(s).read('query','',isText),'')
 const a=createNavigationMemory(s)
 a.write('page',-2);a.write('filters','unknown');a.write('flags',JSON.parse('{"__proto__":true}'))
 a.write('position',{x:-3,y:42});a.write('invalid',null)
 const b=createNavigationMemory(s)
 assert.equal(b.read('page',1,isPage),1)
 assert.equal(b.read('filters','all',oneOf(['all','stl'])),'all')
 assert.deepEqual(b.read('flags',{},isFlags),{})
 assert.deepEqual(b.read('position',{x:0,y:0},isPosition),{x:0,y:0})
 assert.equal(b.read('invalid',false,isBoolean),false)
})
test('bounded UI memory limits old route and region records, instead of growing forever',()=>{
 const s=new Storage(),a=createNavigationMemory(s)
 a.write('roadmap:expanded',{stl:true})
 for(let i=0;i<navigationLimit+50;i++)a.write('window:/problem/'+i,{x:0,y:i})
 const data=JSON.parse(s.getItem(navigationStorageKey));assert.equal(data.length,navigationLimit)
 assert.deepEqual(a.read('roadmap:expanded',{},isFlags),{stl:true})
 assert.deepEqual(a.read('window:/problem/0',{x:0,y:0},isPosition),{x:0,y:0})
 assert.deepEqual(a.read('window:/problem/'+(navigationLimit+49),{x:0,y:0},isPosition),{x:0,y:navigationLimit+49})
})
test('scroll policy restores list routes via Back and normal links, but fresh detail navigation begins at top',()=>{
 for(const route of ['/roadmap','/practice','/dashboard','/learn/stl']){
  assert.equal(listRoute(route),true);for(const action of ['POP','PUSH','REPLACE'])assert.equal(shouldRestore(route,action),true)
 }
 for(const route of ['/problem/stl-deque','/source/abcd','/playground','/visualize','/account','/']){
  assert.equal(listRoute(route),false);assert.equal(shouldRestore(route,'POP'),true);assert.equal(shouldRestore(route,'PUSH'),false)
 }
 assert.deepEqual(clampPosition({x:200,y:500},100,300),{x:100,y:300})
 assert.deepEqual(clampPosition({x:120,y:150},-5,-4),{x:0,y:0})
 assert.deepEqual(clampPosition({x:10,y:20},100,200),{x:10,y:20})
 assert.equal(isPosition({x:NaN,y:20}),false);assert.equal(isPosition({x:0,y:Infinity}),false)
})
test('roadmap reuses the real checklist model; both internal scroll axes and list controls are remembered',()=>{
 const read=p=>readFileSync(new URL('../../apps/web/src/'+p,import.meta.url),'utf8')
 const road=read('roadmap/RoadmapSheet.tsx'),app=read('App.tsx'),memory=read('navigation/ScrollMemory.tsx')
 for(const key of ['roadmap:filters','roadmap:expanded','roadmap:groups'])assert.ok(road.includes(key))
 assert.match(road,/RememberedRegion memoryKey=/);assert.match(road,/store.change\(rowKey,patch\)/)
 assert.match(app,/<RouteScroll key=\{loc.pathname\}/);assert.ok(!app.includes('window.scrollTo(0,0)'))
 assert.match(read('main.tsx'),/history.scrollRestoration='manual'/)
 assert.match(memory,/el.scrollLeft=position.x;el.scrollTop=position.y/)
 assert.match(memory,/data-navigation-loading/);assert.match(memory,/cancelAnimationFrame/)
 for(const source of [read('SourceLibrary.tsx'),read('arena/ProblemGuide.tsx')])assert.match(source,/useSessionState\(scope\+':query'/)
 assert.match(read('catalog.ts'),/data:resolvedCatalog/)
})
