import test from 'node:test';
import assert from 'node:assert/strict';
import {createSavedThreads} from '../src/app/connection-saves.js';
import {connectionHash} from '../src/app/connection-model.js';
import {placeKey} from '../src/app/journey-model.js';
const memory=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};};
const v={nodes:['a','b','c'].map(id=>({id,title:id,kind:'concept'})),relations:[{id:'ab',from:'a',to:'b',family:'DOCUMENTARY',subtype:'discusses'},{id:'bc',from:'b',to:'c',family:'MOTIF',subtype:'symbolic_echo'}]};
const item={from:'a',to:'b',mode:'documented'};
test('saved threads survive reload, preserve direction and mode, deduplicate and undo removal',()=>{
 const storage=memory(),store=createSavedThreads(storage);
 assert.ok(store.add(item,v));assert.ok(store.add(item,v));assert.equal(store.size,1);
 assert.ok(store.add({...item,from:'b',to:'a'},v));assert.equal(store.size,2);
 const reloaded=createSavedThreads(storage);assert.ok(reloaded.has(item));
 assert.ok(reloaded.remove(connectionHash('a','b')));assert.equal(reloaded.has(item),false);
 assert.ok(reloaded.undo());assert.equal(reloaded.visible(v)[0].from,'a');assert.equal(reloaded.undo(),false);
});
test('saved threads respect current graph visibility and mode without deleting hidden entries',()=>{
 const store=createSavedThreads(memory());
 assert.equal(store.add({from:'a',to:'c',mode:'documented'},v),false);
 assert.ok(store.add({from:'a',to:'c',mode:'all'},v));
 assert.equal(store.visible({...v,relations:[v.relations[0]]}).length,0);assert.equal(store.size,1);
 assert.equal(store.visible(v).length,1);
 assert.equal(store.add({...item,to:'a'},v),false);
 assert.equal(store.add({...item,mode:'injected'},v),false);
 assert.equal(store.add({from:undefined,to:'b',mode:'all'},v),false);
});
test('denied storage retains saves in memory and reports its limitation',()=>{
 for(const storage of [null,{getItem(){throw Error('denied');},setItem(){throw Error('denied');}}]) {
 const store=createSavedThreads(storage);assert.equal(store.persistent,false);assert.ok(store.add(item,v));assert.equal(store.has(item),true);assert.equal(store.persistent,false);
 }
});
test('malformed stored data is bounded and unsafe endpoints are discarded',()=>{
 const storage=memory();storage.setItem('palace-saved-threads-v1',JSON.stringify([null,{}, {...item,from:'<script>'},item,item]));
 assert.equal(createSavedThreads(storage).size,1);
 storage.setItem('palace-saved-threads-v1','not-json');assert.equal(createSavedThreads(storage).size,0);
 const store=createSavedThreads(memory());
 const many={nodes:Array.from({length:26},(_,i)=>({id:`n${i}`,title:`N${i}`,kind:'concept'})),relations:Array.from({length:25},(_,i)=>({id:`r${i}`,from:'n0',to:`n${i+1}`,family:'DOCUMENTARY',subtype:'discusses'}))};
 for(let i=1;i<=24;i++)assert.ok(store.add({from:'n0',to:`n${i}`,mode:'documented'},many));
 assert.equal(store.add({from:'n0',to:'n25',mode:'documented'},many),false);assert.equal(store.size,24);
});
test('reading place keys distinguish full threads and their layer settings',()=>{
 const layers=new Set(['record','relation']);
 assert.ok(placeKey('#/reading/a/b/documented',layers));
 assert.notEqual(placeKey('#/reading/a/b/documented',layers),placeKey('#/reading/b/a/documented',layers));
 assert.notEqual(placeKey('#/reading/a/b/all',layers),placeKey('#/reading/a/b/documented',layers));
 assert.equal(placeKey('#/reading/a/b/unsafe',layers),null);
 assert.equal(placeKey('#/reading/a/b/documented/extra',layers),null);
});
