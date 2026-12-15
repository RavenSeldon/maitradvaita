import { animeNoseGeometry } from '../src/app/dojo-character.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {createDojoFighter} from '../src/app/dojo-rig.js';
import {kickChamber} from '../src/app/dojo-motion.js';

const kick=elapsed=>({stage:2,elapsed,windup:.66,active:.18,recovery:.2});
test('kick chambers before contact and on recoil, with no extra extension at the hit boundary',()=>{
 assert(kickChamber(kick(.55))>.8);
 for(const elapsed of [-.1,0,.66,.70,.83,1.04,2])assert.equal(kickChamber(kick(elapsed)),0);
 assert(kickChamber(kick(.94))>.6);
 for(let i=0;i<=1100;i++){
  const a=kickChamber(kick(i/1000)),b=kickChamber(kick((i+1)/1000));
  assert(a>=0&&a<=1);assert(Math.abs(a-b)<.025,'chamber has no discontinuity');
 }
 assert.equal(kickChamber({...kick(.55),stage:0}),0);assert.equal(kickChamber(null),0);
});

test('closed folded hems have two faces at every edge and finite outward normals',()=>{
 for(const rival of [false,true]){
  const rig=createDojoFighter(new THREE.Scene(),rival),hems=[];
  rig.root.traverse(o=>{if(/^(front|trailing) split hem$/.test(o.name))hems.push(o);});
  assert.equal(hems.length,4);
  for(const hem of hems){
   const {position:p,normal:n}=hem.geometry.attributes,ix=hem.geometry.index.array,edges=new Map();
   for(let i=0;i<ix.length;i+=3)for(const [a,b]of [[ix[i],ix[i+1]],[ix[i+1],ix[i+2]],[ix[i+2],ix[i]]]){
    const key=[Math.min(a,b),Math.max(a,b)].join(':');edges.set(key,(edges.get(key)||0)+1);
   }
   assert([...edges.values()].every(n=>n===2),'lining and hem must form a closed surface');
   for(let i=0;i<p.count;i++)assert([p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i)].every(Number.isFinite));
   const half=p.count/2;assert(Math.abs(Math.abs(p.getZ(0)-p.getZ(half))-.006)<1e-7);
   const zNormal=n.getZ(3*7+3);assert(hem.name==='front split hem'?zNormal>0:zNormal<0);
  }
 }
});

test('facial action blends pause exactly and return to the original neutral expression',()=>{
 for(const rival of [false,true]){
  const rig=createDojoFighter(new THREE.Scene(),rival);rig.update({time:0,quiet:true});
  const face=rig.root.getObjectByName('head').userData.expression;
  const read=()=>({eyes:face.eyes.map(o=>o.scale.y),brows:face.brows.map(({brow})=>[brow.position.y,brow.rotation.z])});
  const neutral=read();
  for(let i=1;i<=20;i++)rig.update({time:i/60,guard:true,quiet:true});
  assert(read().eyes[0]<neutral.eyes[0]);const guarded=read();rig.update({time:20/60,quiet:true});assert.deepEqual(read(),guarded);
  for(let i=21;i<=40;i++)rig.update({time:i/60,hurt:true,quiet:true});
  assert(read().eyes[0]<guarded.eyes[0]);
  for(let i=41;i<=60;i++)rig.update({time:i/60,laugh:true,quiet:true});
  assert(read().brows[0][0]>neutral.brows[0][0]);
  for(let i=61;i<=180;i++)rig.update({time:i/60,quiet:true});
  assert(Math.abs(read().eyes[0]-neutral.eyes[0])<1e-8);
 }
});

test('kick keeps its support toe planted and settles both feet after interruption',()=>{
 for(const fps of [30,60,120]){
  const rig=createDojoFighter(new THREE.Scene(),true);rig.update({time:0,quiet:true});rig.root.updateMatrixWorld(true);
  const feet=rig.root.children.filter(o=>o.name==='contact-sole');
  const anchor=new THREE.Vector3(0,-.055,.215).applyMatrix4(feet[1].matrixWorld);
  const rest=feet[0].position.clone();let lifted=false,previous=null;
  for(let i=1;i<=fps*2;i++){
   const time=i/fps;rig.update({time,quiet:true,kata:time<.6?kick(time):null});rig.root.updateMatrixWorld(true);
   const toe=new THREE.Vector3(0,-.055,.215).applyMatrix4(feet[1].matrixWorld);
   assert(toe.distanceTo(anchor)<1e-8,'support toe stays fixed through chamber/cancellation');
   if(feet[0].position.y>rest.y+.15)lifted=true;
   if(previous&&time>=.6)assert(feet[0].position.distanceTo(previous)<.15,'interrupted kick cannot snap to the floor');
   previous=feet[0].position.clone();
   if(i===Math.round(fps*.5)){
    const held=feet.map(o=>o.matrixWorld.elements.slice());rig.update({time,quiet:true,kata:kick(time)});rig.root.updateMatrixWorld(true);
    assert.deepEqual(feet.map(o=>o.matrixWorld.elements.slice()),held);
   }
  }
  assert(lifted);assert(feet[0].position.distanceTo(rest)<.001);
 }
});


test('OS reduced motion omits the added chamber while Stillness retains deliberate kick movement',()=>{
 const heights=[];
 for(const reduced of [false,true]){
  const rig=createDojoFighter(new THREE.Scene(),true);rig.update({time:0,reduced,quiet:true});
  for(let i=1;i<=66;i++)rig.update({time:i/120,kata:kick(i/120),reduced,quiet:true});
  heights.push(rig.root.children.find(o=>o.name==='contact-sole').position.y);
 }
 assert(heights[0]-heights[1]>.2);assert(Math.abs(heights[1]-.075)<1e-8);
});


test('sculpted nose surfaces face outward with distinct bounded profiles',()=>{
 const widths=[];
 for(const rival of [false,true]){
  const g=animeNoseGeometry(rival),p=g.attributes.position,ix=g.index;
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
  for(let i=0;i<ix.count;i+=3){
   a.fromBufferAttribute(p,ix.getX(i));b.fromBufferAttribute(p,ix.getX(i+1));c.fromBufferAttribute(p,ix.getX(i+2));
   assert(b.sub(a).cross(c.sub(a)).z>0,'front faces must be nondegenerate and outward');
  }
  g.computeBoundingBox();const size=g.boundingBox.getSize(new THREE.Vector3());
  assert(size.z>.03&&size.z<.05);assert(size.y<.10);
  assert(Array.from(g.attributes.normal.array).every(Number.isFinite));
  widths.push(size.x);g.dispose();
 }
 assert(widths[0]>widths[1]);
});
