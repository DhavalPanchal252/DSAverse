// Test-only fake Docker metadata. Never used by the live verification CLI.
export const hostInfo={OSType:'linux',Runtimes:{runsc:{path:"/usr/local/bin/runsc",runtimeArgs:[]}},MemoryLimit:true,SwapLimit:true,CpuCfsQuota:true,PidsLimit:true}
export function sandboxInspect(image,kind='compile'){
 const m=(kind==='compile'?512:128)*1024*1024
 return {Image:image,Config:{Labels:{'org.dsaverse.judge':'pilot-v1'},User:'65532:65532',WorkingDir:'/work',Entrypoint:[kind==='compile'?'/usr/local/bin/dsa-compile':'/usr/local/bin/dsa-run']},Mounts:[],
 HostConfig:{Runtime:'runsc',NetworkMode:'none',CgroupnsMode:'private',ReadonlyRootfs:true,Privileged:false,CapDrop:['ALL'],CapAdd:null,SecurityOpt:['no-new-privileges'],Memory:m,MemorySwap:m,NanoCpus:1000000000,PidsLimit:64,OomKillDisable:false,Ulimits:[{Name:'core',Soft:0,Hard:0},{Name:'nofile',Soft:64,Hard:64},{Name:'fsize',Soft:16777216,Hard:16777216}],LogConfig:{Type:'none'},RestartPolicy:{Name:'no'},AutoRemove:false,Tmpfs:{'/work':'rw,exec,nosuid,nodev,size=32m,mode=0700,uid=65532,gid=65532','/tmp':'rw,noexec,nosuid,nodev,size=16m,mode=1777'}}}
}
