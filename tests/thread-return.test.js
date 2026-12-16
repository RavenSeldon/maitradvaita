import test from 'node:test';
import assert from 'node:assert/strict';
import {createThreadReturn,threadRecordFromHref} from '../src/app/thread-return.js';
const view={nodes:['a','b','c'].map(id=>({id,kind:'concept'})),relations:[{id:'ab',from:'a',to:'b',family:'DOCUMENTARY',subtype:'discusses'}]};
const next={from:'a',to:'b',mode:'documented',record:'b'};
test('return context survives reload and belongs only to the record opened from the thread',()=>{
 let data=null;const storage={getItem:()=>data,setItem:(_,value)=>{data=value;}};
 const ctx=createThreadReturn(storage);assert.ok(ctx.remember(next,view));
 const reloaded=createThreadReturn(storage);assert.deepEqual(reloaded.forRecord('b',view),next);
 assert.equal(reloaded.forRecord('c',view),null);
 const copy=reloaded.forRecord('b',view);copy.from='c';assert.equal(reloaded.forRecord('b',view).from,'a');
});
test('return context cannot expose hidden or unconnected endpoints',()=>{
 const ctx=createThreadReturn(null);assert.ok(ctx.remember(next,view));
 assert.equal(ctx.forRecord('b',{...view,relations:[]}),null);
 assert.equal(ctx.forRecord('b',{...view,nodes:view.nodes.filter(n=>n.id!=='a')}),null);
 assert.equal(ctx.remember({...next,from:'c'},view),false);
 assert.equal(ctx.remember({...next,record:'missing'},view),false);
});
test('denied or malformed storage leaves the optional return action safe',()=>{
 const denied={getItem(){throw Error('denied');},setItem(){throw Error('denied');}};
 const ctx=createThreadReturn(denied);assert.ok(ctx.remember(next,view));assert.deepEqual(ctx.forRecord('b',view),next);
 for(const raw of ['broken','{}','{"from":"<script>","to":"b","record":"b","mode":"all"}']) assert.equal(createThreadReturn({getItem:()=>raw}).forRecord('b',view),null);
});
test('only local record routes, including the existing Cyberhalla alias, carry return context',()=>{
 assert.equal(threadRecordFromHref('#/node/a'),'a');assert.equal(threadRecordFromHref('#/cyberhalla'),'motif-nirvana');
 for(const href of ['https://example.com/#/node/a','#/reading/a/b/all','#/node/%E0%A4%A','#/node/a/extra',null]) assert.equal(threadRecordFromHref(href),null);
});
