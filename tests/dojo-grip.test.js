import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {fingerSegmentGeometry} from '../src/app/dojo-anatomy.js';
import {createDojoFighter} from '../src/app/dojo-rig.js';

test('finger creases preserve closed surfaces, bounds and a full dorsal knuckle',()=>{
 const g=fingerSegmentGeometry(),p=g.attributes.position,ix=g.index.array,edges=new Map();
 for(let i=0;i<ix.length;i+=3)for(const [a,b]of [[ix[i],ix[i+1]],[ix[i+1],ix[i+2]],[ix[i+2],ix[i]]]){
  const k=[Math.min(a,b),Math.max(a,b)].join(':');edges.set(k,(edges.get(k)||0)+1);
 }
 assert([...edges.values()].every(n=>n===2));
 assert(Array.from(p.array).every(v=>Number.isFinite(v)&&Math.abs(v)<=1));
 assert(Array.from(g.attributes.normal.array).every(Number.isFinite));
 const crease=[];for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-.08)<1e-5)crease.push(p.getZ(i));
 assert(Math.max(...crease)<.9);assert(Math.min(...crease)<-.98);
});

test('guarded contact firms the grip smoothly while pause and reset remain exact',()=>{
 for(const fps of [30,60,120]){
  const rig=createDojoFighter(new THREE.Scene()),control=createDojoFighter(new THREE.Scene());
  const fingers=r=>{const out=[];r.root.traverse(o=>{if(o.name==='finger hinge')out.push(o)});return out;};
  const grips=fingers(rig),baseline=fingers(control),hands=[];rig.root.traverse(o=>{if(o.name==='wrapped fist')hands.push(o)});
  rig.update({time:0,quiet:true,guard:true});control.update({time:0,quiet:true,guard:true});
  const rest=grips.map(g=>g.rotation.x);let tightened=false;
  for(let i=1;i<=fps;i++){
   const time=i/fps,input={time,guard:true,quiet:true,contact:{at:.1,kind:'guard',strength:1}};
   rig.update(input);control.update({time,guard:true,quiet:true});
   if(grips[0].rotation.x>baseline[0].rotation.x+.001)tightened=true;
   const held=hands.map(h=>h.quaternion.toArray());const curls=grips.map(g=>g.rotation.x);
   rig.update(input);assert.deepEqual(hands.map(h=>h.quaternion.toArray()),held);assert.deepEqual(grips.map(g=>g.rotation.x),curls);
  }
  assert(tightened);rig.update({time:0,guard:true,quiet:true});assert.deepEqual(grips.map(g=>g.rotation.x),rest);
  rig.update({time:.2,guard:true,reduced:true,contact:{at:.1,kind:'guard',strength:1}});
  control.update({time:.2,guard:true,reduced:true});assert.deepEqual(grips.map(g=>g.rotation.x),baseline.map(g=>g.rotation.x));
 }
});
