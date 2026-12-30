import test from 'node:test';
import assert from 'node:assert/strict';
import { shelf, locator } from '../src/app/pixy-memory.js';
import { nearestDoor } from '../src/app/pixy-scout.js';
import { flight, chase, drift, coast } from '../src/app/pixy-flight.js';

function memory() {
  let raw=null;
  const storage={getItem:()=>raw,setItem:(_,value)=>{raw=value;},removeItem:()=>{raw=null;}};
  return {storage,book:shelf(()=>storage)};
}
const line={offset:7,index:3,nodeIndex:0,signature:locator('A little light'),context:'en|record'};

test('PIXY saves only by consent, keeps seven recent places, and forgets',()=>{
  const {book,storage}=memory();
  assert.equal(book.remember('#/reading',line),false);
  assert.equal(storage.getItem(),null);
  assert.ok(book.enable());
  for(let i=0;i<8;i++) book.remember('#/node/test-'+i);
  book.remember('#/node/test-2',line);
  book.remember('#/node/test-2');
  assert.deepEqual(book.stops(x=>x),[2,7,6,5,4,3,1].map(i=>'#/node/test-'+i));
  assert.equal(book.recall('#/node/test-2','fr|record'),null);
  assert.deepEqual(book.recall('#/node/test-2','en|record'),line);
  assert.ok(!storage.getItem().includes('A little light'));
  assert.equal(book.stops(x=>x.endsWith('2')?x:null).length,1);
  assert.ok(book.forget());
  assert.equal(storage.getItem(),null);
  assert.equal(book.remember('#/reading'),false);
});
test('Bad data, invalid marks, blocked storage and unavailable doors fail closed',()=>{
  const {book,storage}=memory();
  storage.setItem('', 'oops');
  assert.ok(!book.enabled());
  storage.setItem('',JSON.stringify([null,{href:'javascript:void(0)'},{href:'#/reading',mark:{...line,offset:-1}}]));
  assert.deepEqual(book.stops(x=>x),['#/reading']);
  assert.equal(book.recall('#/reading','en|record'),null);
  assert.equal(book.remember('https://example.org'),false);
  assert.equal(book.remember('#/'),false);
  const denied=shelf(()=>{throw new Error('denied');});
  assert.equal(denied.enable(),false);
  assert.equal(denied.enabled(),false);
  assert.deepEqual(denied.stops(x=>x),[]);
});
test('A cleared trail deletes positions but keeps the opt-in',()=>{
  const {book}=memory();
  book.enable();book.remember('#/reading',line);book.clear();
  assert.ok(book.enabled());
  assert.deepEqual(book.stops(x=>x),[]);
});
test('Curiosity favours the nearest unexplored door, then the nearest visible one',()=>{
  const a={x:0,y:9,href:'a'},b={x:34,y:19,href:'b'},point={x:1,y:10};
  assert.equal(nearestDoor([a,b],point,new Set(['a'])),b);
  assert.equal(nearestDoor([a,b],point,new Set(['a','b'])),a);
  assert.equal(nearestDoor([],point,new Set()),undefined);
});
test('Flight preserves momentum through turns and agrees at different frame rates',()=>{
  const poses=[30,60,120].map(rate=>{
    const f=flight(21,17);
    let p;
    for(let i=0;i<rate/10;i++) p=f.step(220,27,1/rate);
    const prior=p;
    p=f.step(0,0,0);
    assert.equal(p.vx,prior.vx);
    for(let i=0;i<rate/5;i++) p=f.step(0,0,1/rate);
    return p;
  });
  for(const pose of poses) for(const key of ['x','y','vx','vy']) assert.ok(Math.abs(pose[key]-poses[0][key])<1e-8);
});
test('A passing mote starts and ends out of sight and stays in reach',()=>{
  assert.equal(chase(0,100,1),null);assert.equal(chase(3.4,100,1),null);
  for(let i=1;i<340;i++) {
    const p=chase(i/100,100,-1);
    assert.ok(Math.abs(p.x)<=100 && p.y<=0 && p.y>=-100 && p.light<=1);
  }
});
test('Drift is continuous, leaves space near the edges and settles on a marked line',()=>{
  let prev=drift(0);
  for(let i=1;i<=3600;i++){
    const t=i/60, p=drift(t);
    assert.ok(Math.abs(p.x)<=25 && Math.abs(p.y)<=20);
    assert.ok(Math.hypot(p.x-prev.x,p.y-prev.y)<1.3);
    assert.equal(Math.hypot(...Object.values(drift(t,0))),0);
    assert.equal(drift(t,.5).y,p.y*.5);
    prev=p;
  }
});
test('Momentum follows the flick, stays bounded, and fades when held',()=>{
  const slow=coast(100,-200,0), fast=coast(2000,-4000,0);
  assert.equal(slow.y,-2*slow.x);
  assert.ok(slow.x>0 && fast.x>slow.x);
  assert.ok(Math.hypot(fast.x,fast.y)<=88.001);
  assert.ok(coast(2000,0,350).x<1);
  assert.deepEqual(coast(0,0,0),{x:0,y:0});
});
