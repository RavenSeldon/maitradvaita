import test from 'node:test';
import assert from 'node:assert/strict';
import {stitchGreeting} from '../xi/rain/greeting.js';
test('Stitch greeting is bounded, gently enters and expires without a lingering pose',()=>{
 for(const age of [-1,Infinity,NaN,2.4,10])assert.deepEqual(stitchGreeting(age),{amount:0,wag:0});
 assert.deepEqual(stitchGreeting(0),{amount:0,wag:0});
 for(let i=0;i<=240;i++){const p=stitchGreeting(i/100);assert(p.amount>=0&&p.amount<=1);assert(Math.abs(p.wag)<=.42);}
 assert(stitchGreeting(.01).amount<.03);assert(stitchGreeting(2.39).amount<.001);
});
test('quiet greeting is a stable pose and repeated renders never advance it',()=>{
 for(const age of [0,.1,.5,1,2])assert.deepEqual(stitchGreeting(age,true),{amount:1,wag:.12});
 const p=stitchGreeting(.7);for(let i=0;i<100;i++)assert.deepEqual(stitchGreeting(.7),p);
 assert.deepEqual(stitchGreeting(2.4,true),{amount:0,wag:0});
});
