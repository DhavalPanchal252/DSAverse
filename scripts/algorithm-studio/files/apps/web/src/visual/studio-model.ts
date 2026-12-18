import { arrayInput, buildTrace, specs } from './engine.ts'
import type { Frame, Spec } from './engine.ts'

export const studioGroups = [
 ['sorting','Sorting'],['binary-search','Search'],['stack-queue','Stack & queue'],
 ['linked-lists','Linked lists'],['recursion','Recursion'],['binary-trees','Trees'],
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
 if(spec.topic==='sorting'||spec.id==='binary')return 'Comparisons'
 if(spec.topic==='graphs')return 'Vertices processed'
 if(spec.topic==='dp')return 'Recurrences'
 if(spec.topic==='binary-trees')return 'Nodes visited'
 if(spec.id==='factorial')return 'Calls'
 return 'Commands'
}
export const writeLabel=(spec:Spec)=>spec.topic==='sorting'?'Array writes':'State writes'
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
