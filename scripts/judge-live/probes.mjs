// Fixed, trusted smoke programs only; no arbitrary external source passed to the verifier.
export const correctArray='#include <iostream>\nint main(){int n,x;long long s=0;if(!(std::cin>>n))return 1;while(n--){std::cin>>x;s+=x;}std::cout<<s;}'
export const correctSearch='#include <iostream>\n#include <vector>\n#include <algorithm>\nint main(){int n,x;std::cin>>n;std::vector<int>a(n);for(int&v:a)std::cin>>v;std::cin>>x;auto i=std::lower_bound(a.begin(),a.end(),x);std::cout<<(i!=a.end()&&*i==x?int(i-a.begin()):-1);}'
const slow='#include <thread>\n#include <chrono>\nint main(){std::this_thread::sleep_for(std::chrono::seconds(30));}'
export const probes=[
 {name:'Array sum correct',problemId:'array-sum',source:correctArray,verdict:'accepted'},
 {name:'Binary search correct',problemId:'binary-search',source:correctSearch,verdict:'accepted'},
 {name:'Wrong answer',problemId:'array-sum',source:'#include <iostream>\nint main(){std::cout<<"WRONG";}',verdict:'wrong-answer'},
 {name:'Compilation error',problemId:'array-sum',source:'int main( {',verdict:'compile-error'},
 {name:'Runtime error',problemId:'array-sum',source:'int main(){return 7;}',verdict:'runtime-error'},
 {name:'Wall time limit',problemId:'array-sum',source:slow,verdict:'time-limit'},
 {name:'Output limit',problemId:'array-sum',source:'#include <iostream>\n#include <string>\nint main(){std::cout<<std::string(100000,\'x\');}',verdict:'output-limit'},
 {name:'Memory limit',problemId:'array-sum',source:'#include <cstdlib>\nint main(){const size_t n=256ull*1024*1024;auto p=(volatile unsigned char*)std::malloc(n);if(!p)return 77;for(size_t i=0;i<n;i+=4096)p[i]=1;return 0;}',verdict:'memory-limit'},
]
export const cancellationProbe={name:'Cancellation',problemId:'array-sum',source:slow,verdict:'cancelled'}
// No packets are sent; connecting a UDP socket to a reserved documentation address checks
// that the sandbox lacks an external route. No host file is written or modified.
export const isolationSource=`#include <iostream>
#include <fstream>
#include <string>
#include <unistd.h>
#include <fcntl.h>
#include <sys/socket.h>
#include <arpa/inet.h>
int main(){
 if(getuid()!=65532||getgid()!=65532)return 1;
 if(access("/var/run/docker.sock",F_OK)==0)return 2;
 int root=open("/etc/passwd",O_WRONLY);if(root>=0){close(root);return 3;}
 std::ifstream status("/proc/self/status");std::string line;bool caps=false,nnp=false;
 while(std::getline(status,line)){
  if(line.rfind("CapEff:",0)==0){auto v=line.substr(7);auto first=v.find_first_not_of(" \\t");caps=first!=std::string::npos&&v.substr(first).find_first_not_of("0")==std::string::npos;}
  if(line.rfind("NoNewPrivs:",0)==0){auto v=line.substr(11);auto first=v.find_first_not_of(" \\t");nnp=first!=std::string::npos&&v.substr(first)=="1";}
 }
 if(!caps||!nnp)return 4;
 int fd=socket(AF_INET,SOCK_DGRAM,0);if(fd<0)return 5;
 sockaddr_in dst{};dst.sin_family=AF_INET;dst.sin_port=htons(9);inet_pton(AF_INET,"192.0.2.1",&dst.sin_addr);
 int connected=connect(fd,(sockaddr*)&dst,sizeof(dst));close(fd);if(connected==0)return 6;
 std::ofstream work("/work/probe");if(!work)return 7;work<<"ok";work.close();if(!work)return 7;
 std::ofstream tmp("/tmp/probe");if(!tmp)return 8;tmp<<"ok";tmp.close();if(!tmp)return 8;
 std::cout<<"ISOLATION_OK";
}`
export async function verifyIsolation(executor){
 await executor.preflight()
 const c=await executor.compile(isolationSource)
 if(c.status!=='ok')throw Error('Isolation probe compilation failed')
 const r=await executor.run(c.output,'')
 if(r.status!=='ok'||r.output.toString().trim()!=='ISOLATION_OK')throw Error('Isolation probe failed: check UID, mounts, capabilities, privilege and networking')
 await executor.assertClean()
 if(!executor.healthy())throw Error('Executor unhealthy after isolation probe')
}
