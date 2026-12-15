import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {createHero} from '../xi/3d/hero.js';
import {createCombatFacing} from '../xi/3d/travel-motion.js';
import {KATA_MOVES} from '../xi/3d/light-kata-state.js';
const snapshot=hero=>{
 const root=hero.root,nodes=['chest','head','left hip','right hip','left shoulder','right shoulder'].map(name=>{const n=root.getObjectByName(name);assert(n,name);return n;});
 for(const side of ['left','right']){
  const hip=root.getObjectByName(side+' hip'),arm=root.getObjectByName(side+' shoulder');
  nodes.push(hip.getObjectByName('knee'),hip.getObjectByName('ankle'),arm.getObjectByName('elbow'),arm.getObjectByName('hand'));
 }
 const rig=root.getObjectByName('articulated silhouette');return [...nodes.flatMap(n=>n.rotation.toArray().slice(0,3)),rig.position.y,rig.position.z];
};
const matrixPose=hero=>{hero.root.updateMatrixWorld(true);const a=[];hero.root.traverse(o=>a.push(...o.matrixWorld.elements));return a;};
const kata=(stage,elapsed)=>({stage,elapsed,...KATA_MOVES[stage]});

test('city turns lead with the gaze and accept load through the legs without rotating the physics root',()=>{
 for(const fps of [30,60,120]){
  const turn=createHero({THREE,flowingTravel:true}),straight=createHero({THREE,flowingTravel:true});
  for(let i=0;i<=fps;i++){
   const time=i/fps,yaw=time*1.2;turn.root.rotation.y=yaw;straight.root.rotation.y=yaw;
   const input={time,speed:10,step:0,heading:yaw+.5};turn.update(input);straight.update({...input,heading:yaw});
   assert.equal(turn.root.rotation.y,yaw);assert.deepEqual(turn.root.position.toArray(),[0,0,0]);
  }
  assert(turn.root.getObjectByName('head').rotation.y-straight.root.getObjectByName('head').rotation.y>.3);
  const pose=matrixPose(turn);turn.update({time:1,speed:10,step:0,heading:1.7});assert.deepEqual(matrixPose(turn),pose);
  const still=createHero({THREE,flowingTravel:true});for(let i=0;i<=fps;i++)still.update({time:i/fps,speed:10,step:0});
  assert(turn.root.getObjectByName('articulated silhouette').position.y<still.root.getObjectByName('articulated silhouette').position.y-.005);
  turn.root.rotation.y=Math.PI-.01;turn.update({time:2,speed:10,heading:-Math.PI+.01});
  assert(snapshot(turn).every(Number.isFinite));
 }
});

test('running and flash-step poses carry into every strike, then reach exact authored contact',()=>{
 for(const fps of [30,60,120])for(const stage of [0,1,2]){
  const hero=createHero({THREE,flowingTravel:true}),reference=createHero({THREE});
  for(let i=0;i<=fps/2;i++)hero.update({time:i/fps,speed:12,step:i/fps*11});
  hero.update({time:.6,dash:{chain:1,t:.04,dur:.11}});const before=snapshot(hero);
  hero.update({time:.6+1/fps,kata:kata(stage,0)});assert.deepEqual(snapshot(hero),before,'no idle frame at combat entry');
  for(let i=1;i/fps<KATA_MOVES[stage].windup;i++)hero.update({time:.6+1/fps+i/fps,kata:kata(stage,i/fps)});
  const contact={time:1.2,kata:kata(stage,KATA_MOVES[stage].windup)};hero.update(contact);reference.update(contact);
  for(const name of ['chest','head','left shoulder','right shoulder','left hip','right hip'])assert.deepEqual(hero.root.getObjectByName(name).rotation.toArray(),reference.root.getObjectByName(name).rotation.toArray(),name);
  const pose=matrixPose(hero);hero.update(contact);assert.deepEqual(matrixPose(hero),pose);
 }
});

test('interrupted combat releases continuously, can be re-entered, and resets cleanly',()=>{
 for(const fps of [30,60,120]){
  const hero=createHero({THREE,flowingTravel:true});hero.update({time:1,kata:kata(0,.15)});let previous=snapshot(hero);
  hero.update({time:1+1/fps});assert.deepEqual(snapshot(hero),previous,'exit begins at the displayed contact');
  for(let i=2;i<=fps/2;i++){
   hero.update({time:1+i/fps});const current=snapshot(hero);assert(Math.max(...current.map((v,j)=>Math.abs(v-previous[j])))<.85);previous=current;
  }
  hero.update({time:2,kata:kata(1,.19)});hero.update({time:2.02});hero.update({time:2.05});const before=snapshot(hero);
  hero.update({time:2.06,kata:kata(2,0)});assert.deepEqual(snapshot(hero),before,'counter starts from the released pose');
  hero.update({time:0});const fresh=createHero({THREE,flowingTravel:true});fresh.update({time:0});assert.deepEqual(matrixPose(hero),matrixPose(fresh));
 }
});

test('reduced motion keeps the shared rig and action overrides still own their pose',()=>{
 const hero=createHero({THREE,flowingTravel:true}),legacy=createHero({THREE});
 for(let i=0;i<=90;i++){
  const time=i/60;hero.root.rotation.y=legacy.root.rotation.y=time;
  const input={time,reduced:true,heading:time+.5,kata:i>=10&&i<40?kata(0,(i-10)/60):null};
  hero.update(input);legacy.update(input);assert.deepEqual(matrixPose(hero),matrixPose(legacy));
 }
 const a=createHero({THREE,flowingTravel:true}),b=createHero({THREE,flowingTravel:true});a.update({time:1,kata:kata(0,.15)});b.update({time:1});
 for(const override of [{laserPose:1},{travelBlocked:true},{dash:{knock:true,t:.02,dur:.2}}]){
  a.update({time:2,...override});b.update({time:2,...override});
  // No recovery offset is carried into the independently controlled body position.
  assert.equal(a.root.getObjectByName('articulated silhouette').position.z,b.root.getObjectByName('articulated silhouette').position.z);
 }
});


test('combat facing crosses angle wrap without an input snap and aligns before every contact',()=>{
 for(const fps of [30,60,120])for(const stage of [0,1,2]){
  const flow=createCombatFacing(),from=Math.PI-.3,yaw=-Math.PI+.3;
  let face=flow({face:from,yaw,kata:kata(stage,0)});assert.equal(face,from);
  for(let i=1;i/fps<=KATA_MOVES[stage].windup+.04;i++){
   const input={face,yaw,kata:kata(stage,i/fps)},next=flow(input);
   assert(next>=face-1e-9&&next<=from+.6+1e-9,'short, monotonic turn');
   assert.equal(flow(input),next,'pause holds facing');face=next;
  }
  assert(Math.abs(Math.atan2(Math.sin(face-yaw),Math.cos(face-yaw)))<1e-9);
  assert.equal(flow({face,yaw,kata:null}),face);
  assert.equal(flow({face:0,yaw:1,kata:kata(stage,0),reduced:true}),1);
  assert.equal(flow({face:2,yaw:1,kata:kata(stage,-.01)}),2,'rewound phase captures new heading');
 }
});
