import type { SheetModule } from './model'
export const lessonTabs=['statement','hints','editorial','solution'] as const
export type LessonTab=typeof lessonTabs[number]
export function parseLessonTab(value:string|null):LessonTab {
 return value==='hints'||value==='editorial'||value==='solution'?value:'statement'
}
// Same numeric source-path ordering as the Roadmap catalog. Curated rows
// retain source keys even before the catalog loads or if its request fails.
const lessonOrder=new Intl.Collator('en',{numeric:true,sensitivity:'base'})
export function lessonNavigation(sheet:SheetModule[],problemId:string){
 const entry=sheet.find(m=>m.rows.some(r=>r.problemId===problemId))
 const lessons=(entry?.rows.filter(r=>r.problemId!==null)??[]).sort((a,b)=>{
   const aSource=a.key.startsWith('source:'),bSource=b.key.startsWith('source:')
   if(aSource&&bSource)return lessonOrder.compare(a.key.slice(7),b.key.slice(7))
   if(aSource!==bSource)return aSource?-1:1
   return 0
 })
 const index=lessons.findIndex(r=>r.problemId===problemId)
 return {
   row:index>=0?lessons[index]:undefined,
   position:index>=0?index+1:0,total:lessons.length,
   previous:index>0?lessons[index-1]:undefined,
   next:index>=0?lessons[index+1]:undefined,
 }
}
export function adjacentLessonTab(tab:LessonTab,key:string):LessonTab|null {
 const index=lessonTabs.indexOf(tab)
 if(key==='Home')return lessonTabs[0]
 if(key==='End')return lessonTabs[lessonTabs.length-1]
 if(key==='ArrowLeft')return lessonTabs[(index+lessonTabs.length-1)%lessonTabs.length]
 if(key==='ArrowRight')return lessonTabs[(index+1)%lessonTabs.length]
 return null
}

type TokenKind='plain'|'keyword'|'type'|'literal'|'comment'|'directive'|'number'|'string'
export type CppToken={kind:TokenKind;text:string}
const keywords=new Set('alignas alignof asm auto break case catch class concept const constexpr consteval constinit const_cast continue co_await co_return co_yield decltype default delete do dynamic_cast else enum explicit export extern for friend goto if inline mutable namespace new noexcept operator override private protected public register reinterpret_cast requires return sizeof static static_assert static_cast struct switch template this thread_local throw try typedef typeid typename union using virtual volatile while final'.split(' '))
const types=new Set('bool char char8_t char16_t char32_t double float int long short signed unsigned void wchar_t size_t string vector array pair tuple map unordered_map set unordered_set multiset unordered_multiset stack queue deque priority_queue list forward_list bitset function optional'.split(' '))
/** Non-destructive, dependency-free lexical coloring. It does not parse or modify C++. */
export function tokenizeCpp(source:string):CppToken[]{
 const pattern=/(?<comment>\/\/[^\r\n]*|\/\*[\s\S]*?(?:\*\/|$))|(?<raw>(?:u8|u|U|L)?R"(?<delim>[^\s()\\"]{0,16})\([\s\S]*?\)\k<delim>")|(?<string>(?:u8|u|U|L)?"(?:\\[\s\S]|[^"\\\r\n])*"|(?:u8|u|U|L)?'(?:\\[\s\S]|[^'\\\r\n])*')|(?<directive>#[ \t]*[A-Za-z_]\w*)|(?<number>0[xX][0-9A-Fa-f']+(?:\.[0-9A-Fa-f']*)?(?:[pP][+-]?[0-9']+)?[uUlLfF]*|0[bB][01']+[uUlL]*|(?:[0-9][0-9']*(?:\.[0-9']*)?|\.[0-9][0-9']*)(?:[eE][+-]?[0-9']+)?[uUlLfF]*)|(?<word>[A-Za-z_]\w*)|(?<plain>[\s\S])/g
 const tokens:CppToken[]=[]
 for(const match of source.matchAll(pattern)){
   const text=match[0],g=match.groups
   let kind:TokenKind='plain'
   if(g?.comment!==undefined)kind='comment'
   else if(g?.raw!==undefined||g?.string!==undefined)kind='string'
   else if(g?.directive!==undefined)kind='directive'
   else if(g?.number!==undefined)kind='number'
   else if(g?.word!==undefined){
     if(keywords.has(text))kind='keyword'
     else if(types.has(text))kind='type'
     else if(text==='true'||text==='false'||text==='nullptr'||text==='NULL')kind='literal'
   }
   const last=tokens[tokens.length-1]
   if(last?.kind===kind)last.text+=text
   else tokens.push({kind,text})
 }
 return tokens
}
