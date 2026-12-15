import test from 'node:test';
import assert from 'node:assert/strict';
import {recordHref,resolveRoomRoute} from '../src/core/room-routes.js';
import {createReadingPlaces,placeKey} from '../src/app/journey-model.js';
test('the public CYBERHALLA doorway resolves to the original record without swallowing other routes',()=>{
 assert.equal(recordHref('motif-nirvana'),'#/cyberhalla');
 for(const hash of ['#/cyberhalla','#/cyberhalla/','#/node/motif-nirvana'])assert.equal(resolveRoomRoute(hash),'#/node/motif-nirvana');
 for(const hash of ['#/','#/reading','#/node/motif-stillpoint-dojo','#/cyberhalla/not-a-room'])assert.equal(resolveRoomRoute(hash),hash);
 assert.equal(recordHref('a/b'),'#/node/a%2Fb');
});
test('old and new doorways share existing reading state while layer variants remain isolated',()=>{
 const values=new Map(),storage={getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)};
 const layers=new Set(['record','myth']),old=placeKey('#/node/motif-nirvana',layers),place={y:840,details:[['sanctum-record',true]]};
 createReadingPlaces(storage).put(old,place);
 assert.deepEqual(createReadingPlaces(storage).get(placeKey('#/cyberhalla',layers)),place);
 assert.equal(placeKey('#/cyberhalla/',layers),old);
 assert.notEqual(placeKey('#/cyberhalla',new Set(['record'])),old);
 assert.equal(placeKey('#/cyberhalla/not-a-room',layers),null);
});
