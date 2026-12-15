import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {createHero} from '../xi/3d/hero.js';
import {createAirFlow} from '../xi/3d/travel-motion.js';
const pose=root=>{root.updateMatrixWorld(true);const out=[];root.traverse(o=>out.push(...o.matrixWorld.elements));return out;};
const rotations=root=>{const out=[];root.traverse(o=>{if(o.isGroup)out.push(o.rotation.x,o.rotation.y,o.rotation.z)});return out;};

test('a substantial landing keeps a longer bounded release, then a re-jump takes over immediately',()=>{
 for(const fps of [30,60,120]){
  const flow=createAirFlow();flow({time:0});
  for(let i=1;i<=fps/2;i++)flow({time:i/fps,onGround:false,vy:-30});
  flow({time:.6,onGround:true});
  const peak={...flow({time:.66,onGround:true})};assert(peak.landing>.95&&peak.landing<=1);
  assert(flow({time:.80,onGround:true}).landing>.1,'load remains after the old 180 ms cut-off');
  const held={...flow({time:.80,onGround:true})};assert.deepEqual({...flow({time:.80,onGround:true})},held);
  assert.equal(flow({time:.87,onGround:true}).landing,0);
  flow({time:1,onGround:false,vy:-30});flow({time:1.2,onGround:true});flow({time:1.26,onGround:true});
  assert.equal(flow({time:1.27,onGround:false,vy:22}).landing,0);
 }
});

test('chained flash steps have bounded pose transitions, frozen pauses and settled recovery at every frame rate',()=>{
 for(const fps of [30,60,120]){
  const hero=createHero({THREE,flowingTravel:true});hero.root.position.set(4,2,-6);
  const rig=hero.root.getObjectByName('articulated silhouette'),starts=[.2,.5,.8];let previous=rotations(hero.root),lower=rig.position.y,loaded=false;
  for(let i=1;i<=fps*2;i++){
   const time=i/fps,index=starts.findLastIndex(t=>time>=t-1e-8),age=index<0?Infinity:Math.max(0,time-starts[index]);
   const input={time,onGround:true,dash:age<.11?{t:age,dur:.11,chain:index+1}:null};
   hero.update(input);const next=rotations(hero.root);
   assert(next.every(Number.isFinite));
   assert(Math.max(...next.map((v,j)=>Math.abs(v-previous[j])))<=12/fps+1e-8,'no instantaneous joint switch at launch or recovery');
   assert(Math.abs(rig.position.y-lower)<=.8/fps+.001,'body compression cannot snap');
   loaded ||= rig.position.y<-.025;
   const held=pose(hero.root);hero.update(input);assert.deepEqual(pose(hero.root),held);
   assert.deepEqual(hero.root.position.toArray(),[4,2,-6]);previous=next;lower=rig.position.y;
  }
  assert(loaded,'flash step retains visible weight');
  const rest=createHero({THREE,flowingTravel:true});rest.update({time:2});
  for(const name of ['chest','head','left hip','right hip'])assert(hero.root.getObjectByName(name).quaternion.angleTo(rest.root.getObjectByName(name).quaternion)<.002);
  hero.update({time:2.1,kata:{stage:0,elapsed:.18,windup:.18,active:.12,recovery:.25}});
  assert.equal(hero.root.getObjectByName('left shoulder').rotation.x,-1.52);
 }
});

test('air steps hand back to the jump pose, while reduced motion preserves the shared rig',()=>{
 for(const reduced of [false,true]){
  const hero=createHero({THREE,flowingTravel:true}),legacy=createHero({THREE});
  for(let i=0;i<=120;i++){
   const time=i/60,onGround=time<.1||time>1.4;
   const input={time,onGround,vy:onGround?0:time<.7?12:-18,reduced,dash:time>=.3&&time<.41?{chain:1,t:time-.3,dur:.11,airborne:true}:null};
   hero.update(input);legacy.update(input);assert(pose(hero.root).every(Number.isFinite));
   if(reduced)assert.deepEqual(pose(hero.root),pose(legacy.root));
  }
  hero.update({time:0,reduced});const fresh=createHero({THREE,flowingTravel:true});fresh.update({time:0,reduced});assert.deepEqual(pose(hero.root),pose(fresh.root));
 }
});
