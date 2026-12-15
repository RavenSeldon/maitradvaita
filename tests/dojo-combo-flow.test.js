import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {createStrikeArrival,contactSettle} from '../src/app/dojo-motion.js';
import {createDojoFighter} from '../src/app/dojo-rig.js';
const punch=(elapsed,hand=-1)=>({stage:0,hand,elapsed,windup:.12,active:.18,recovery:.2});

test('committed strike arrivals preserve their starting pose, then meet the authored action within 50 ms',()=>{
 for(const fps of [30,60,120]){
  const flow=createStrikeArrival(),pose={left:.15,right:.05,torso:.20};
  flow({time:0,pose});const first=flow({time:.2,kata:punch(.12),pose});
  assert.equal(first.amount,0);assert.deepEqual(first.from,pose);
  let previous=0;
  for(let i=1;i<=Math.ceil(.05*fps)+1;i++){
   const time=.2+i/fps,kata=punch(.12+i/fps),next=flow({time,kata,pose:{left:99}});
   assert(next.amount>=previous&&next.amount<=1);previous=next.amount;
   if(next.from)assert.deepEqual(next.from,pose,'arrival origin cannot drift as the rig moves');
   assert.deepEqual(flow({time,kata,pose:{left:123}}),next,'paused redraw cannot advance');
  }
  assert.equal(previous,1);
  const next=flow({time:.7,kata:punch(.12,1),pose});assert.equal(next.amount,0);
  assert.equal(flow({time:.71,kata:null,pose}).from,null,'interruptions release the arrival');
  flow({time:.8,kata:punch(.12),pose});
  assert.equal(flow({time:.81,kata:punch(.13),pose,reduced:true}).from,null);
  assert.equal(flow({time:0,pose}).from,null,'restart discards old history');
  flow({time:.1,kata:punch(0),pose});
  assert.equal(flow({time:.22,kata:punch(.12),pose}).from,null,'observed wind-ups retain exact contact keys');
 }
});

test('rapid committed punches carry each fist without a first-frame teleport and still settle',()=>{
 for(const fps of [30,60,120]){
  const rig=createDojoFighter(new THREE.Scene()),hands=[];
  rig.root.traverse(o=>{if(o.name==='wrapped fist')hands.push(o)});
  let before=null,largestArrival=0;const starts=[.2,.2+13/30,.2+26/30];
  for(let i=0;i<=fps*3;i++){
   const time=i/fps,index=starts.findLastIndex(t=>time>=t-1e-8),age=index<0?Infinity:time-starts[index];
   const input={time,quiet:true,kata:age<.38?punch(.12+Math.max(0,age),index%2?1:-1):null};
   rig.update(input);rig.root.updateMatrixWorld(true);
   const points=hands.map(o=>o.getWorldPosition(new THREE.Vector3()));
   assert(points.every(v=>v.toArray().every(Number.isFinite)));
   if(before&&starts.some(t=>Math.abs(time-t)<1e-8))largestArrival=Math.max(largestArrival,...points.map((p,j)=>p.distanceTo(before[j])));
   const held=hands.map(o=>o.matrixWorld.elements.slice());rig.update(input);rig.root.updateMatrixWorld(true);
   assert.deepEqual(hands.map(o=>o.matrixWorld.elements.slice()),held);
   before=points;
  }
  assert(largestArrival<.035,`arrival cannot teleport a fist: ${largestArrival} at ${fps} Hz`);
  const rest=createDojoFighter(new THREE.Scene());rest.update({time:3,quiet:true});rest.root.updateMatrixWorld(true);
  const neutral=[];rest.root.traverse(o=>{if(o.name==='wrapped fist')neutral.push(o.getWorldPosition(new THREE.Vector3()))});
  assert(before.every((v,i)=>v.distanceTo(neutral[i])<.002),'combo settles into its original guard');
 }
});

test('impact settles through the knees with bounded load, planted toes and no wall-clock motion',()=>{
 const contact={at:.1,strength:1,kind:'hit'};
 assert.equal(contactSettle(.1,contact),0);assert.equal(contactSettle(.62,contact),0);
 assert.equal(contactSettle(.21,contact),1);assert.equal(contactSettle(.21,contact,true),0);
 for(const fps of [30,60,120]){
  const rig=createDojoFighter(new THREE.Scene());rig.update({time:0,quiet:true});rig.root.updateMatrixWorld(true);
  const body=rig.root.getObjectByName('body'),soles=rig.root.children.filter(o=>o.name==='contact-sole');
  const toe=o=>new THREE.Vector3(0,-.055,.215).applyMatrix4(o.matrixWorld),anchors=soles.map(toe),height=body.position.y;
  let lowest=height;
  for(let i=1;i<=fps;i++){
   const time=i/fps,input={time,quiet:true,contact};rig.update(input);rig.root.updateMatrixWorld(true);lowest=Math.min(lowest,body.position.y);
   assert(contactSettle(time,contact)>=0&&contactSettle(time,contact)<=1);
   assert(soles.every((o,j)=>toe(o).distanceTo(anchors[j])<1e-8));
   const held=body.position.toArray();rig.update(input);assert.deepEqual(body.position.toArray(),held);
  }
  assert(lowest<height-.05&&lowest>height-.075,'visible, bounded knee compression');
  assert(Math.abs(body.position.y-height)<.001,'impact releases into the original stance');
 }
});
