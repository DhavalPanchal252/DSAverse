import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
registerHooks({resolve(specifier,context,next){if(context.parentURL?.endsWith('/roadmap/model.ts')&&['../curriculum','../arena/problems'].includes(specifier))return next(specifier+'.ts',context);return next(specifier,context)}})
const {resourceLinks,getResourceLinks}=await import('../../apps/web/src/roadmap/resource-links.ts')
const {problems}=await import('../../apps/web/src/arena/problems.ts')
const {buildSheet}=await import('../../apps/web/src/roadmap/model.ts')
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
test('all 509 actual lessons have an explicit stable resource entry',()=>{
  assert.equal(problems.length,509)
  assert.deepEqual(Object.keys(resourceLinks).sort(),problems.map(p=>p.id).sort())
  const catalog=JSON.parse(read('apps/web/public/catalog/index.json'))
  const rows=buildSheet(catalog.items).flatMap(m=>m.rows)
  assert.equal(rows.length,509)
  assert.equal(rows.filter(r=>r.problemId&&Object.hasOwn(resourceLinks,r.problemId)).length,509)
})
test('all linked destinations are direct allowed HTTPS resource URLs',()=>{
  let videos=0,lc=0,gfg=0,missing=0
  for(const [id,r] of Object.entries(resourceLinks)){
    assert.ok(Object.keys(r).every(k=>['youtube','practice'].includes(k)),id)
    if(r.youtube){assert.match(r.youtube,/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}(?:&t=[\dhms]+)?$/);videos++}
    if(r.practice){
      const {platform,url,premium}=r.practice
      if(platform==='leetcode'){assert.match(url,/^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/$/);lc++}
      else {assert.equal(platform,'gfg');assert.match(url,/^https:\/\/www\.geeksforgeeks\.org\/problems\/[a-z0-9-]+\/[01]$/);gfg++}
      if(premium)assert.equal(platform,'leetcode')
    }else missing++
  }
  assert.deepEqual({videos,lc,gfg,missing},{videos:437,lc:269,gfg:115,missing:125})
})
test('external mapping is specific to the lesson, including corrected variants',()=>{
  const find=title=>problems.find(p=>p.title===title).id
  assert.equal(getResourceLinks('two-sum').practice.url,'https://leetcode.com/problems/two-sum/')
  assert.equal(getResourceLinks('largest-element').practice.platform,'gfg')
  assert.equal(getResourceLinks(find('Left rotate an array by d')).practice.url,'https://www.geeksforgeeks.org/problems/rotate-array-by-n-elements-1587115621/1')
  assert.equal(getResourceLinks(find('Add two numbers represented by linked lists')).practice.url,'https://leetcode.com/problems/add-two-numbers-ii/')
  assert.equal(getResourceLinks(find('Morris preorder traversal')).practice.url,'https://leetcode.com/problems/binary-tree-preorder-traversal/')
  assert.equal(getResourceLinks(find('Minimum falling path sum')).practice.url,'https://leetcode.com/problems/minimum-falling-path-sum/')
  assert.equal(getResourceLinks(find('Count palindromic subsequences of length five')).practice.url,'https://leetcode.com/problems/count-palindromic-subsequences/')
  assert.equal(getResourceLinks(find('Polynomial hashing — substring equality')).practice,undefined)
  assert.equal(getResourceLinks(find('First C++ program: greeting')).practice,undefined)
  for(const id of [null,undefined,'unknown','constructor','__proto__'])assert.deepEqual(getResourceLinks(id),{})
})
test('resource columns replace duplicate columns; title, internal practice, notes and progress remain',()=>{
  const view=read('apps/web/src/roadmap/RoadmapSheet.tsx')
  assert.match(view,/>YouTube<\/th>/);assert.match(view,/>LeetCode \/ GFG<\/th>/)
  assert.doesNotMatch(view,/>Statement<\/th>|>Editorial<\/th>|>Source<\/th>/)
  assert.match(view,/<ResourceCells problemId=\{p\} title=\{row.title\}\/>/)
  assert.match(view,/<Link to=\{path\}>\{row.title\}<\/Link>/)
  assert.match(view,/\/playground\?problem=/);assert.match(view,/colSpan=\{8\}/)
  assert.match(view,/store.change\(rowKey,patch\)/);assert.match(view,/Save note/)
  assert.match(view,/initialTab=\{tab\}/)
  const cells=read('apps/web/src/roadmap/ResourceCells.tsx')
  assert.equal((cells.match(/target="_blank" rel="noopener noreferrer"/g)||[]).length,2)
  assert.match(cells,/aria-label=\{videoLabel\}/);assert.match(cells,/aria-label=\{practiceLabel\}/)
  assert.match(cells,/No confirmed Striver video/);assert.match(cells,/No confirmed external practice problem/)
})
