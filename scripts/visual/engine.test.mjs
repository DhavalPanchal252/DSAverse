import test from 'node:test';
import assert from 'node:assert/strict';
import {buildTrace,specs,graphInput} from '../../apps/web/src/visual/engine.ts';
const last=(id,input)=>buildTrace(id,input).frames.at(-1);
let seed=241;
const random=(n)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
test('all 23 default traces are nonempty, independent snapshots with valid pseudocode positions',()=>{
 assert.equal(specs.length,23);
 for(const s of specs){const t=buildTrace(s.id,s.input);assert.ok(t.frames.length>1);assert.notEqual(t.frames.at(-1).result,undefined);for(let i=0;i<t.frames.length;i++){const f=t.frames[i];assert.ok(f.line>=0&&f.line<s.code.length,s.id);assert.ok(f.active.every(x=>x>=0&&x<f.cells.length),s.id);assert.ok(f.done.every(x=>x>=0&&x<f.cells.length),s.id);if(i){assert.notEqual(f.cells,t.frames[i-1].cells);assert.ok(f.operations>=t.frames[i-1].operations);assert.ok(f.writes>=t.frames[i-1].writes)}}}
});
test('three sorting traces agree with reference sorting on 150 seeded arrays each',()=>{
 for(let k=0;k<150;k++){const a=Array.from({length:2+random(11)},()=>random(199)-99);const expected=[...a].sort((x,y)=>x-y);for(const id of ['bubble','selection','insertion'])assert.deepEqual(last(id,a.join(',')).cells,expected)}
 assert.equal(last('bubble','1,2,3,4').operations,3);assert.equal(last('selection','1,2,3,4').operations,6);
});
test('binary search agrees with linear search on 100 seeded arrays and targets',()=>{
 for(let k=0;k<100;k++){const a=Array.from({length:2+random(11)},()=>random(19)-9).sort((x,y)=>x-y);const target=random(25)-12;const i=Number(last('binary',`${a.join(',')};${target}`).result);assert.ok(i===-1?!a.includes(target):a[i]===target)}
});
test('linear structures preserve order and handle underflow / missing deletion',()=>{
 assert.deepEqual(last('stack','-,+4,+7,-,+2').cells,[4,2]);assert.deepEqual(last('queue','-,+4,+7,-,+2').cells,[7,2]);assert.deepEqual(last('list','-8,+4,+7,+4,-4,-9').cells,[7,4]);assert.deepEqual(last('stack','-').cells,[]);assert.deepEqual(last('queue','-').cells,[]);
});
test('recursion and dynamic programming agree with independent reference values across allowed ranges',()=>{
 let f=1;for(let n=0;n<=10;n++){f*=Math.max(n,1);assert.equal(Number(last('factorial',String(n)).result),f)}
 let a=0,b=1;for(let n=0;n<=20;n++){assert.equal(Number(last('fib',String(n)).result),a);[a,b]=[b,a+b]}
});
test('tree traversal orders are correct for complete and incomplete trees',()=>{
 assert.equal(last('preorder','8,4,12,2,6,10,14').result,'8, 4, 2, 6, 12, 10, 14');assert.equal(last('inorder','8,4,12,2,6,10,14').result,'2, 4, 6, 8, 10, 12, 14');assert.equal(last('inorder','1,2,3,4').result,'4, 2, 1, 3');assert.equal(last('preorder','5').result,'5');
});
test('graph traversals visit reachable vertices exactly once, including disconnected graphs',()=>{
 const g='6;0-1,0-2,1-3,1-4,2-5,4-5;0';assert.equal(last('bfs',g).result,'0, 1, 2, 3, 4, 5');assert.equal(last('dfs',g).result,'0, 1, 3, 4, 5, 2');for(const id of ['bfs','dfs']){assert.equal(last(id,'5;0-1,2-3;2').result,'2, 3');assert.equal(last(id,'1;;0').result,'0')}
});
test('Dijkstra agrees with Floyd-Warshall on 100 seeded weighted graphs',()=>{
 for(let k=0;k<100;k++){const n=1+random(8),start=random(n),edges=[];const d=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?0:Infinity));for(let u=0;u<n;u++)for(let v=u+1;v<n;v++)if(random(5)<2){const w=random(30);edges.push(`${u}-${v}:${w}`);d[u][v]=d[v][u]=w}for(let m=0;m<n;m++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)d[i][j]=Math.min(d[i][j],d[i][m]+d[m][j]);assert.deepEqual(last('dijkstra',`${n};${edges.join(',')};${start}`).cells,d[start].map(x=>Number.isFinite(x)?x:'∞'))}
});
test('rejects malformed, oversized and out-of-domain inputs',()=>{
 for(const [id,raw] of [['bubble','1'],['bubble','1,100'],['bubble','1,'],['bubble','1.1,2'],['binary','5,1;5'],['binary','1,2'],['stack','x'],['queue','+'],['list','+-1'],['factorial','11'],['fib','-1'],['inorder',''],['bfs','3;0-4;0'],['dfs','3;0-1,1-0;0'],['dijkstra','2;0-1:-1;0'],['dijkstra','2;0-0:0;0']])assert.throws(()=>buildTrace(id,raw),undefined,`${id}: ${raw}`);
 assert.throws(()=>graphInput('9;;0'));assert.throws(()=>buildTrace('unknown','1'));assert.throws(()=>buildTrace('stack','+'.repeat(401)));
});
