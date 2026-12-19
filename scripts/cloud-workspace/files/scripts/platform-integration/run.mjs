/** Run the current bounded integration and curriculum regression suite without npm dependencies. */
import { readdirSync,existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
const root=fileURLToPath(new URL('../../',import.meta.url))
const [major,minor]=process.versions.node.split('.').map(Number)
if(major<22||(major===22&&minor<19))throw Error('Node 22.19.0 or later is required.')
const platform=[
 'account-sync/account-sync.test.mjs','compiler/arena.test.mjs','visual/engine.test.mjs','visual/studio.test.mjs','visual/advanced.test.mjs','arena-workspace/arena-workspace.test.mjs','arena-workspace/resume.test.mjs','learning-revision/revision.test.mjs','cloud-workspace/cloud.test.mjs','roadmap/sheet.test.mjs',
 'problem-content/content.test.mjs','roadmap-resources/resources.test.mjs','lesson-final/lesson-final.test.mjs',
 'solution-tab/solution-tab.test.mjs','roadmap-ui/roadmap-ui.test.mjs','roadmap-polish/roadmap-polish.test.mjs',
 'premium-ui/premium-ui.test.mjs','refined-ui/refined-ui.test.mjs','lesson-ui/lesson-ui.test.mjs','ingest-dsa/ingest.test.mjs',
 'platform-integration/platform.test.mjs','platform-integration/smoke.test.mjs'
]
const curriculum=[
 'multi-approach/multi-approach.test.mjs','maths/maths.test.mjs','hash-sort/hash-sort.test.mjs','stl/stl.test.mjs','basics/basics.test.mjs',
 'curriculum-audit/curriculum-audit.test.mjs',
 ...readdirSync(resolve(root,'scripts'),{withFileTypes:true}).filter(d=>d.isDirectory()&&d.name.endsWith('-approaches'))
  .sort((a,b)=>a.name.localeCompare(b.name)).flatMap(d=>readdirSync(resolve(root,'scripts',d.name)).filter(f=>f.endsWith('.test.mjs')).sort().map(f=>d.name+'/'+f))
]
const files=[...new Set([...platform,...curriculum])].map(p=>'scripts/'+p)
for(const path of files)if(!existsSync(resolve(root,path)))throw Error('Missing test: '+path)
console.log('Running '+files.length+' test suites; no browser, compiler, network or real account required.')
const flags=!process.features.typescript&&process.allowedNodeEnvironmentFlags.has('--experimental-strip-types')?['--experimental-strip-types']:[]
const result=spawnSync(process.execPath,[...flags,'--test','--test-concurrency=3',...files],{cwd:root,stdio:'inherit',windowsHide:true,timeout:240000})
if(result.error)throw result.error
process.exitCode=result.status??1
