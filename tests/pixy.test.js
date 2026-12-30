import test from 'node:test';
import assert from 'node:assert/strict';
import { shelf, locator } from '../src/app/pixy-memory.js';
import { discoveries } from '../src/app/pixy-discovery.js';
import { nearestDoor } from '../src/app/pixy-scout.js';
import { margin, current } from '../src/app/pixy-current.js';
import { flight, chase, drift, coast, pursuit, flicker } from '../src/app/pixy-flight.js';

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
test('The spark leads the flight, then leaves the link clear',()=>{
  const start={x:820,y:205}, perch={x:390,y:360}, edge={x:390,y:397};
  const sample=t=>pursuit(start,perch,edge,t);
  assert.deepEqual(sample(0).body,start);
  assert.deepEqual(sample(.18).body,start);
  assert.ok(sample(.18).spark.x<start.x);
  assert.ok(sample(.55).body.x>sample(.55).spark.x);
  const landing=sample(2);
  assert.deepEqual(landing.body,perch);
  assert.deepEqual(landing.spark,edge);
  assert.equal(landing.light,0);
  assert.ok(landing.arrived);
});
test('The glimmer and PIXY turn inwards and meet back at the perch',()=>{
  for(const side of [1,-1]){
    const origin={x:side===1?30:290,y:220};
    for(let i=0;i<=280;i++){
      const f=flicker(origin,i/100,side,-1);
      for(const p of [f.body,f.spark]){
        assert.ok((p.x-origin.x)*side>=0 && p.x>=30 && p.x<=290);
        assert.ok(Math.abs(p.y-origin.y)<100);
      }
      if(i>=260) assert.deepEqual(f.body,origin);
    }
  }
});

test('a resting firefly keeps her side and seeks the nearest clear gap',()=>{
  const choose=clear=>margin(390,110,680,340,400,clear);
  assert.deepEqual(choose(()=>true),[355,400]);
  assert.deepEqual(choose(([x,y])=>x===35 || y<380),[355,376]);
  assert.deepEqual(choose(([x])=>x===35),[35,400]);
  assert.deepEqual(choose(()=>false),[355,400]);
  assert.deepEqual(margin(390,110,680,75,810,()=>true),[35,680]);
});

test('scroll drift responds to speed and reversal at 30, 60 and 120 Hz, then sleeps',()=>{
  for (const rate of [30,60,120]) {
    const stream=current();
    stream.reset(355,400);
    const step=v=>stream.step(355,400,1,110,680,v/rate,1/rate);
    function halfSecond(v) {
      let p;
      for(let i=0;i<rate/2;i++) p=step(v);
      return p;
    }
    const slow=halfSecond(300),fast=halfSecond(1800),turn=step(-1800);
    assert.ok(Math.abs(slow.y-380)<2 && Math.abs(fast.y-328)<2);
    assert.ok(fast.x>slow.x && Math.abs(turn.y-fast.y)<3 && turn.pull>0);
    const reversed=halfSecond(-1800);
    assert.ok(reversed.pull<0 && reversed.y>440 && reversed.y<485);
    for(let i=0;i<rate*2;i++) step(0);
    assert.ok(step(0).done);
  }
});

test('PIXY only recognises a suggestion when the matching door opens',()=>{
  const walk=discoveries();
  assert.equal(walk.enter('a'),undefined);
  walk.accept('a');
  assert.equal(walk.enter('b'),undefined);
  assert.equal(walk.enter('a'),undefined);
  assert.equal(walk.rank('a'),0);
  walk.accept('a');
  assert.equal(walk.enter('a'),'heart');
  walk.accept('b');
  assert.equal(walk.enter('b'),'infinity');
  assert.ok(walk.rank('a')<walk.rank('b'));
  walk.accept('a');
  assert.equal(walk.enter('a'),undefined);
  assert.ok(walk.rank('a')>walk.rank('b'));
  assert.equal(walk.rank('elsewhere'),0);
});

test('the shared walk keeps seven suggestions and ends on dismissal',()=>{
  const walk=discoveries();
  for (const door of 'abcdefgh') {walk.accept(door);walk.enter(door);}
  assert.equal(walk.rank('a'),0);
  assert.ok(walk.rank('b')>0);
  walk.accept('i');walk.clear();
  assert.equal(walk.enter('i'),undefined);
  assert.equal(walk.rank('h'),0);
  walk.accept('h');
  assert.equal(walk.enter('h'),'heart');
});
