import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MAX_SOURCE,MAX_INPUT,MAX_OUTPUT,jobValidationError} from '../../apps/web/src/arena/protocol.ts'
import {problems,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
import {
 MAX_CASES,MAX_HISTORY,MAX_HISTORY_CHARS,activeCase,addCase,boundedHistory,caseStatus,casesForRun,clearHistory,createJob,draftKey,editCase,historySnapshot,initialCases,isCaseState,isEditorSettings,isHistoryRecord,isLayout,newRun,putResult,readCases,readDraft,readHistory,recordHistory,removeCase,runSummary,validateRun,verdictFor,writeCases,writeDraft,
} from '../../apps/web/src/arena/arena-model.ts'
class MemoryStorage{
 data=new Map();fail=false
 getItem(key){if(this.fail)throw Error('Storage blocked');return this.data.get(key)??null}
 setItem(key,value){if(this.fail)throw Error('Quota exceeded');this.data.set(key,String(value))}
 removeItem(key){if(this.fail)throw Error('Storage blocked');this.data.delete(key)}
}
const problem=problems.find(p=>p.id==='array-sum')
const source='int main() { return 0; }'
const exe=(stdout='15',stderr='',exitCode=0,error=undefined)=>({stdout,stderr,exitCode,error,ms:1})
const finished=(id='r1',time=10,kind='samples')=>{const run=newRun(id,time,kind,source,casesForRun(kind,initialCases(problem),problem));return {...putResult(run,0,exe(),problem.id),status:'finished'}}
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
test('existing legacy draft survives unchanged, including empty code, across workspaces',()=>{
 const s=new MemoryStorage();s.setItem(draftKey('array-sum'),'my legacy code')
 assert.deepEqual(readDraft(s,'array-sum',source),{code:'my legacy code',saved:true})
 assert.deepEqual(readDraft(s,'binary-search',source),{code:source,saved:true})
 assert.equal(writeDraft(s,'array-sum',''),true);assert.equal(readDraft(s,'array-sum',source).code,'')
 s.fail=true;assert.equal(writeDraft(s,'array-sum','unsaved'),false);assert.equal(readDraft(s,'array-sum',source).saved,false)
 assert.equal(writeDraft(undefined,'array-sum','x'),false)
})
test('multiple named cases are bounded, isolated, immutable, and expected empty output is explicit',()=>{
 let state=initialCases(problem);assert.equal(activeCase(state).expected,problem.samples[0].expected)
 const first=state;state=editCase(state,state.active,{input:'abc',expected:''})
 assert.notEqual(state.cases[0],first.cases[0]);assert.equal(first.cases[0].input,problem.samples[0].input)
 for(let i=2;i<=MAX_CASES;i++)state=addCase(state,'c'+i)
 assert.equal(state.cases.length,10);assert.equal(addCase(state,'overflow'),state)
 assert.equal(activeCase(state).id,'c10');state=removeCase(state,'c10');assert.equal(activeCase(state).id,'c9')
 while(state.cases.length>1)state=removeCase(state,state.active)
 assert.equal(removeCase(state,state.active),state);assert.ok(isCaseState(state))
 const s=new MemoryStorage();assert.ok(writeCases(s,'a',state));assert.deepEqual(readCases(s,'a',first).value,state);assert.deepEqual(readCases(s,'b',first).value,first)
 assert.equal(writeCases(s,'a',{...state,active:'missing'}),false)
 s.fail=true;assert.equal(writeCases(s,'a',state),false)
})
test('custom/suite/samples run exact independent snapshots and preserve matching output contracts',()=>{
 const state=addCase(initialCases(problem),'custom2');const edited=editCase(state,'custom2',{input:'4 3',expected:'7'})
 assert.equal(casesForRun('custom',edited,problem).length,1)
 assert.equal(casesForRun('custom-all',edited,problem).length,2)
 const samples=casesForRun('samples',edited,problem)
 assert.deepEqual(samples.map(s=>s.input),problem.samples.map(s=>s.input))
 assert.notEqual(samples[0],problem.samples[0]);assert.deepEqual(createJob(source,samples),{source,inputs:problem.samples.map(s=>s.input)})
 const run=newRun('a',1,'custom-all',source,casesForRun('custom-all',edited,problem))
 edited.cases[1].input='changed'
 assert.equal(run.cases[1].input,'4 3')
 assert.equal(validateRun(source,run.cases),null)
 assert.equal(validateRun('',run.cases),jobValidationError(createJob('',run.cases)))
 assert.match(validateRun(source,[{...run.cases[0],input:'😀'.repeat(MAX_INPUT)}]),/16 KiB/)
 assert.match(validateRun('x'.repeat(MAX_SOURCE+1),run.cases),/64 KiB/)
})
test('verdict distinguishes wrong output, runtime errors, unchecked, empty expected and exact pattern whitespace',()=>{
 assert.equal(verdictFor(exe('15\n'),'15',problem.id),'passed')
 assert.equal(verdictFor(exe('999'),'15',problem.id),'wrong')
 assert.equal(verdictFor(exe('15','',1),'15',problem.id),'runtime-error')
 assert.equal(verdictFor(exe('yes','',0,'Output limit exceeded'),null),'runtime-error')
 assert.equal(verdictFor(exe('', '', null),null),'runtime-error')
 assert.equal(verdictFor(exe('anything'),null),'completed')
 assert.equal(verdictFor(exe(''),'','array-sum'),'passed')
 assert.equal(verdictFor(exe(''),'0','array-sum'),'wrong')
 const pattern=problems.find(p=>p.id==='cpp-basics-09');assert.ok(pattern)
 const actual='* *\n * *',expected='* *\n* *'
 assert.equal(verdictFor(exe(actual),expected,pattern.id),matchesProblemOutput(actual,expected,pattern.id)?'passed':'wrong')
 assert.equal(verdictFor(exe(actual),expected,pattern.id),'wrong')
})
test('partial results, cancellation, timeout, compile error and successful suites remain distinguishable',()=>{
 let run=newRun('r',1,'samples',source,casesForRun('samples',initialCases(problem),problem))
 assert.equal(runSummary(run).status,'Compiling…')
 run={...run,status:'running',active:0};assert.equal(caseStatus(run,0),'Running');assert.equal(caseStatus(run,1),'Pending')
 const done=putResult(run,0,exe(problem.samples[0].expected),problem.id)
 assert.equal(run.results[0],null);assert.equal(caseStatus(done,0),'Passed')
 assert.equal(putResult(done,99,exe(),problem.id),done)
 assert.equal(caseStatus({...done,status:'timed-out',active:1},1),'Timed out')
 assert.equal(caseStatus({...done,status:'cancelled',active:1},1),'Cancelled')
 assert.equal(runSummary({...run,status:'compile-error'}).status,'Compilation error')
 assert.equal(runSummary({...done,status:'finished'}).status,'Incomplete')
 for(let i=0;i<run.cases.length;i++)run=putResult(run,i,exe(run.cases[i].expected),problem.id)
 run={...run,status:'finished'};assert.equal(runSummary(run).passed,3);assert.equal(runSummary(run).success,true)
 const wrong=putResult(run,1,exe('WRONG'),problem.id);assert.equal(runSummary(wrong).status,'Wrong output')
 assert.equal(runSummary({...wrong,status:'cancelled'}).status,'Cancelled')
})
test('history is per-workspace, bounded, retains actual verdict when output is clipped, and survives denied storage',()=>{
 const s=new MemoryStorage()
 let history=[]
 for(let i=0;i<MAX_HISTORY+3;i++){const saved=recordHistory(s,'p',finished('r'+i,i+1),history);assert.ok(saved.saved);history=saved.value}
 assert.equal(history.length,MAX_HISTORY);assert.equal(history[0].id,'r12')
 assert.deepEqual(readHistory(s,'p').value,JSON.parse(JSON.stringify(history)));assert.equal(readHistory(s,'q').value.length,0)
 const text='x'.repeat(MAX_OUTPUT)
 const full={...putResult(newRun('large',100,'custom',source,[{id:'case',name:'One',input:'',expected:text}]),0,exe(text),'array-sum'),status:'finished'}
 assert.equal(full.results[0].verdict,'passed')
 const preview=historySnapshot(full);assert.equal(preview.results[0].verdict,'passed');assert.ok(preview.results[0].preview);assert.equal(preview.results[0].execution.stdout.length,8192);assert.equal(preview.cases[0].expected,text);assert.equal(preview.source,source)
 assert.ok(isHistoryRecord(preview));assert.ok(!isHistoryRecord({...preview,status:'running'}))
 assert.ok(JSON.stringify(boundedHistory(Array.from({length:10},(_,i)=>({...preview,id:String(i)})))).length<=MAX_HISTORY_CHARS)
 s.fail=true;const denied=recordHistory(s,'p',finished('denied',200),history);assert.equal(denied.saved,false);assert.equal(denied.value[0].id,'denied');assert.equal(clearHistory(s,'p'),false)
 s.fail=false;assert.equal(clearHistory(s,'p'),true);assert.equal(readHistory(s,'p').value.length,0)
})
test('corrupt storage is rejected safely; alternate-tab history is merged and layout settings validated',()=>{
 const s=new MemoryStorage();s.setItem('dsaverse-arena-v2:p:history','{garbage');assert.equal(readHistory(s,'p').saved,false)
 s.setItem('dsaverse-arena-v2:p:cases',JSON.stringify({cases:[],active:'x'}));assert.equal(readCases(s,'p',initialCases()).saved,false)
 assert.ok(recordHistory(s,'p',finished('a',1),[]).saved)
 const b=recordHistory(s,'p',finished('b',2),[]);assert.deepEqual(b.value.map(r=>r.id),['b','a'])
 assert.ok(isLayout({left:34,editor:59,focus:true}));assert.equal(isLayout({left:100,editor:59,focus:true}),false)
 assert.ok(isEditorSettings({fontSize:16,wrap:true}));assert.equal(isEditorSettings({fontSize:99,wrap:true}),false)
})
test('UI preserves worker isolation, limits, explicit run modes, accessible controls and local persistence',()=>{
 const ui=read('apps/web/src/arena/CodingArena.tsx'),panels=read('apps/web/src/arena/ArenaPanels.tsx'),css=read('apps/web/src/arena/arena.css')
 const runner=read('apps/web/src/arena/arena-runner.ts').replace(/\s+/g,''),runtime=read('apps/web/src/arena/arena-runtime.ts')
 assert.ok(runner.includes('jobValidationError(job)')&&runner.indexOf('jobValidationError(job)')<runner.indexOf('makeWorker(workspace)'))
 for(const token of ['old?.terminate()','RUN_TIMEOUT','COMPILE_TIMEOUT'])assert.ok(runner.includes(token),token)
 for(const token of ['new Worker(', 'recordHistory','pagehide'])assert.ok(runtime.includes(token),token)
 for(const token of ["run('custom')","run('custom-all')","run('samples')",'useSessionState','CtrlCmd','ariaLabel:','draft.saved'])assert.ok(ui.includes(token),token)
 for(const token of ['Load public sample into selected case','Add test case','Check expected output','Input snapshot','Actual output','Expected output','Restore code','Local run history','Find practice problem'])assert.ok(panels.includes(token),token)
 assert.match(css,/overflow:auto/);assert.match(css,/max-width:900px/)
 assert.match(read('apps/web/src/arena/compiler.worker.ts'),/jobValidationError\(job\)/)
})
