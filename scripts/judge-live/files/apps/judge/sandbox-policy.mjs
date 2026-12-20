// Inspect the configured daemon and created container; requested argv alone is not evidence.
// All failure messages are fixed and do not contain submission data or daemon paths.
const fail=()=>{throw Error('Required sandbox configuration could not be verified')}
const requirePolicy=ok=>{if(!ok)fail()}
const empty=value=>value==null||Array.isArray(value)&&value.length===0||typeof value==='object'&&Object.keys(value).length===0
const expectedTmpfs={
 '/work':['rw','exec','nosuid','nodev','size=32m','mode=0700','uid=65532','gid=65532'],
 '/tmp':['rw','noexec','nosuid','nodev','size=16m','mode=1777'],
}
const sameOptions=(actual,expected)=>typeof actual==='string'&&actual.split(',').length===expected.length&&expected.every(option=>actual.split(',').includes(option))
export function verifyHostInfo(info){
 requirePolicy(info?.OSType==='linux'&&Object.hasOwn(info.Runtimes??{},'runsc'))
 const runsc=info.Runtimes.runsc
 // Standard runsc runtime registration. Custom runtime aliases/arguments need separate review.
 requirePolicy(typeof runsc?.path==='string'&&/(^|\/)runsc$/.test(runsc.path)&&empty(runsc.runtimeArgs)&&empty(runsc.RuntimeArgs))
 for(const key of ['MemoryLimit','SwapLimit','CpuCfsQuota','PidsLimit'])requirePolicy(info[key]===true)
}
export function verifySandbox(inspect,image,kind){
 const h=inspect?.HostConfig,c=inspect?.Config
 requirePolicy(h&&c&&inspect.Image===image&&c.Labels?.['org.dsaverse.judge']==='pilot-v1')
 requirePolicy(h.Runtime==='runsc'&&h.NetworkMode==='none'&&h.ReadonlyRootfs===true&&h.Privileged===false)
 requirePolicy(c.User==='65532:65532'&&c.WorkingDir==='/work'&&c.Entrypoint?.length===1&&c.Entrypoint[0]===(kind==='compile'?'/usr/local/bin/dsa-compile':'/usr/local/bin/dsa-run'))
 requirePolicy(!h.SecurityOpt?.some(v=>/^(?:seccomp|apparmor)[=:]unconfined$/i.test(v)))
 requirePolicy(h.CapDrop?.some(v=>v.toUpperCase()==='ALL')&&empty(h.CapAdd)&&h.SecurityOpt?.some(v=>v==='no-new-privileges'||v==='no-new-privileges:true'||v==='no-new-privileges=true'))
 requirePolicy(h.CgroupnsMode==='private'&&!['PidMode','IpcMode','UTSMode','UsernsMode'].some(key=>h[key]==='host'))
 const memory=(kind==='compile'?512:128)*1024*1024
 requirePolicy(h.Memory===memory&&h.MemorySwap===memory&&h.NanoCpus===1000000000&&h.PidsLimit===64&&h.OomKillDisable!==true)
 const limits=new Map((h.Ulimits??[]).map(v=>[v.Name,[v.Soft,v.Hard]]))
 for(const [name,n] of [['core',0],['nofile',64],['fsize',16777216]])requirePolicy(limits.get(name)?.every(v=>v===n)&&limits.get(name)?.length===2)
 requirePolicy(h.LogConfig?.Type==='none'&&h.RestartPolicy?.Name==='no'&&h.AutoRemove===false)
 for(const key of ['Binds','Mounts','VolumesFrom','Devices','DeviceRequests','DeviceCgroupRules','PortBindings','Links'])requirePolicy(empty(h[key]))
 requirePolicy(h.PublishAllPorts!==true&&Object.keys(h.Tmpfs??{}).length===2&&Object.entries(expectedTmpfs).every(([dest,opts])=>sameOptions(h.Tmpfs[dest],opts)))
 // Different Docker versions may omit tmpfs in Mounts; never accept a bind, device or named volume.
 requirePolicy(Array.isArray(inspect.Mounts)&&inspect.Mounts.every(m=>m.Type==='tmpfs'&&Object.hasOwn(expectedTmpfs,m.Destination)))
}
