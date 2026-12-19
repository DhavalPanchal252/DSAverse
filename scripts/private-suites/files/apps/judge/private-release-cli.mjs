import {buildPrivateRelease,loadPrivateRelease} from './private-release.mjs'
import {privateIds,registryKey} from '../api/src/judge/registry.ts'
async function main(){
 const [action,directory,...ids]=process.argv.slice(2)
 if(action==='generate'&&directory){
  // The catalog is imported only by the local operator's generation command, not the Worker or runner.
  const {problems}=await import('../web/src/arena/problems.ts')
  const report=await buildPrivateRelease(directory,problems,ids.length?ids:privateIds)
  console.log('Private release generated and validated:',report.problemCount,'problems,',report.totalCases,'cases. No test data printed.')
  const {registry}=await loadPrivateRelease(directory)
  console.log('JUDGE_PRIVATE_REGISTRY_KEY='+await registryKey(registry))
 }else if(action==='validate'&&directory&&!ids.length){
  const {registry}=await loadPrivateRelease(directory)
  console.log('Private release validated:',registry.length,'problems,',registry.reduce((n,r)=>n+r.totalCases,0),'cases. No test data printed.')
  console.log('JUDGE_PRIVATE_REGISTRY_KEY='+await registryKey(registry))
 }else throw Error('Usage: node apps/judge/private-release-cli.mjs generate <NEW absolute external directory> [problem IDs...] | validate <absolute directory>')
}
main().catch(e=>{console.error('Private release operation failed:',e.message?.startsWith('Public sample disagreement for ')?e.message:'check action, absolute external path, permissions, catalog contracts and registry integrity. No private data printed.');process.exitCode=1})
