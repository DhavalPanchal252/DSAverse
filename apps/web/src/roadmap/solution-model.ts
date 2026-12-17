import { tokenizeCpp } from './lesson-model'
import type { CppToken } from './lesson-model'

type Lexeme={kind:string;text:string}
/**
 * Conservative whitespace-only presentation formatter for the curated C++ corpus.
 * No AST rewriting, include sorting, synthesized braces, or changed literals.
 * Preserve the original if a lexically sensitive or unsupported construct is found.
 */
function lex(source:string):Lexeme[]{
 const pattern=/(?<comment>\/\/[^\r\n]*|\/\*[\s\S]*?(?:\*\/|$))|(?<raw>(?:u8|u|U|L)?R"(?<delim>[^\s()\\"]{0,16})\([\s\S]*?\)\k<delim>")|(?<string>(?:u8|u|U|L)?"(?:\\[\s\S]|[^"\\\r\n])*"|(?:u8|u|U|L)?'(?:\\[\s\S]|[^'\\\r\n])*')|(?<directive>#[^\r\n]*)|(?<space>\s+)|(?<number>(?:[0-9]|\.[0-9])(?:[eEpP][+-]|[A-Za-z0-9_.'\u00a0])*)|(?<word>[A-Za-z_]\w*)|(?<operator><=>|>>=|<<=|->\*|\.\.\.|::|->|\.\*|\+\+|--|&&|\|\||==|!=|<=|>=|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|<<|>>|##|<:|:>|<%|%>|%:)|(?<other>[\s\S])/g
 return Array.from(source.matchAll(pattern),m=>({kind:Object.keys(m.groups??{}).find(k=>k!=='delim'&&m.groups?.[k]!==undefined)??'other',text:m[0]}))
}
const significant=(tokens:Lexeme[])=>tokens.filter(t=>t.kind!=='space')
export function sameSolutionTokens(a:string,b:string):boolean{
 const x=significant(lex(a)),y=significant(lex(b))
 return x.length===y.length&&x.every((t,i)=>t.kind===y[i].kind&&t.text===y[i].text)
}
const control=new Set(['if','for','while','switch','catch'])
const spaced=new Set(['=','==','!=','<=','>=','+=','-=','*=','/=','%=','|=','&=','^=','<<=','>>=','&&','||','<=>'])
const closeJoin=new Set([';',',',')',']','else','catch','while'])
export function formatSolution(source:string):string{
 if(!source)return source
 // Line continuations, non-include preprocessor directives, location-dependent
 // macros and alternative punctuators require a real C++ formatter: keep original.
 if(/\\\r?\n|\b(?:__LINE__|__FILE__|__COUNTER__|#line)\b/.test(source))return source
 const lexemes=lex(source),tokens=significant(lexemes)
 if(tokens.some(t=>(t.kind==='directive'&&!/^#[ \t]*include\b/.test(t.text))||
   t.kind==='raw'||(t.kind==='comment'&&t.text.includes('\n'))||
   ['<:',':>','<%','%>','%:','##'].includes(t.text)))return source
 let output='',pending='',lineStart=true,depth=0,paren=0,bracket=0
 let previous:Lexeme|undefined,prevPrev:Lexeme|undefined
 const braces:{block:boolean;paren:number}[]=[]
 const currentBlock=()=>[...braces].reverse().find(b=>b.block)
 let statementWords:string[]=[]
 const newline=(count=1)=>{
   output=output.replace(/[ \t]+$/,'')
   if(!output)return
   const n=output.match(/\n*$/)?.[0].length??0
   if(n<count)output+='\n'.repeat(count-n)
   lineStart=true
 }
 const write=(text:string)=>{
   if(lineStart){output+='    '.repeat(Math.max(0,depth));lineStart=false}
   output+=text
 }
 let i=0
 for(const token of lexemes){
   if(token.kind==='space'){pending+=token.text;continue}
   const v=token.text,p=previous?.text??'',next=tokens[i+1]?.text??''
   i++
   if(pending.includes('\n'))newline(pending.match(/\n/g)!.length>1?2:1)
   const hadSpace=/[ \t]/.test(pending)&&!pending.includes('\n')
   pending=''
   if(token.kind==='directive'){
     newline();write(v);newline();statementWords=[];prevPrev=previous;previous=token;continue
   }
   if(token.kind==='comment'){
     if(!lineStart&&(hadSpace||p))output+=' '
     write(v)
     if(v.startsWith('//'))newline()
     prevPrev=previous;previous=token;continue
   }
   // Only transform punctuation that is not part of a protected literal.
   const punct=token.kind==='operator'||token.kind==='other'
   if(punct&&v==='}'){
     const brace=braces.pop()
     if(!brace)return source
     if(brace.block){depth--;if(p!=='{')newline();write(v)
       if(!closeJoin.has(next))newline()
       statementWords=[]
     }else{if(hadSpace&&!lineStart&&p!=='{')output+=' ';write(v)}
   }else if(punct&&v==='{'){
     // Block bodies, not braced initializers (including return {x,y}).
     const block=p===')'||['else','do','try'].includes(p)||!p||
       statementWords.some(w=>['struct','class','union','namespace','enum'].includes(w))||
       (p===']'&&statementWords.includes('='))
     if(!lineStart&&(hadSpace||(block&&p!== '{')))output+=' '
     write(v);braces.push({block,paren});if(block){depth++;if(next!=='}')newline();statementWords=[]}
   }else{
     const previousIsPunctuation=previous?.kind==='operator'||previous?.kind==='other'
     const afterBinary=(previousIsPunctuation&&(p==='+'||p==='-')&&prevPrev!==undefined&&
         (['word','number'].includes(prevPrev.kind)||[')',']'].includes(prevPrev.text)))
     const beforeBinary=punct&&(v==='+'||v==='-')&&previous!==undefined&&
       (['word','number'].includes(previous.kind)||[')',']'].includes(p))&&
       !['return','case','throw','co_return'].includes(p)
     // Add spaces around common unambiguous operators. Existing intra-line
     // separators are retained; the lexical equality guard also prevents merging.
     if(!lineStart&&(hadSpace||(punct&&spaced.has(v))||
       (previousIsPunctuation&&spaced.has(p))||
       (punct&&v==='('&&control.has(p))||
       (previousIsPunctuation&&p===','&&v!==')'&&v!==']'&&v!=='}')||
       (previousIsPunctuation&&p===';'&&v!==')'&&v!=='}')||
       (previousIsPunctuation&&p==='}'&&['else','catch','while'].includes(v))||
       beforeBinary||afterBinary))output+=' '
     write(v)
     if(punct&&v==='(')paren++
     if(punct&&v===')')paren--
     if(punct&&v==='[')bracket++
     if(punct&&v===']')bracket--
     if(punct&&v===';'&&paren===(currentBlock()?.paren??0)&&bracket===0){newline();statementWords=[]}
     else if(token.kind==='word'||punct)statementWords.push(v)
   }
   prevPrev=previous;previous=token
 }
 if(braces.length||paren!==0||bracket!==0)return source
 const formatted=output.replace(/[ \t\n]+$/,'')+(source.endsWith('\n')?'\n':'')
 return sameSolutionTokens(source,formatted)?formatted:source
}

/** Split a highlighted stream without re-tokenizing each physical line.
 * Multiline tokens keep their styling; line joins reconstruct the exact input.
 */
export function solutionLines(text:string):CppToken[][]{
 const lines:CppToken[][]=[[]]
 for(const token of tokenizeCpp(text)){
   const parts=token.text.split('\n')
   for(let i=0;i<parts.length;i++){
     if(i>0)lines.push([])
     if(parts[i])lines[lines.length-1].push({kind:token.kind,text:parts[i]})
   }
 }
 return lines
}
