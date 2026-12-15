import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {dodgeBrakeLoad,createDodgeFlow} from '../src/app/dojo-motion.js';
import {createDojoFighter} from '../src/app/dojo-rig.js';

test('dodge braking has a bounded smooth load and requires an observed dodge end',()=>{
 assert.equal(dodgeBrakeLoad(-1),0);assert.equal(dodgeBrakeLoad(0),0);assert.equal(dodgeBrakeLoad(.36),0);
 assert(Math.abs(dodgeBrakeLoad(.07)-1)<1e-12);
 assert(dodgeBrakeLoad(.00001)<1e-6);assert(dodgeBrakeLoad(.35999)<1e-6);
 for(let i=0;i<360;i++){const a=dodgeBrakeLoad(i/1000),b=dodgeBrakeLoad((i+1)/1000);assert(a>=0&&a<=1);assert(Math.abs(a-b)<.025);}
 const flow=createDodgeFlow();assert.equal(flow({time:0}).brake,0);assert.equal(flow({time:1}).brake,0);
 assert.equal(flow({time:1.1,dash:{t:.1,x:1,z:0}}).brake,0);
 assert.equal(flow({time:1.24}).brake,0);
 const loaded=flow({time:1.31});assert(loaded.brake>.99);assert.deepEqual(flow({time:1.31}),loaded);
 assert.equal(flow({time:1.32,dash:{t:0,x:-1,z:0}}).brake,0,'a new dodge owns the motion');
 assert.equal(flow({time:1.35,reduced:true}).brake,0);assert.equal(flow({time:0}).brake,0);
});

test('stopping compression loads fixed feet, freezes on pause and settles across frame rates',()=>{
 const recovered=[];
 for(const fps of [30,60,120]){
  const rig=createDojoFighter(new THREE.Scene());rig.update({time:0,quiet:true,dash:{t:0,x:1,z:0}});rig.root.updateMatrixWorld(true);
  const body=rig.root.getObjectByName('body'),feet=rig.root.children.filter(o=>o.name==='contact-sole');
  const anchors=feet.map(o=>new THREE.Vector3(0,-.055,.215).applyMatrix4(o.matrixWorld));
  let ending=null,loaded=Infinity;
  for(let i=1;i<=fps;i++){
   const time=i/fps,input={time,quiet:true,dash:time<.24?{t:time,x:1,z:0}:null};
   rig.update(input);rig.root.updateMatrixWorld(true);
   if(time>=.24&&ending===null)ending=body.position.y;
   if(time>=.28&&time<=.36)loaded=Math.min(loaded,body.position.y);
   feet.forEach((o,j)=>assert(new THREE.Vector3(0,-.055,.215).applyMatrix4(o.matrixWorld).distanceTo(anchors[j])<1e-8,'weight is accepted above existing sole contacts'));
   const held=body.matrixWorld.elements.slice();rig.update(input);rig.root.updateMatrixWorld(true);assert.deepEqual(body.matrixWorld.elements,held);
  }
  assert(loaded<ending-.004,'the knees accept the stop before rising');assert(body.position.y>.884,'stance settles without an idle bounce');recovered.push(body.position.y);
 }
 assert(Math.max(...recovered)-Math.min(...recovered)<.001);
});
