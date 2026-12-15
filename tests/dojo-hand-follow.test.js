import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {fingerClosure} from '../src/app/dojo-motion.js';
import {createDojoFighter} from '../src/app/dojo-rig.js';

test('staggered finger closure preserves endpoints and remains bounded and continuous',()=>{
 for(let finger=0;finger<4;finger++){
  assert.deepEqual(fingerClosure(0,finger),{base:1.3499999999999999,tip:.95,spread:0*(finger-1.5)*-.045});
  const open=fingerClosure(1,finger);assert.equal(open.base,.2);assert.equal(open.tip,.1);
  let previous=open;
  for(let i=1;i<=1000;i++){
   const next=fingerClosure(1-i/1000,finger);
   assert(next.base>=.2&&next.base<=1.35&&next.tip>=.1&&next.tip<=.95);
   assert(Math.abs(next.base-previous.base)<.004);previous=next;
  }
 }
 assert(fingerClosure(.5,3).base>fingerClosure(.5,0).base,'outer fingers close first');
});

test('articulated thumbs and head follow freeze on pause, settle, and reset at every frame rate',()=>{
 for(const fps of [30,60,120]){
  const rig=createDojoFighter(new THREE.Scene()),head=rig.root.getObjectByName('head');
  const thumbs=[];rig.root.traverse(o=>{if(o.name==='opposed thumb hinge')thumbs.push(o)});
  assert.equal(thumbs.length,2);assert(thumbs.every(t=>t.getObjectByName('distal thumb hinge')));
  rig.update({time:0,quiet:true});const rest=head.quaternion.clone();let largest=0;
  for(let i=1;i<=fps;i++){
   const time=i/fps,input={time,quiet:true,contact:{at:.1,strength:1,kind:'hit'},guard:time<.3};
   const before=head.quaternion.clone();rig.update(input);rig.root.updateMatrixWorld(true);
   largest=Math.max(largest,head.quaternion.angleTo(before));
   const held=[head,...thumbs].map(o=>o.matrixWorld.elements.slice());rig.update(input);rig.root.updateMatrixWorld(true);
   assert.deepEqual([head,...thumbs].map(o=>o.matrixWorld.elements.slice()),held);
   for(const t of thumbs)assert(t.matrixWorld.elements.every(Number.isFinite));
  }
  assert(largest<.13,'head cannot snap between contact frames');
  for(let i=fps+1;i<=fps*3;i++)rig.update({time:i/fps,quiet:true});
  assert(head.quaternion.angleTo(rest)<.001,'head returns to its neutral gaze');
  rig.update({time:0,quiet:true});assert(head.quaternion.angleTo(rest)<1e-7);
 }
});

test('combat gaze stays inside the eyes, freezes on pause and resets at varied frame rates',()=>{
 for(const fps of [30,60,120])for(const rival of [false,true]){
  const rig=createDojoFighter(new THREE.Scene(),rival),head=rig.root.getObjectByName('head');
  const face=head.userData.expression;
  const read=()=>face.gazes.map((g,i)=>[g.position.x,face.eyes[i].scale.y]);
  rig.update({time:0,quiet:true});const rest=read();let moved=false;
  for(let i=1;i<=fps;i++){
   const time=i/fps,input={time,quiet:true,contact:{at:.1,strength:1,kind:'hit'},kata:time<.45?{stage:0,hand:-1,elapsed:time,windup:.12,active:.18,recovery:.2}:null};
   rig.update(input);const pose=read();
   for(const [x,scale]of pose){assert(Math.abs(x)<=.004);assert(scale>0&&scale<=.72);}
   if(Math.abs(pose[0][0]-rest[0][0])>.0001)moved=true;
   rig.update(input);assert.deepEqual(read(),pose,'paused face must not advance');
  }
  assert(moved,'eyes should counter the turning head');
  rig.update({time:0,quiet:true});assert.deepEqual(read(),rest);
  rig.update({time:.2,reduced:true,contact:{at:.1,strength:1,kind:'hit'}});
  assert(face.gazes.every(g=>g.position.x===0),'reduced motion omits gaze travel');
 }
});
