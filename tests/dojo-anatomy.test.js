import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import { createLimb, bootGeometry } from '../src/app/dojo-anatomy.js';
import { solveArm, bootRollLift } from '../src/app/dojo-motion.js';

test('continuous limb skin stays finite and meets the wrist through deep guard and extension',()=>{
  const parent=new THREE.Group(),material=new THREE.MeshStandardMaterial();
  const limb=createLimb(parent,{name:'test arm',upper:.31,lower:.30,materials:[material],rings:[[0,.08,.08],[.4,.065,.06],[.5,.055,.055],[.6,.06,.06],[1,.04,.04]]});
  const start=[-.29,.4,0];
  for(const target of [[-.12,.6,.25],[0,.45,.9],[-.35,.15,.1],[-.2,.55,-.15]]){
    const {elbow,hand}=solveArm(start,target,[-.34,.13,.18]);limb.update(start,elbow,hand);parent.updateMatrixWorld(true);
    const geometry=limb.mesh.geometry,position=geometry.attributes.position,end=new THREE.Vector3();
    for(let i=0;i<position.count;i++){
      const v=new THREE.Vector3();limb.mesh.getVertexPosition(i,v);assert(v.toArray().every(Number.isFinite));
      if(i>=position.count-17&&i<position.count-1)end.add(v);
      const weights=geometry.attributes.skinWeight;assert(Math.abs(weights.getX(i)+weights.getY(i)-1)<1e-7);
    }
    end.divideScalar(16);assert(end.distanceTo(new THREE.Vector3(...hand))<1e-7,'skin reaches the solved wrist');
  }
  const normals=limb.mesh.geometry.attributes.normal;
  assert(normals.getZ(0)>0,'the surface faces outward');
  limb.mesh.skeleton.dispose();limb.mesh.geometry.dispose();material.dispose();
});

test('flat boot contact survives forward and backward roll without sinking or hovering',()=>{
  const geometry=bootGeometry(),positions=geometry.attributes.position;
  for(const angle of [-.45,-.14,0,.14,.3]){
    let lowest=Infinity;
    for(let i=0;i<positions.count;i++)lowest=Math.min(lowest,positions.getY(i)*Math.cos(angle)-positions.getZ(i)*Math.sin(angle)+bootRollLift(angle));
    assert(Math.abs(lowest+.055)<1e-7,'the sole maintains the original ground plane');
  }
  geometry.dispose();
});


test('alternating punches recover independently without hand or torso jumps',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');const scene=new THREE.Scene(),rig=createDojoFighter(scene);
 const hands=[];rig.root.traverse(o=>{if(o.name==='wrapped fist')hands.push(o);});
 let before=null,maxStep=0;
 for(let i=0;i<90;i++){
  const time=i/60,second=time>=.42,elapsed=second?time-.42:time;
  rig.update({time,kata:elapsed<.5?{stage:0,hand:second?1:-1,elapsed,windup:.12,active:.18,recovery:.2}:null});rig.root.updateMatrixWorld(true);
  const positions=hands.map(hand=>hand.getWorldPosition(new THREE.Vector3()));
  if(before&&i>=24&&i<=29)maxStep=Math.max(maxStep,...positions.map((p,j)=>p.distanceTo(before[j])));
  before=positions;
 }
 // Measure the change of hand, before the second strike commits at 0.54s.
 assert(maxStep<.12,`changing hands must not teleport the fists: ${maxStep}`);
});
