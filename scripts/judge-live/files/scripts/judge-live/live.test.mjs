import test from 'node:test'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {verifyHostInfo,verifySandbox} from '../../apps/judge/sandbox-policy.mjs'
import {makeExecutor,containerArgs} from '../../apps/judge/executor.mjs'
import {verifyIsolation,probes,cancellationProbe} from './probes.mjs'
import {databaseAdapter} from './local-api.mjs'
import {hostInfo,sandboxInspect} from './docker-fixture.mjs'

const image='sha256:'+'a'.repeat(64)
test('host inspection fails closed on missing cgroup controls, non-Linux or custom runsc runtime',()=>{
 assert.doesNotThrow(()=>verifyHostInfo(hostInfo))
 for(const field of ['MemoryLimit','SwapLimit','CpuCfsQuota','PidsLimit'])assert.throws(()=>verifyHostInfo({...hostInfo,[field]:false}))
 for(const x of [{OSType:'windows'}, {Runtimes:{}}, {Runtimes:{runsc:{path:'runc'}}}, {Runtimes:{runsc:{path:'runsc',runtimeArgs:['custom']}}}])assert.throws(()=>verifyHostInfo({...hostInfo,...x}))
})
test('inspect validates actual image, user, runtime, namespace, security options, resource controls and mounts',()=>{
 for(const kind of ['compile','run']){
  assert.doesNotThrow(()=>verifySandbox(sandboxInspect(image,kind),image,kind))
  const h=[
   ['Runtime','runc'],['NetworkMode','bridge'],['CgroupnsMode','host'],['ReadonlyRootfs',false],['Privileged',true],['CapDrop',[]],['CapAdd',['SYS_ADMIN']],['SecurityOpt',[]],['SecurityOpt',['no-new-privileges','seccomp=unconfined']],['PidMode','host'],['IpcMode','host'],['Memory',0],['MemorySwap',-1],['NanoCpus',0],['PidsLimit',0],['OomKillDisable',true],['Ulimits',[]],['LogConfig',{Type:'json-file'}],['RestartPolicy',{Name:'always'}],['AutoRemove',true],['Devices',[{}]],['Binds',['/host:/work']],['Tmpfs',{}],['PortBindings',{'80/tcp':[]}],
  ]
  for(const [key,value] of h){const actual=sandboxInspect(image,kind);actual.HostConfig[key]=value;assert.throws(()=>verifySandbox(actual,image,kind),key)}
  for(const [key,value] of [['User','0:0'],['WorkingDir','/'],['Entrypoint',['/bin/sh']],['Labels',{}]]){const actual=sandboxInspect(image,kind);actual.Config[key]=value;assert.throws(()=>verifySandbox(actual,image,kind),key)}
  const actual=sandboxInspect(image,kind);actual.Mounts=[{Type:'bind',Destination:'/work'}];assert.throws(()=>verifySandbox(actual,image,kind))
  assert.throws(()=>verifySandbox(sandboxInspect(image,kind),'sha256:'+'b'.repeat(64),kind))
 }
 const args=containerArgs('dsa-judge-12345678-1234-1234-1234-123456789012',image,'run')
 assert.equal(args[args.indexOf('--cgroupns')+1],'private')
})
test('unexpected inspected host policy prevents start, marks unhealthy and attempts cleanup',async()=>{
 const calls=[],ok=(s='')=>({code:0,reason:null,stdout:Buffer.from(s),stderr:Buffer.alloc(0),timeMs:1})
 const executor=makeExecutor({image,command:async(_docker,args)=>{
  calls.push(args[0])
  if(args[0]==='create')return ok('id')
  if(args[0]==='inspect'){const x=sandboxInspect(image);x.HostConfig.ReadonlyRootfs=false;return ok(JSON.stringify(x))}
  if(args[0]==='rm')return ok()
  throw Error('unexpected command')
 }})
 assert.equal((await executor.compile('trusted')).status,'judge-error')
 assert.deepEqual(calls,['create','inspect','rm'])
 assert.equal(executor.healthy(),false)
})
test('isolation smoke requires preflight, actual expected outcome, clean host and healthy executor',async()=>{
 const order=[]
 const executor={preflight:async()=>order.push('preflight'),compile:async()=>{order.push('compile');return {status:'ok',output:Buffer.from('binary')}},run:async()=>{order.push('run');return {status:'ok',output:Buffer.from('ISOLATION_OK')}},assertClean:async()=>order.push('clean'),healthy:()=>true}
 await verifyIsolation(executor)
 assert.deepEqual(order,['preflight','compile','run','clean'])
 await assert.rejects(verifyIsolation({...executor,run:async()=>({status:'runtime-error'})}),/Isolation probe failed/)
 await assert.rejects(verifyIsolation({...executor,assertClean:async()=>{throw Error('leftover')}}),/leftover/)
 assert.deepEqual(probes.map(p=>p.verdict),['accepted','accepted','wrong-answer','compile-error','runtime-error','time-limit','output-limit','memory-limit'])
 assert.equal(cancellationProbe.verdict,'cancelled')
})
test('local fixture adapter has atomic rollback and no disk persistence',async()=>{
 const db=new DatabaseSync(':memory:')
 try{
  db.exec('CREATE TABLE values_test (id INTEGER PRIMARY KEY, value TEXT)')
  const adapter=databaseAdapter(db)
  await adapter.batch([adapter.prepare('INSERT INTO values_test VALUES(?,?)').bind(1,'one')])
  await assert.rejects(adapter.batch([adapter.prepare('INSERT INTO values_test VALUES(?,?)').bind(2,'two'),adapter.prepare('INSERT INTO values_test VALUES(?,?)').bind(1,'duplicate')]))
  assert.equal((await adapter.prepare('SELECT * FROM values_test').all()).results.length,1)
  assert.equal((await adapter.prepare('SELECT value FROM values_test WHERE id=?').bind(1).first()).value,'one')
 }finally{db.close()}
})
test('live verification refuses missing explicit acknowledgement without touching Docker or a real API',()=>{
 const cli=fileURLToPath(new URL('./live-verify.mjs',import.meta.url))
 const result=spawnSync(process.execPath,[cli],{encoding:'utf8',timeout:10000})
 assert.equal(result.status,1)
 assert.match(result.stderr,/--ack-isolated-linux-host/)
 assert.doesNotMatch(result.stdout,/PASSED/)
})
