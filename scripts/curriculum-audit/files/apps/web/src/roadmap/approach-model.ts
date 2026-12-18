import type { Editorial } from '../arena/problems'
import { reviewedApproaches } from './reviewed-approaches'
export const sourceCommit='009e6e3b07aae942da0d1e125a3a70ccf652648f'
export type SourceRange={name:string;start:number;end:number}
export type ReviewedApproach={
 id:string;name:string;sourceName:string;start:number;end:number;time:string;space:string;idea:string;timeWhy:string;spaceWhy:string;note:string;steps?:string[];editorialIndex?:number;helpers?:SourceRange[];relatedUtilities?:SourceRange[];sourceKind?:'definition'|'structure'|'demo'|'program';memberOperations?:SourceRange[];relatedOnly?:boolean
}
export type ApproachOption={
 id:string;name:string;idea:string;steps:string[];time:string;space:string;source?:ReviewedApproach
}
export type OriginalSource={path:string;sha:string;code:string;functions:SourceRange[]}
// These are audited source exceptions, not selectable original implementations.
export type ExceptionalSourceAudit={
 kind:'no-source'|'empty'|'comment-only';path:string|null;sha:string|null;title:string;detail:string
}
export const exceptionalSourceAudits:Readonly<Record<string,ExceptionalSourceAudit>>={
 'array-sum':{
  kind:'no-source',path:null,sha:null,title:'Independent Practice lesson',
  detail:'This lesson has no pinned GitHub source path. The single-pass reference streams values into a running total; it is authored for Practice, not an original repository implementation.'
 },
 'arrays-recursive-bubble-review':{
  kind:'empty',path:'07_Arrays/6_bubble_recursion.cpp',sha:'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391',title:'Original source is empty',
  detail:'The pinned file has zero bytes. This is an independent recursive bubble-sort review of the Sorting module: the reference bubbles a maximum to the right, recurses on a shorter prefix and stops early when no swaps occur.'
 },
 'bs-insert-position':{
  kind:'comment-only',path:'08_Binary_Search/4_searchInsertPosition.cpp',sha:'40383455ccc992dc29c5eb4d4ca7f8682fde9fc6',title:'Original contains comments only',
  detail:'The original describes searching a distinct sorted array and refers to lower_bound without implementing it. The independent Practice reference finds the first index with value >= k, including duplicates, empty arrays and the past-the-end index n.'
 },
 'bs-gas-stations':{
  kind:'comment-only',path:'08_Binary_Search/25_minimizeMaxDistancetoGasStation.cpp',sha:'cd2caf2ff36e99c78751ddeb3c1c140dd2f99b69',title:'Original contains comments only',
  detail:'The pinned comment records a topic still to learn. The independent Practice reference searches integer millionths for the first feasible maximum gap, rounding upward to exactly six decimal places, not to the nearest decimal.'
 }
}
export function exceptionalSourceAudit(id:string):ExceptionalSourceAudit|undefined{
 return Object.hasOwn(exceptionalSourceAudits,id)?exceptionalSourceAudits[id]:undefined
}
export function lessonApproaches(id:string,editorial:Editorial):ApproachOption[]{
 const reviewed=reviewedApproaches[id]??[]
 // Retain unmatched authored methods, including methods not implemented in the original source.
 const existing=editorial.approaches.flatMap((a,i)=>reviewed.some(r=>r.editorialIndex===i)?[]:[{...a,id:'editorial-'+(i+1)}])
 const mapped=reviewed.map(r=>({id:r.id,name:r.name,idea:r.idea,steps:r.steps??(r.editorialIndex===undefined?[]:editorial.approaches[r.editorialIndex]?.steps??[]),time:r.time,space:r.space,source:r}))
 // An authored baseline (e.g. plain recursion) still belongs before its reviewed DP refinements.
 const baseline=existing.filter(a=>a.id==='editorial-1'&&reviewed.length>0&&/recursion|cancellation/i.test(a.name))
 const relevant=mapped.filter(a=>!a.source.relatedOnly)
 const related=mapped.filter(a=>a.source.relatedOnly)
 // Files that only contain a related algorithm must not hide the actual lesson.
 if(related.length&&!relevant.length){
  const reference=existing.find(a=>a.name==='Reference approach')
  return [...(reference?[reference]:[]),...existing.filter(a=>a!==reference),...related]
 }
 return [...baseline,...relevant,...existing.filter(a=>!baseline.includes(a)),...related]
}
export function selectedApproach(options:ApproachOption[],id:string|null):ApproachOption|undefined{
 const exact=options.find(a=>a.id===id)
 if(exact)return exact
 // Preserve deep links to authored methods that now have a reviewed source mapping.
 const legacy=id?.match(/^editorial-([1-9]\d*)$/)
 if(legacy){const mapped=options.find(a=>a.source?.editorialIndex===Number(legacy[1])-1);if(mapped)return mapped}
 return options[0]
}
export function defaultCodeMode(sourcePath:string|null,approach:ApproachOption|undefined,options:ApproachOption[]):'source'|'reference'{
 // Only a selected, reviewed original implementation opens in source mode.
 // Independent methods and the four audited source exceptions open the Practice reference.
 if(!sourcePath||!approach?.source)return 'reference'
 return options.some(option=>option.id===approach.id&&option.source===approach.source)?'source':'reference'
}
// Helper ranges are separate from the primary excerpt so that unrelated variants
// between a helper and selected implementation are never included in "matched".
function matchingSourceSelections(original:OriginalSource|undefined,ranges:SourceRange[]|undefined):{fn:SourceRange;index:number}[]{
 if(!original||!ranges?.length)return []
 return original.functions.flatMap((fn,index)=>ranges.some(h=>h.name===fn.name&&h.start===fn.start&&h.end===fn.end)?[{fn,index}]:[])
}
export function sharedHelperSelections(original:OriginalSource|undefined,approach:ReviewedApproach|undefined):{fn:SourceRange;index:number}[]{
 return matchingSourceSelections(original,approach?.helpers)
}
export function relatedUtilitySelections(original:OriginalSource|undefined,approach:ReviewedApproach|undefined):{fn:SourceRange;index:number}[]{
 return matchingSourceSelections(original,approach?.relatedUtilities)
}
export function memberOperationSelections(original:OriginalSource|undefined,approach:ReviewedApproach|undefined):{fn:SourceRange;index:number}[]{
 return matchingSourceSelections(original,approach?.memberOperations)
}
export function isCommentOnlySource(code:string):boolean{
 return code.trim().length>0&&/^(?:\s|\/\/[^\r\n]*|\/\*[\s\S]*?\*\/)*$/.test(code)
}
export function sourceLines(code:string,start:number,end:number):string{
 const lines=code.split('\n')
 if(!Number.isInteger(start)||!Number.isInteger(end)||start<1||end<start||end>lines.length)throw Error('Invalid source range')
 return lines.slice(start-1,end).join('\n')+(end<lines.length?'\n':'')
}
export function sourceUrl(path:string,range?:Pick<SourceRange,'start'|'end'>):string{
 return 'https://github.com/DhavalPanchal252/DSA-CPP/blob/'+sourceCommit+'/'+path.split('/').map(encodeURIComponent).join('/')+(range?'#L'+range.start+'-L'+range.end:'')
}
function object(v:unknown):v is Record<string,unknown>{return typeof v==='object'&&v!==null&&!Array.isArray(v)}
function validRange(v:unknown,lines:number):v is SourceRange{
 return object(v)&&typeof v.name==='string'&&typeof v.start==='number'&&typeof v.end==='number'&&Number.isInteger(v.start)&&Number.isInteger(v.end)&&v.start>=1&&v.end>=v.start&&v.end<=lines
}
export function parseOriginal(bundle:unknown,id:string,path:string):OriginalSource{
 if(!object(bundle)||bundle.version!==1||bundle.commit!==sourceCommit||!object(bundle.files)||!Object.hasOwn(bundle.files,id))throw Error('Pinned source not available')
 const record=bundle.files[id]
 if(!object(record)||record.path!==path||typeof record.sha!=='string'||!/^[a-f0-9]{40}$/.test(record.sha)||typeof record.code!=='string'||!Array.isArray(record.functions))throw Error('Pinned source does not match lesson')
 const lines=record.code.split('\n').length
 if(!record.functions.every(r=>validRange(r,lines)))throw Error('Invalid source ranges')
 return {path,sha:record.sha,code:record.code,functions:record.functions}
}
