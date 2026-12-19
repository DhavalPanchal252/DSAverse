import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {rememberEditor,prepareModel,modelPath,isView} from '../../apps/web/src/arena/editor-memory.ts'
import {navigationMemory} from '../../apps/web/src/navigation/session.ts'
import {sectionKeys} from '../../apps/web/src/arena/section-keys.ts'
import {isGuideTab} from '../../apps/web/src/arena/guide-tabs.ts'
import {submitBlock,submissionConsole,verdictTone} from '../../apps/web/src/arena/judge/presentation.ts'
import {createJudgeStore,emptyJudgeState} from '../../apps/web/src/arena/judge/store.ts'
import {statuses,statusLabels} from '../../apps/web/src/arena/judge/model.ts'
const root=new URL('../../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8')
const frames=new Map();let serial=0
globalThis.window=Object.assign(new EventTarget(),{setTimeout,clearTimeout,requestAnimationFrame:f=>{frames.set(++serial,f);return serial},cancelAnimationFrame:i=>frames.delete(i)})
function paint(n=1){for(let i=0;i<n;i++){const q=[...frames];frames.clear();for(const [,f] of q)f()}}
function fake({width=400,height=300,length=1000,code='x'}={}){
 const events={cursor:new Set(),scroll:new Set(),dispose:new Set()},dom=new EventTarget()
 let dead=false,disposed=false,view={start:0,end:0,top:0,left:0},dimensions={width,height}
 const emit=(type)=>{for(const f of [...events[type]])f()}
 const model={isDisposed:()=>disposed,getValue:()=>code,dispose:()=>{disposed=true},getPositionAt:n=>({lineNumber:1,column:Math.min(length,n)+1}),getOffsetAt:p=>p.column-1}
 const on=(key,f)=>{events[key].add(f);return {dispose:()=>events[key].delete(f)}}
 const editor={getModel:()=>{assert.ok(!dead);return model},getDomNode:()=>dom,
  getLayoutInfo:()=>({...dimensions}),getSelection:()=>({getSelectionStart:()=>({column:view.start+1}),getPosition:()=>({column:view.end+1})}),
  setSelection:s=>{view.start=s.selectionStartColumn-1;view.end=s.positionColumn-1;emit('cursor')},
  getScrollTop:()=>view.top,getScrollLeft:()=>view.left,getScrollWidth:()=>2000,getScrollHeight:()=>3000,
  setScrollPosition:p=>{view.top=dimensions.height?Math.min(3000-dimensions.height,p.scrollTop):0;view.left=dimensions.width?Math.min(2000-dimensions.width,p.scrollLeft):0;emit('scroll')},
  onDidChangeCursorSelection:f=>on('cursor',f),onDidScrollChange:f=>on('scroll',f),onDidDispose:f=>on('dispose',f)}
 return {editor,dom,model,layout:(w,h)=>{dimensions={width:w,height:h}},view:()=>({...view}),edit:v=>{view={...view,...v};emit('cursor');emit('scroll')},dispose:()=>{dead=true;emit('dispose')},subscriptions:()=>events.cursor.size+events.scroll.size}
}
const memory=navigationMemory(),key=i=>'arena:'+i+':editor-view',get=i=>memory.read(key(i),null,isView)
test('legacy saved cursor, backward selection and both scroll axes survive deferred Monaco layout',()=>{
 const id='gh:1|deferred',saved={start:43,end:17,top:1300,left:350}
 memory.write(key(id),saved)
 const a=fake({width:0,height:0});const save=rememberEditor(id,a.editor)
 paint(3);save();assert.deepEqual(get(id),saved)
 a.layout(500,400);paint(8);assert.deepEqual(a.view(),saved);assert.deepEqual(get(id),saved)
 a.dispose();assert.equal(a.subscriptions(),0);assert.equal(frames.size,0)
})
test('an immediate navigation or disposal flushes final captured state without reading destroyed Monaco',()=>{
 const id='gh:1|quick',a=fake(),save=rememberEditor(id,a.editor)
 a.edit({start:220,end:198,top:720,left:111});a.dispose();save()
 assert.deepEqual(get(id),{start:220,end:198,top:720,left:111})
})
test('user input interrupts late restoration and another account has independent view state',()=>{
 const id='gh:1|interaction',a=fake({width:0,height:0});memory.write(key(id),{start:413,end:420,top:1000,left:500})
 rememberEditor(id,a.editor);a.layout(400,300);a.dom.dispatchEvent(new Event('keydown'))
 a.edit({start:9,end:9,top:0,left:0});paint(30);a.dispose()
 assert.deepEqual(get(id),{start:9,end:9,top:0,left:0})
 const b=fake();rememberEditor('gh:2|interaction',b.editor);assert.deepEqual(b.view(),{start:0,end:0,top:0,left:0});b.dispose()
})
test('shorter saved document clamps old offsets and scroll without mutating source; stale cached model invalidates',()=>{
 const id='gh:1|short',a=fake({length:15,code:'short'})
 memory.write(key(id),{start:900,end:700,top:100000,left:100000})
 rememberEditor(id,a.editor);paint(8)
 assert.equal(a.view().start,15);assert.equal(a.view().end,15);assert.ok(a.view().top<100000&&a.view().left<100000)
 assert.equal(a.model.getValue(),'short');a.dispose()
 prepareModel(id,'external update');assert.equal(a.model.isDisposed(),true)
 assert.notEqual(modelPath('gh:1|short'),modelPath('gh:2|short'))
})
test('navigation before layout settles preserves original coordinates',()=>{
 const id='gh:1|hidden',a=fake({width:0,height:0}),v={start:15,end:13,top:550,left:120}
 memory.write(key(id),v);const save=rememberEditor(id,a.editor);paint(30);a.dispose();save()
 assert.deepEqual(get(id),v)
 for(const bad of [null,{}, {start:-1,end:1,top:0,left:0},{start:1,end:2,top:Infinity,left:0}])assert.equal(isView(bad),false)
})
test('native section buttons support ArrowLeft, ArrowRight, Home and End without swallowing modified keys',()=>{
 const clicks=[],buttons=[0,1,2].map(i=>({focus:()=>clicks.push('focus'+i),click:()=>clicks.push('click'+i)}))
 for(const [key,index,wanted] of [['ArrowRight',2,0],['ArrowLeft',0,2],['Home',2,0],['End',0,2]]){
  let prevented=false;sectionKeys({key,target:buttons[index],currentTarget:{querySelectorAll:()=>buttons},preventDefault:()=>{prevented=true}})
  assert.ok(prevented);assert.deepEqual(clicks.splice(0),['focus'+wanted,'click'+wanted])
 }
 sectionKeys({key:'ArrowRight',ctrlKey:true,target:buttons[0]});assert.deepEqual(clicks,[])
 for(const x of ['statement','hints','editorial'])assert.ok(isGuideTab(x));assert.equal(isGuideTab('solution'),false)
})
const user='gh:1',problem='array-sum',availability={enabled:true,ready:true,verification:'private-preview',problems:[{problemId:problem,version:'private-v1-'+'a'.repeat(24),totalCases:12}],limits:{sourceBytes:32768,activePerUser:3,history:500,perMinute:10,perDay:100}}
const row={id:'a',status:'accepted'}
const state={...emptyJudgeState,availability,availabilityState:'ready',historyState:'ready',rows:[row],selectedId:'a'}
const status=(patch={},u=user,ready=true)=>submissionConsole({...state,...patch},u,ready,problem)
test('console distinguishes actual verdicts from unavailable judge, stale history and account state',()=>{
 assert.equal(status().label,'Accepted');assert.equal(status().tone,'success')
 assert.equal(status({availability:{...availability,enabled:false,ready:false}}).label,'Judge disabled')
 assert.equal(status({historyState:'error'}).label,'Last known: Accepted')
 assert.equal(status({availabilityState:'error'}).label,'Judge unavailable')
 assert.equal(status({},null).label,'Sign in to submit')
 assert.equal(status({},user,false).label,'Session unavailable')
 assert.equal(status({availability:{...availability,ready:false}}).label,'Runner offline')
 assert.equal(status({availability:{...availability,problems:[]}}).label,'Not enrolled')
})
test('operation and recovery status do not masquerade as a previous success; all verdicts use valid tones',()=>{
 for(const [op,label] of [['submit','Sending submission…'],['retry','Sending submission…'],['cancel','Cancelling…'],['more','Loading older attempts…']])assert.deepEqual(status({operation:op}),{label,tone:'busy'})
 assert.equal(status({pending:[{}]}).label,'Recovery pending')
 for(const v of statuses){assert.ok(statusLabels[v]);assert.ok(['success','error','busy','neutral'].includes(verdictTone(v)))}
 assert.equal(verdictTone('judge-error'),'neutral');assert.equal(verdictTone('cancelled'),'neutral')
 assert.equal(submitBlock(state,user,true,problem,'int main(){}',false),null)
 assert.ok(submitBlock({...state,pending:[{}]},user,true,problem,'code',false))
})
test('refresh flag is truthful and stale cancelled reads cannot clear a newer read',async()=>{
 const reads=[],client={availability:()=>new Promise(resolve=>reads.push(resolve)),history:async()=>({submissions:[],next:null})}
 const store=createJudgeStore({user,problem,client,storage:{read:()=>({items:[]})}})
 store.start();assert.ok(store.getSnapshot().refreshing)
 store.stop();assert.equal(store.getSnapshot().refreshing,false)
 store.start();assert.ok(store.getSnapshot().refreshing)
 reads[0](availability);await new Promise(r=>setImmediate(r));assert.equal(store.getSnapshot().refreshing,true)
 reads[1](availability);await new Promise(r=>setImmediate(r));assert.equal(store.getSnapshot().refreshing,false);assert.equal(store.getSnapshot().availabilityState,'ready')
 store.stop()
})
test('guide scroll is separated by tab, legacy migration vertical-only, code remains keyboard-scrollable',()=>{
 const arena=read('apps/web/src/arena/CodingArena.tsx'),guide=read('apps/web/src/arena/ProblemGuide.tsx'),css=read('apps/web/src/arena/problem-guide.css'),scroll=read('apps/web/src/navigation/ScrollMemory.tsx')
 assert.match(arena,/guideTab/);assert.match(arena,/verticalOnly/);assert.match(arena,/legacyMemoryKey/)
 assert.match(scroll,/verticalOnly\?\{x:0,y:stored.y\}/)
 assert.match(guide,/className="guide-code" tabIndex=\{0\}/);assert.match(css,/grid-template-columns:minmax\(0,1fr\)/)
 assert.match(css,/\.guide-code \{white-space:pre/)
})
test('submission snapshots have scoped remembered disclosures, reachable history, and keyboard-focusable source',()=>{
 const panel=read('apps/web/src/arena/judge/SubmissionPanel.tsx')
 assert.match(panel,/memoryKey=.*storageId.*source:.*detail.id/);assert.match(panel,/memoryKey=.*storageId.*recovery:/)
 assert.match(panel,/tabIndex=\{0\} aria-label="Submitted C\+\+ source"/)
 assert.match(panel,/onClick=\{onLocalHistory\}/);assert.match(panel,/aria-busy=\{state.refreshing\}/)
})
