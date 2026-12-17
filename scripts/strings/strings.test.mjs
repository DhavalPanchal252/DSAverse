import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {problems,editorials,problemForSource,matchesProblemOutput} from '../../apps/web/src/arena/problems.ts'
const data=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'))
test('Strings: all 14 lessons have exact unique source links and complete content',()=>{
 assert.equal(data.problems.length,14)
 const all=Object.values(editorials).filter(e=>e.module==='strings'&&e.sourcePath)
 assert.equal(all.length,14);assert.equal(new Set(all.map(e=>e.sourcePath)).size,14)
 for(const p of data.problems){const e=editorials[p.id];assert.deepEqual(e,data.editorials[p.id]);assert.deepEqual(problems.find(x=>x.id===p.id),p);assert.equal(problemForSource(e.sourcePath)?.id,p.id);assert.equal(p.samples.length,3);assert.deepEqual(p.samples,e.examples.map(({input,expected})=>({input,expected})));assert.ok(e.approaches.every(a=>a.steps.length>=3&&a.time&&a.space));assert.ok(e.hints.length>=2&&e.mistakes.length>=2&&e.dryRun.length>=3)}
})
const yn=x=>x?'YES':'NO',none=x=>x||'NONE'
function oracle(id,input){const lines=input.split('\n'),[s,t]=lines;switch(id){
 case 'remove-outer-parentheses':{let dep=0,start=0,parts=[];for(let i=0;i<s.length;i++){dep+=s[i]==='('?1:-1;if(!dep){parts.push(s.slice(start+1,i));start=i+1}}return none(parts.join(''))}
 case 'reverse-words':return none(s.trim().split(/ +/).reverse().join(' '))
 case 'largest-odd':{let best='';for(let i=0;i<s.length;i++)if(Number(s[i])%2)best=s.slice(0,i+1);return none(best)}
 case 'common-prefix':{const a=lines.slice(1,1+Number(s));if(!a.length)return 'NONE';for(let i=a[0].length;i>=0;i--)if(a.every(x=>x.startsWith(a[0].slice(0,i))))return none(a[0].slice(0,i));break}
 case 'isomorphic':return yn(s.length===t.length&&[...s].every((c,i)=>s.indexOf(c)===t.indexOf(t[i])))
 case 'rotation':return yn(s.length===t.length&&(!s.length||[...s].some((_,i)=>s.slice(i)+s.slice(0,i)===t)))
 case 'anagram':return yn([...s].sort().join('')===[...t].sort().join(''))
 case 'frequency-sort':{const count=c=>[...s].filter(x=>x===c).length;return none([...s].sort((a,b)=>count(b)-count(a)||a.charCodeAt(0)-b.charCodeAt(0)).join(''))}
 case 'parentheses-depth':{let d=0,b=0;for(const c of s){d+=c==='('?1:c===')'?-1:0;b=Math.max(b,d)}return b}
 case 'roman-to-int':{const parts=[['M',1000],['CM',900],['D',500],['CD',400],['C',100],['XC',90],['L',50],['XL',40],['X',10],['IX',9],['V',5],['IV',4],['I',1]];for(let n=1;n<=3999;n++){let x=n,r='';for(const [c,v] of parts){r+=c.repeat(Math.floor(x/v));x%=v}if(r===s)return n}break}
 case 'atoi':{const m=s.match(/^ *([+-]?\d+)/);if(!m)return 0;const v=BigInt(m[1]);return String(v>2147483647n?2147483647n:v< -2147483648n?-2147483648n:v)}
 case 'exact-k-distinct':case 'beauty-sum':{let ans=0;for(let i=0;i<s.length;i++)for(let j=i+1;j<=s.length;j++){const sub=s.slice(i,j),a=[...new Set(sub)];if(id==='exact-k-distinct'){if(a.length===Number(t))ans++}else{const f=a.map(c=>[...sub].filter(x=>x===c).length);ans+=Math.max(...f)-Math.min(...f)}}return ans}
 case 'longest-palindrome':{let best='';for(let i=0;i<s.length;i++)for(let j=i+1;j<=s.length;j++){const x=s.slice(i,j);if(x.length>best.length&&x===[...x].reverse().join(''))best=x}return none(best)}
 default:throw Error(id)
}throw Error('Invalid sample for '+id)}
test('Independent public-sample oracles agree for all 14 Strings lessons',()=>{for(const p of data.problems)for(const s of p.samples)assert.ok(matchesProblemOutput(String(oracle(p.id.slice(8),s.input)),s.expected,p.id),`${p.id}: ${s.input}`)})
