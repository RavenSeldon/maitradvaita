import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {createHero} from '../xi/3d/hero.js';
import {cityTravelSpeed,followCityHeading,createAirFlow} from '../xi/3d/travel-motion.js';

const matrices=root=>{root.updateMatrixWorld(true);const m=[];root.traverse(o=>m.push(...o.matrixWorld.elements));return m;};
const joints=root=>{const m=[];root.traverse(o=>{if(o.isGroup)m.push(o.rotation.x,o.rotation.y,o.rotation.z);});return m;};

test('phone speed rises continuously through the former sprint threshold and preserves top/keyboard speeds',()=>{
 let last=0;
 for(let i=0;i<=1000;i++){
  const m=i/1000,speed=m*cityTravelSpeed(m,true);
  assert(speed>=last);assert(speed-last<.06);assert(speed<=17);last=speed;
 }
 assert(Math.abs(cityTravelSpeed(.85001,true)-cityTravelSpeed(.84999,true))<.001);
 assert.equal(cityTravelSpeed(1,true),17);assert.equal(cityTravelSpeed(1,false),17);
 assert.equal(cityTravelSpeed(.5,true),10.5);assert.equal(cityTravelSpeed(.5,true,true),17);
});

test('turn follow is stable across frame rates, reversals and small thumb noise',()=>{
 const ends=[];
 for(const fps of [30,60,120]){
  let s={face:0,lean:0};
  for(let i=0;i<fps/2;i++)s=followCityHeading({...s,yaw:Math.PI/2,speed:17,dt:1/fps});
  ends.push(s);assert(Math.abs(s.face-Math.PI/2)<.001);
  let reversed={face:0,lean:0};
  for(let i=0;i<fps;i++){
   reversed=followCityHeading({...reversed,yaw:i%2?Math.PI-.015:-Math.PI+.015,speed:17,dt:1/fps});
   assert(reversed.lean<=0,'a near-180 turn must not alternate bank sides');
  }
  let noisy={face:0,lean:0};
  for(let i=0;i<fps;i++)noisy=followCityHeading({...noisy,yaw:i%2?.05:-.05,speed:17,dt:1/fps});
  assert(Math.abs(noisy.lean)<.03);
  assert.deepEqual(followCityHeading({...s,yaw:-2,speed:17,dt:0}),s);
 }
 assert(Math.max(...ends.map(s=>s.lean))-Math.min(...ends.map(s=>s.lean))<.005);
});

test('flight has rise, apex and reach; landing is bounded, expires, and yields immediately to another jump',()=>{
 for(const fps of [30,60,120]){
  const flow=createAirFlow();let t=0;flow({time:t});let state;
  const advance=(seconds,options)=>{for(let i=0;i<Math.round(seconds*fps);i++){t+=1/fps;state=flow({time:t,...options});}return {...state};};
  const rise=advance(.3,{onGround:false,vy:20});assert(rise.air>.9&&rise.rise>.9&&rise.fall===0);
  const apex=advance(.3,{onGround:false,vy:0});assert(apex.rise<.03&&apex.fall===0);
  const fall=advance(.3,{onGround:false,vy:-30});assert(fall.fall>.9);
  advance(1/fps,{onGround:true,vy:0});const land=advance(.0667,{onGround:true,vy:0});assert(land.landing>.5&&land.landing<=1);
  assert.deepEqual({...flow({time:t,onGround:true,vy:0})},land,'pause freezes the envelope');
  assert.equal(advance(.2,{onGround:true,vy:0}).landing,0);
  advance(.2,{onGround:false,vy:-30});advance(1/fps,{onGround:true});advance(.0333,{onGround:true});
  assert.equal(advance(1/fps,{onGround:false,vy:22}).landing,0,'re-jump cancels absorb');
  assert.deepEqual({...flow({time:.01})},{air:0,rise:0,fall:0,landing:0});
 }
});

test('low dance hops, pull/action gates and reduced motion do not generate a landing flourish',()=>{
 const flow=createAirFlow();flow({time:0});
 for(let i=1;i<=12;i++)flow({time:i/60,onGround:false,vy:3-i/2});
 assert.equal(flow({time:13/60,onGround:true}).landing,0);
 for(const gate of [{blocked:true},{reduced:true}]){
  flow({time:1,onGround:false,vy:-30,...gate});
  assert.equal(flow({time:1.02,onGround:true,...gate}).landing,0);
 }
});

test('rooftop air choreography is smooth, finite and pose-only; reduced motion matches the existing rig',()=>{
 for(const fps of [30,60,120]){
  const hero=createHero({THREE,flowingTravel:true}),legacy=createHero({THREE});
  hero.root.position.set(4,2,-6);let prior=joints(hero.root);
  for(let i=1;i<=fps*2;i++){
   const time=i/fps,onGround=time<.1||time>1.6,vy=onGround?0:time<.7?18-44*(time-.1):21-44*(time-.7);
   const input={time,onGround,vy,speed:0};const copy={...input};hero.update(input);
   const next=joints(hero.root);next.forEach((n,j)=>{assert(Number.isFinite(n));assert(Math.abs(n-prior[j])<=.250001,`joint ${j} at ${fps}fps: ${Math.abs(n-prior[j])}`);});prior=next;
   assert.deepEqual(input,copy);assert.deepEqual(hero.root.position.toArray(),[4,2,-6]);
  }
  const frozen=matrices(hero.root);hero.update({time:2,onGround:true});assert.deepEqual(matrices(hero.root),frozen);
  const reduced=createHero({THREE,flowingTravel:true});
  for(let i=0;i<fps;i++){
   const input={time:i/fps,onGround:i<3||i>fps*.8,vy:20-i,speed:8,step:i*.2,reduced:true};
   reduced.update(input);legacy.update(input);assert.deepEqual(matrices(reduced.root),matrices(legacy.root));
  }
  hero.update({time:2.1,kata:{stage:0,elapsed:.18,windup:.18,active:.12,recovery:.25}});
  assert.equal(hero.root.getObjectByName('left shoulder').rotation.x,-1.52,'contact pose stays exact');
 }
});
