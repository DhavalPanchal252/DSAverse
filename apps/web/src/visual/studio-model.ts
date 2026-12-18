import { arrayInput, buildTrace, specs } from './engine.ts'
import type { Frame, Spec } from './engine.ts'

export const studioGroups = [
 ['sorting','Sorting'],['arrays','Array techniques'],['sliding-window','Sliding window'],['binary-search','Search'],['stack-queue','Stack & queue'],
 ['linked-lists','Linked lists'],['recursion','Recursion & backtracking'],['heaps','Heaps'],['binary-trees','Trees'],
 ['graphs','Graphs'],['dp','Dynamic programming'],
] as const
export const studioSpeeds = [{label:'0.5×',ms:1100},{label:'1×',ms:550},{label:'2×',ms:275},{label:'4×',ms:138}] as const
export const sortingSpecs=specs.filter(s=>s.topic==='sorting')
export type StudioState={draft:string;applied:string;step:number;speed:number}
export const initialStudioState=(input:string):StudioState=>({draft:input,applied:input,step:0,speed:550})
export const clampStep=(step:number,max:number)=>Math.max(0,Math.min(Math.trunc(step),max))
export function validStudioState(id:string,value:unknown):value is StudioState {
 if(!value||typeof value!=='object')return false
 const v=value as StudioState
 if(typeof v.draft!=='string'||v.draft.length>400||typeof v.applied!=='string'||v.applied.length>400||!Number.isSafeInteger(v.step)||v.step<0||!studioSpeeds.some(s=>s.ms===v.speed))return false
 try{
  const max=id==='battle'?Math.max(...sortingSpecs.map(s=>buildTrace(s.id,v.applied).frames.length-1)):buildTrace(id,v.applied).frames.length-1
  return v.step<=max
 }catch{return false}
}
export function selectStudioSpec(algorithm:string|null,topic:string|null):Spec {
 return specs.find(s=>s.id===algorithm)??specs.find(s=>s.topic===topic)??specs[0]
}
export function filterStudioSpecs(query:string):Spec[]{
 const term=query.trim().toLowerCase()
 return specs.filter(s=>`${s.name} ${s.topic} ${studioGroups.find(g=>g[0]===s.topic)?.[1]??''}`.toLowerCase().includes(term))
}
export const groupName=(topic:string)=>studioGroups.find(g=>g[0]===topic)?.[1]??topic
export function operationLabel(spec:Spec):string {
 if(spec.topic==='sorting'||['binary','two-pointers','sliding-max','min-heap'].includes(spec.id))return 'Comparisons'
 if(spec.id==='n-queens')return 'Squares tested'
 if(spec.id==='subset-sums')return 'Recursive calls'
 if(['knapsack','lcs'].includes(spec.id))return 'States evaluated'
 if(spec.topic==='graphs')return 'Vertices processed'
 if(spec.topic==='dp')return 'Recurrences'
 if(spec.topic==='binary-trees')return 'Nodes visited'
 if(spec.id==='factorial')return 'Calls'
 return 'Commands'
}
export const writeLabel=(spec:Spec)=>spec.topic==='sorting'?'Array writes':spec.id==='sliding-max'?'Deque/output writes':spec.id==='min-heap'?'Heap writes':spec.id==='subset-sums'?'Sums recorded':spec.id==='n-queens'?'State writes':spec.id==='two-pointers'?'Array writes':spec.topic==='dp'?'Table writes':'State writes'
export function framePhase(frame:Frame,step:number,max:number):string {
 if(frame.result!==undefined||step===max)return 'Complete'
 return step===0?'Ready':'In progress'
}
export type InputPreset={label:string;value:string}
const sortingPresets:InputPreset[]=[
 {label:'Nearly sorted',value:'1,2,4,3,5,6,7'},
 {label:'Reverse order',value:'8,7,6,5,4,3,2,1'},
 {label:'Duplicates',value:'4,2,4,1,2,4,1'},
 {label:'Signed values',value:'-5,8,0,-2,4,-9,1'},
]
const extra:Record<string,InputPreset[]>={
 'two-pointers':[{label:'No pair',value:'1,3,7,9;14'},{label:'Duplicate pair',value:'2,2,5,7;4'},{label:'Negative pair',value:'-9,-5,-2,0,6;-7'}],
 'sliding-max':[{label:'Equal maxima',value:'4,4,2,4,4;3'},{label:'All negative',value:'-8,-2,-5,-1,-7;2'},{label:'Whole array',value:'5,2,8,3;4'},{label:'Size one',value:'4,-1,4,0;1'}],
 'subset-sums':[{label:'Repeated values',value:'1,1,2'},{label:'Signed values',value:'-3,2,4'},{label:'Single element',value:'7'}],
 'n-queens':[{label:'No solution',value:'3'},{label:'Single queen',value:'1'},{label:'Six queens',value:'6'}],
 'min-heap':[{label:'Underflow',value:'-,+4,-,-'},{label:'Descending inserts',value:'+9,+8,+7,+6,+5'},{label:'Duplicates and negatives',value:'+-2,+3,+-2,+0,-,-'}],
 knapsack:[{label:'Zero capacity',value:'1,2;5,9;0'},{label:'No items fit',value:'4,5;9,12;2'},{label:'Negative value',value:'1,2,3;-5,4,6;3'}],
 lcs:[{label:'No shared characters',value:'ABC;xyz'},{label:'Repeated characters',value:'AABA;BAAA'},{label:'Empty first string',value:'-;ABC'},{label:'Longer strings',value:'ABCDABCD;BACDBACD'}],
 binary:[{label:'Target missing',value:'2,5,9,14,23,31,48;10'},{label:'First element',value:'2,5,9,14,23,31,48;2'},{label:'Duplicates',value:'1,2,2,2,5;2'}],
 stack:[{label:'Underflow',value:'-,+4,+7,-,-,-'},{label:'Push then pop',value:'+2,+9,+5,-,-,-'}],
 queue:[{label:'Underflow',value:'-,+4,+7,-,-,-'},{label:'Enqueue then dequeue',value:'+2,+9,+5,-,-,-'}],
 list:[{label:'Missing value',value:'+4,+7,+9,-8,+2'},{label:'Repeated values',value:'+4,+7,+4,-4,-7'}],
 factorial:[{label:'Base case',value:'0'},{label:'Deeper calls',value:'8'}],
 preorder:[{label:'Single node',value:'5'},{label:'Incomplete last level',value:'8,4,12,2,6'}],
 inorder:[{label:'Single node',value:'5'},{label:'Incomplete last level',value:'8,4,12,2,6'}],
 bfs:[{label:'Disconnected graph',value:'5;0-1,2-3;2'},{label:'Single vertex',value:'1;;0'}],
 dfs:[{label:'Disconnected graph',value:'5;0-1,2-3;2'},{label:'Single vertex',value:'1;;0'}],
 dijkstra:[{label:'Unreachable vertices',value:'5;0-1:2,1-2:3,3-4:1;0'},{label:'Zero weight',value:'3;0-1:0,1-2:2,0-2:6;0'}],
 fib:[{label:'Base case',value:'0'},{label:'Larger table',value:'20'}],
}
export function studioPresets(spec:Spec):InputPreset[]{
 return [{label:'Default example',value:spec.input},...(spec.topic==='sorting'?sortingPresets:extra[spec.id]??[])]
}
export function makeSortingInput(size=8,random=Math.random):string{
 const count=Math.max(2,Math.min(12,Math.floor(size)))
 return Array.from({length:count},()=>Math.floor(random()*99)+1).join(',')
}
export function compareSorting(raw:string){
 arrayInput(raw)
 return sortingSpecs.map(spec=>({spec,trace:buildTrace(spec.id,raw)}))
}
export function binaryInterval(frame:Frame,index:number):'excluded'|'candidate'{
 const {low,high}=frame.variables
 return typeof low==='number'&&typeof high==='number'&&(index<low||index>high)?'excluded':'candidate'
}
