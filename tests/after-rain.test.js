import test from 'node:test';
import assert from 'node:assert/strict';
import { BEATS, nextBeat, cityLight } from '../xi/rain/story.js';
test('the gentle coda follows the howl, stays finite, and leaves the question unresolved',()=>{
 let n=0;const path=[n];for(let i=0;i<10;i++){n=nextBeat(n);path.push(n);}assert.deepEqual(path.slice(0,7),[0,1,2,3,4,5,6]);assert.equal(n,6);
 assert.equal(BEATS[3].sound,'howl');assert.equal(BEATS[4].sound,'orca');assert.match(BEATS[5].title,/Where is everybody/);assert.match(BEATS[6].line,/sky stays silent/);assert.equal(BEATS[6].action,null);
});
test('the city dims once, never strobes, and stays steady with reduced motion',()=>{
 const levels=Array.from({length:41},(_,i)=>cityLight(6,i/10,false));assert.equal(levels[0],1);assert.ok(Math.abs(levels[10]-.45)<1e-12);assert.ok(levels.every(n=>n>=.45-1e-12&&n<=1));assert.ok(levels.slice(20).every(n=>n===1));
 for(let i=0;i<100;i++){assert.equal(cityLight(6,i/20,true),1);assert.equal(cityLight(5,i/20,false),1);}
});
