import assert from 'node:assert/strict'
import test from 'node:test'
import {createCompilerPool,COMPILER_IDLE_MS} from '../../apps/web/src/arena/compiler-pool.ts'
import {createRunner} from '../../apps/web/src/arena/arena-runner.ts'
import {newRun,runSummary} from '../../apps/web/src/arena/arena-model.ts'
import {COMPILE_TIMEOUT,RUN_TIMEOUT} from '../../apps/web/src/arena/protocol.ts'
const module=new WebAssembly.Module(new Uint8Array([0,97,115,109,1,0,0,0]))
const phase={type:'phase',phase:'running',index:0,diagnostics:''}
const output={type:'result',index:0,result:{stdout:'3',stderr:'',exitCode:0,ms:1}}
const done={type:'done',diagnostics:''}
function rig(t){
 const compiler=[],execution=[],history=[],updates=[]
 const make=list=>()=>{
  const worker={messages:[],stopped:0,postMessage(msg){this.messages.push(msg)},terminate(){this.stopped++},send(data){this.onmessage?.({data})}}
  list.push(worker);return worker
 }
 const pool=createCompilerPool(make(compiler),make(execution))
 const runner=createRunner(workspace=>pool.runWorker(workspace),r=>history.push(r))
 runner.subscribe(a=>updates.push(a.run.compileStage??a.run.status))
 t.after(()=>{runner.stop();pool.dispose()})
 const run=(workspace='guest:a',source='int main(){}',input='1 2')=>runner.start(workspace,newRun(String(updates.length),Date.now(),'custom',source,[{id:'test',name:'Test',input,expected:'3'}]))
 const compiled=()=>{const w=compiler.at(-1),{id}=w.messages.at(-1);w.send({type:'stage',id,stage:'compiling'});w.send({type:'compiled',id,module,diagnostics:''})}
 const finish=()=>{const w=execution.at(-1);w.send(phase);w.send(output);w.send(done)}
 return {pool,runner,compiler,execution,history,updates,run,compiled,finish}
}
test('warm compiler initializes once; unchanged code runs fresh inputs in fresh execution workers',t=>{
 const r=rig(t)
 r.pool.prewarm();r.pool.prewarm();assert.equal(r.compiler.length,1)
 assert.deepEqual(r.compiler[0].messages,[{type:'warm'}])
 r.compiler[0].send({type:'ready'})
 assert.equal(r.run(),null);r.compiled();r.finish()
 assert.equal(r.compiler[0].stopped,0);assert.equal(r.execution[0].stopped,1)
 assert.equal(r.history.length,1);assert.equal(runSummary(r.history[0].run).status,'All cases passed')
 assert.ok(!('compileStage' in r.history[0].run))
 r.run('guest:a','int main(){}','9 8')
 assert.equal(r.compiler[0].messages.length,2)
 assert.deepEqual(r.execution[1].messages[0].inputs,['9 8'])
 assert.equal(r.execution[1].messages[0].module,module)
 assert.ok(r.updates.includes('cached'));r.finish()
 assert.equal(r.execution[1].stopped,1);assert.equal(r.history.length,2)
 r.run('guest:a','int main(){return 1;}')
 assert.equal(r.compiler[0].messages.length,3);r.compiled();r.finish()
 assert.equal(r.compiler.length,1)
})
test('compiled program is scoped to exact account/workspace and source, never to inputs or an old revision',t=>{
 const r=rig(t);r.run('gh:1:a');r.compiled();r.finish()
 r.run('gh:2:a');assert.equal(r.execution.length,1);r.compiled();r.finish()
 r.run('gh:2:b');assert.equal(r.execution.length,2);r.compiled();r.finish()
 r.run('gh:2:b','int main(){ }');assert.equal(r.execution.length,3);r.compiled();r.finish()
 assert.equal(r.compiler.length,1);assert.equal(r.compiler[0].messages.length,4)
})
test('cancel compile terminates only its compiler; late replies cannot execute or alter subsequent runs',t=>{
 const r=rig(t);r.run();const old=r.compiler[0],id=old.messages[0].id
 r.runner.stop();assert.equal(old.stopped,1);assert.equal(r.execution.length,0)
 r.run('guest:b');old.send({type:'compiled',id,module,diagnostics:''})
 assert.equal(r.execution.length,0);assert.equal(r.runner.active().workspace,'guest:b')
 r.compiled();r.finish();assert.deepEqual(r.history.map(x=>x.run.status),['cancelled','finished'])
})
test('execution deadline kills only execution worker; next run uses cached module and original compile worker',t=>{
 t.mock.timers.enable({apis:['setTimeout']})
 const r=rig(t);r.run();r.compiled();r.execution[0].send(phase)
 t.mock.timers.tick(RUN_TIMEOUT)
 assert.equal(r.history[0].run.status,'timed-out');assert.equal(r.execution[0].stopped,1);assert.equal(r.compiler[0].stopped,0)
 r.run();r.execution[0].send(output);r.finish()
 assert.equal(r.compiler.length,1);assert.equal(r.execution.length,2);assert.equal(r.history[1].run.status,'finished')
})
test('compile deadline destroys worker and recovers; ordinary syntax error keeps warmed toolchain',t=>{
 t.mock.timers.enable({apis:['setTimeout']})
 const r=rig(t);r.run();t.mock.timers.tick(COMPILE_TIMEOUT)
 assert.equal(r.history[0].run.status,'timed-out');assert.equal(r.compiler[0].stopped,1)
 r.run();const c=r.compiler[1],id=c.messages[0].id
 c.send({type:'stage',id,stage:'compiling'});c.send({type:'error',id,message:'Compilation failed',diagnostics:'bad syntax'})
 assert.equal(r.history[1].run.status,'compile-error');assert.equal(c.stopped,0)
 r.run();r.compiled();r.finish();assert.equal(r.compiler.length,2)
})
test('prewarm failure, idle eviction and malformed compiled module all fail closed and recover',t=>{
 t.mock.timers.enable({apis:['setTimeout']})
 const r=rig(t);r.pool.prewarm();r.compiler[0].send({type:'warm-error'})
 assert.equal(r.compiler[0].stopped,1)
 r.run();const id=r.compiler[1].messages[0].id
 r.compiler[1].send({type:'compiled',id,module:{},diagnostics:''})
 assert.equal(r.history[0].run.status,'failed');assert.equal(r.compiler[1].stopped,1);assert.equal(r.execution.length,0)
 r.run();r.compiled();r.finish();t.mock.timers.tick(COMPILER_IDLE_MS)
 assert.equal(r.compiler[2].stopped,1)
 r.run();assert.equal(r.compiler.length,4);assert.equal(r.execution.length,1);r.compiled();r.finish()
})
test('page disposal releases compiler and module cache without affecting saved history',t=>{
 const r=rig(t);r.run();r.compiled();r.finish();r.pool.dispose()
 assert.equal(r.compiler[0].stopped,1);assert.equal(r.history.length,1)
 r.run();assert.equal(r.compiler.length,2);r.compiled();r.finish();assert.equal(r.history.length,2)
})

test('warm toolchain passes fresh driver argument arrays and retains reusable modules after errors',async t=>{
 const {mkdtempSync,writeFileSync,rmSync}=await import('node:fs')
 const {tmpdir}=await import('node:os')
 const {join}=await import('node:path')
 const {pathToFileURL}=await import('node:url')
 const {loadToolchain}=await import('../../apps/web/src/arena/warm-toolchain.ts')
 const dir=mkdtempSync(join(tmpdir(),'dsaverse-warm-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const entry=join(dir,'index.mjs')
 writeFileSync(entry,`
 const bytes=new Uint8Array([0,97,115,109,1,0,0,0])
 let driver=0
 export const loadBinary=async()=>bytes.buffer.slice(0)
 export const getCompilerInvocation=async()=>{
   if(++driver!==1)throw Error('driver rerun')
   return {compilerArgs:['-cc1'],compilerArtifact:'a.o',linkerArgs:['a.o'],linerArtifact:'a.wasm'}
 }
 export const setUpSysroot=()=>{}
 function factory(first){return async options=>{
   options.instantiateWasm({},()=>{})
   let source=''
   return {FS:{writeFile:(_name,value)=>{source=value},readFile:()=>bytes},callMain(args){
    if(args.length!==1||args[0]!==first)throw Error('mutated driver args')
    args.unshift('argv0')
    if(source==='bad'){options.printErr('syntax error');return 1}
    return 0
   }}
 }}
 export const Clang=factory('-cc1'),LLD=factory('a.o')
 `)
 t.mock.method(globalThis,'fetch',async()=>new Response(new Uint8Array([0,97,115,109,1,0,0,0])))
 const toolchain=await loadToolchain(pathToFileURL(entry).href)
 assert.ok((await toolchain.compile('first')).module instanceof WebAssembly.Module)
 assert.ok((await toolchain.compile('second')).module instanceof WebAssembly.Module)
 assert.deepEqual(await toolchain.compile('bad'),{module:null,compileOutput:'syntax error\n'})
 assert.ok((await toolchain.compile('third')).module instanceof WebAssembly.Module)
})
