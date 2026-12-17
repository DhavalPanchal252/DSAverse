import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const data=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'))
const extra=JSON.parse(readFileSync(new URL('./extra-cases.json',import.meta.url),'utf8'))
const paths=['1_stackUsingArrays.cpp','2_queueUsingArrays.cpp','3_queueUsingTwoStacks.cpp','4_queueUsingTwoStacks.cpp','5_stackUsingQueue.cpp','6_stackUsingTwoQueue.cpp','7_stackUsingLL.cpp','8_queueUsingLL.cpp','9_balancedParanthesis.cpp','10_minStackUsingPair.cpp','11_minStackUsingFormula.cpp','12_infixToPostfix.cpp','13_infixToPrefix.cpp','14_prefixToInfix.cpp','15_postfixToInfix.cpp','16_postfixToprefix.cpp'].map(x=>'11_Stack_Queue/'+x)
test('Stacks & Queues Part 1: source path and lesson integrity',()=>{
 assert.equal(data.problems.length,16)
 assert.deepEqual(Object.values(data.editorials).map(e=>e.sourcePath),paths)
 assert.equal(new Set(paths).size,paths.length)
 for(const p of data.problems){
  const e=editorials[p.id];assert.deepEqual(e,data.editorials[p.id]);assert.equal(e.module,'stack-queue')
  assert.deepEqual(problems.find(x=>x.id===p.id),p);assert.equal(problemForSource(e.sourcePath)?.id,p.id)
  assert.equal(p.samples.length,3);assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})))
  assert.ok(e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space))
  assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3)
  assert.ok(p.starter.includes('TODO'))
 }
})
const boundedIds=new Set(['sq-array-stack','sq-circular-queue'])
const queueIds=new Set(['sq-circular-queue','sq-queue-stacks-push','sq-queue-stacks-lazy','sq-queue-linked'])
const commands=(id,input)=>{
 const lines=input.trim().split('\n'),first=lines[0].trim().split(/\s+/).map(Number)
 const cap=boundedIds.has(id)?first[0]:Infinity
 const queue=queueIds.has(id),a=[],out=[]
 assert.equal(lines.length-1,first.at(-1))
 for(const line of lines.slice(1)){
  const [op,raw]=line.trim().split(/\s+/),x=Number(raw)
  if(op==='PUSH'||op==='ENQUEUE'){
   if(a.length===cap)out.push('FULL')
   else{a.push(x);out.push('OK')}
  }else if(op==='POP'||op==='DEQUEUE')out.push(a.length?(queue?a.shift():a.pop()):'EMPTY')
  else if(op==='PEEK'||op==='REAR')out.push(a.at(-1)??'EMPTY')
  else if(op==='FRONT')out.push(a[0]??'EMPTY')
  else if(op==='MIN')out.push(a.length?Math.min(...a):'EMPTY')
  else if(op==='SIZE')out.push(a.length)
  else if(op==='EMPTY')out.push(a.length?'NO':'YES')
  else if(op==='FULL')out.push(a.length===cap?'YES':'NO')
  else throw Error(op)
 }
 return out.join('\n')
}
// Independent Pratt-style parser for infix, recursive descent for prefix,
// and stack of expression objects for postfix. Render from the AST.
const pri={'+':1,'-':1,'*':2,'/':2,'^':3}
function parseInfix(s){
 let p=0
 function expr(minimum){
  let left
  if(s[p]==='('){p++;left=expr(1);assert.equal(s[p++],')')}
  else{assert.match(s[p],/^[a-zA-Z0-9]$/);left=s[p++]}
  while(p<s.length&&(pri[s[p]]??0)>=minimum){
   const op=s[p++],right=expr(pri[op]+(op==='^'?0:1))
   left=[op,left,right]
  }
  return left
 }
 const t=expr(1);assert.equal(p,s.length);return t
}
function parsePrefix(s){
 let p=0
 function read(){const c=s[p++];assert.ok(c);return pri[c]?[c,read(),read()]:c}
 const t=read();assert.equal(p,s.length);return t
}
function parsePostfix(s){
 const st=[]
 for(const c of s){
  if(pri[c]){assert.ok(st.length>=2);const b=st.pop(),a=st.pop();st.push([c,a,b])}
  else st.push(c)
 }
 assert.equal(st.length,1);return st[0]
}
const pre=t=>typeof t==='string'?t:t[0]+pre(t[1])+pre(t[2])
const post=t=>typeof t==='string'?t:post(t[1])+post(t[2])+t[0]
const inf=t=>typeof t==='string'?t:'('+inf(t[1])+t[0]+inf(t[2])+')'
function oracle(id,input){
 const s=input.trim()
 switch(id){
  case 'sq-balanced':{
   // Stack-independent reduction of adjacent matching bracket pairs.
   let x=s,y
   do{y=x;x=x.replace(/\(\)|\[\]|\{\}/g,'')}while(x!==y)
   return x?'NO':'YES'
  }
  case 'sq-infix-postfix':return post(parseInfix(s))
  case 'sq-infix-prefix':return pre(parseInfix(s))
  case 'sq-prefix-infix':return inf(parsePrefix(s))
  case 'sq-postfix-infix':return inf(parsePostfix(s))
  case 'sq-postfix-prefix':return pre(parsePostfix(s))
  default:return commands(id,input)
 }
}
test('Independent command and expression-tree oracles agree with all fixtures',()=>{
 let count=0
 for(const p of data.problems)for(const s of [...p.samples,...extra[p.id]]){
  assert.ok(matchesProblemOutput(oracle(p.id,s.input),s.expected,p.id),p.id+' '+s.input)
  count++
 }
 assert.equal(count,4215)
})
