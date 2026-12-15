import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {createGroundFlow} from '../xi/3d/travel-motion.js';
import {createHero} from '../xi/3d/hero.js';

const speedAt=t=>t<.4?17*t/.4:t<.8?17:t<1.1?17*(1-(t-.8)/.3):0;
test('ground momentum loads on acceleration, brakes on release and settles consistently across frame rates',()=>{
 const peaks=[];
 for(const fps of [30,60,120]){
  const flow=createGroundFlow();let brake=0,drive=0,last;
  for(let i=0;i<=fps*3;i++){
   const time=i/fps,input={time,speed:speedAt(time)},p={...flow(input)};
   assert(Object.values(p).every(Number.isFinite));assert(p.run>=0&&p.run<=1&&p.brake>=0&&p.brake<=1&&Math.abs(p.drive)<=1);
   assert.deepEqual({...flow(input)},p,'paused repaint holds momentum');
   brake=Math.max(brake,p.brake);drive=Math.max(drive,p.drive);last=p;
  }
  assert(brake>.95&&drive>.6);assert(last.run<1e-6&&last.brake<1e-5&&Math.abs(last.drive)<1e-6);peaks.push(brake);
 }
 assert(Math.max(...peaks)-Math.min(...peaks)<.01);
});

test('airborne, action, reduced-motion and reset gates discard old ground momentum',()=>{
 for(const gate of [{onGround:false},{blocked:true},{reduced:true}]){
  const flow=createGroundFlow();flow({time:0});flow({time:.1,speed:17});flow({time:.2,speed:0});
  assert.deepEqual({...flow({time:.21,speed:0,...gate})},{run:0,drive:0,brake:0});
  assert.deepEqual({...flow({time:.22,speed:0})},{run:0,drive:0,brake:0},'no inherited braking after another action');
  flow({time:.3,speed:17});assert.deepEqual({...flow({time:0})},{run:0,drive:0,brake:0});
 }
});

test('Raven loads stops without moving the physics root or clipping the soles deeply, then returns to rest',()=>{
 for(const fps of [30,60,120]){
  const hero=createHero({THREE,flowingTravel:true}),rig=hero.root.getObjectByName('articulated silhouette');
  const ankles=[];hero.root.traverse(o=>{if(o.name==='ankle')ankles.push(o)});
  let step=0,lowest=0;
  for(let i=0;i<=fps*3;i++){
   const time=i/fps,speed=speedAt(time);step+=speed/fps*1.1;const input={time,speed,step,onGround:true};
   hero.update(input);hero.root.updateMatrixWorld(true);assert.deepEqual(hero.root.position.toArray(),[0,0,0]);
   if(time>.8&&time<1.3)lowest=Math.min(lowest,rig.position.y);
   const matrices=[];hero.root.traverse(o=>matrices.push(...o.matrixWorld.elements));
   assert(matrices.every(Number.isFinite));hero.update(input);hero.root.updateMatrixWorld(true);
   const held=[];hero.root.traverse(o=>held.push(...o.matrixWorld.elements));assert.deepEqual(held,matrices);
   if(time>1.1)for(const ankle of ankles)ankle.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,v=new THREE.Vector3();for(let j=0;j<p.count;j++){
    v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld);assert(v.y>-.035,'stationary boot stays within its sole thickness of the floor');
   }});
  }
  assert(lowest<-.015,'release visibly lowers the centre of mass');
  assert(Math.abs(rig.position.y-Math.sin(3*1.7)*.006)<.00001,'the ordinary idle height returns');
  hero.update({time:3.1,kata:{stage:0,elapsed:.18,windup:.18,active:.12,recovery:.25}});
  assert.equal(hero.root.getObjectByName('left shoulder').rotation.x,-1.52,'authored contact still wins');
 }
});
