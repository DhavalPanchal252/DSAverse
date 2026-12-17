import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
registerHooks({resolve(s,c,n){if(c.parentURL?.endsWith('/solution-model.ts')&&s==='./lesson-model')return n(s+'.ts',c);return n(s,c)}})
const {problems,editorials}=await import('../../apps/web/src/arena/problems.ts')
const {formatSolution,sameSolutionTokens,solutionLines}=await import('../../apps/web/src/roadmap/solution-model.ts')
const {lessonTabs,parseLessonTab,adjacentLessonTab}=await import('../../apps/web/src/roadmap/lesson-model.ts')
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
const page=read('apps/web/src/roadmap/LessonPage.tsx')
const css=read('apps/web/src/roadmap/lesson-page.css')
const route=read('apps/web/src/roadmap/RoadmapSheet.tsx')
test('Solution is a fourth shareable tab, including keyboard navigation and legacy tab links',()=>{
 assert.deepEqual(lessonTabs,['statement','hints','editorial','solution'])
 for(const t of lessonTabs)assert.equal(parseLessonTab(t),t)
 for(const t of [null,'Solution','unknown'])assert.equal(parseLessonTab(t),'statement')
 assert.equal(adjacentLessonTab('editorial','ArrowRight'),'solution')
 assert.equal(adjacentLessonTab('solution','ArrowRight'),'statement')
 assert.equal(adjacentLessonTab('statement','ArrowLeft'),'solution')
 assert.equal(adjacentLessonTab('solution','ArrowLeft'),'editorial')
 assert.equal(adjacentLessonTab('statement','End'),'solution')
 assert.equal(adjacentLessonTab('solution','Home'),'statement')
 assert.match(route,/parseLessonTab\(params.get\('tab'\)\)/)
 assert.match(route,/updated.set\('tab',next\)/)
})
test('only the Solution panel renders code; Editorial retains explanation and a navigation action',()=>{
 const editorial=page.slice(page.indexOf('function EditorialContent('),page.indexOf('function SolutionContent('))
 assert.doesNotMatch(editorial,/editorial\.solution|lesson-solution-frame|Reveal complete C\+\+ solution/)
 for(const field of ['approaches','dryRun','mistakes','sourceCaution'])assert.match(editorial,new RegExp('editorial\\.'+field))
 assert.match(editorial,/onClick=\{onSolution\}/)
 assert.match(page,/onSolution=\{\(\)=>activateAndFocus\('solution'\)\}/)
 assert.match(page,/t==='editorial'\?<EditorialContent[^>]+onSolution=\{\(\)=>activateAndFocus\('solution'\)\}\/>:<SolutionContent/)
 assert.doesNotMatch(page,/lesson-disclosure lesson-solution/)
})
test('every authored C++ solution retains its significant lexical tokens after format; no content modifications',()=>{
 assert.equal(problems.length,509)
 let improved=0
 for(const p of problems){
   const original=editorials[p.id].solution
   const formatted=formatSolution(original)
   assert.ok(sameSolutionTokens(original,formatted),p.id)
   assert.ok(formatted.length>0,p.id)
   if(formatted!==original)improved++
 }
 assert.ok(improved>450,'actual compact solutions should be formatted')
})
test('the screenshot climbing-stairs implementation expands compact code into indented statements',()=>{
 const raw=editorials['dp-climbing-stairs'].solution
 const pretty=formatSolution(raw)
 assert.match(pretty,/int main\(\) \{\n    int n;\n    cin >> n;/)
 assert.match(pretty,/if \(n <= 1\) \{\n        cout << 1;\n        return 0;\n    \}/)
 assert.match(pretty,/for \(int i = 2; i <= n; \+\+i\) \{\n        ll current = older \+ newer;\n        older = newer;\n        newer = current;\n    \}/)
 assert.ok(sameSolutionTokens(raw,pretty))
})
test('preprocessor-sensitive code, raw strings and multiline comments fall back unchanged',()=>{
 for(const code of [
   '#define X 1\nint main(){return X;}',
   'int main(){return __LINE__;}',
   'auto raw = R"(a;{\n})";',
   'int main(){/* one\ntwo */return 0;}',
   '#include <iostream>\nint x=1+\\\n2;\n',
 ])assert.equal(formatSolution(code),code)
 const original='int main(){const char* s="a;{\\n}"; // } ;\nfor(int i=0;i<2;++i){int n=0;}}\n'
 const formatted=formatSolution(original)
 assert.ok(sameSolutionTokens(original,formatted))
 assert.ok(formatted.includes('"a;{\\n}"'))
 assert.ok(formatted.includes('// } ;'))
 assert.ok(!sameSolutionTokens('int a=0;','int a=1;'))
 assert.ok(!sameSolutionTokens('x++','x+ +'))
})
test('numbered line construction preserves every source byte in both views, including terminal newline and multiline tokens',()=>{
 for(const p of problems){
   const original=editorials[p.id].solution
   for(const code of [original,formatSolution(original)]){
     const lines=solutionLines(code)
     assert.equal(lines.length,code.split('\n').length,p.id)
     assert.equal(lines.map(line=>line.map(token=>token.text).join('')).join('\n'),code,p.id)
   }
 }
 const multiline='/* a\nb */\n\nR"(a\nb)"\n'
 assert.deepEqual(solutionLines(multiline).map(line=>line.map(t=>t.text).join('')),multiline.split('\n'))
 assert.equal(solutionLines(multiline)[1][0].kind,'comment')
})
test('the read-only code toolbar switches views, copies exact currently selected code and wraps without changing text',()=>{
 const solution=page.slice(page.indexOf('function SolutionContent('),page.indexOf('function LessonContents('))
 assert.match(solution,/view==='original'\?editorial.solution:formatted/)
 assert.match(solution,/navigator.clipboard.writeText\(text\)/)
 assert.match(solution,/aria-pressed=\{view==='original'\}/)
 assert.match(solution,/aria-pressed=\{view==='formatted'\}/)
 assert.match(solution,/aria-pressed=\{wrap\}/)
 assert.match(solution,/aria-hidden="true" className="lesson-line-number"/)
 assert.match(solution,/\{i<lines.length-1\?'\\n':''\}/)
 assert.doesNotMatch(solution,/dangerouslySetInnerHTML|contentEditable/)
 assert.match(css,/\.lesson-numbered-code\.is-wrapped \.lesson-line-text \{white-space:pre-wrap;overflow-wrap:anywhere\}/)
 assert.match(css,/\.lesson-line-number \{[^}]+user-select:none/)
 assert.match(css,/\.lesson-numbered-code \{[^}]+overflow:auto/)
 assert.match(css,/\.lesson-tabs \{gap:8px;[^}]+overflow-x:auto/)
})
