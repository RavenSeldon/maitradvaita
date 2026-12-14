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

test('planted rear toe stays fixed through a cross while the heel and ankle lift',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');const rig=createDojoFighter(new THREE.Scene());rig.root.scale.setScalar(1.15);rig.root.rotation.y=.7;
 rig.update({time:0});rig.root.updateMatrixWorld(true);
 const rear=rig.root.children.filter(o=>o.name==='contact-sole')[1];
 const toe=()=>new THREE.Vector3(0,-.055,.215).applyMatrix4(rear.matrixWorld),anchor=toe();
 let lifted=false;
 for(let i=1;i<=36;i++){
  rig.update({time:i/60,kata:i<30?{stage:0,hand:1,elapsed:i/60,windup:.12,active:.18,recovery:.2}:null});rig.root.updateMatrixWorld(true);
  assert(toe().distanceTo(anchor)<1e-9,'rear toe must pivot in place, not slide across the mat');
  lifted ||= rear.position.y>.10;
  let low=Infinity;for(let v=0;v<rear.geometry.attributes.position.count;v++){
   const p=new THREE.Vector3().fromBufferAttribute(rear.geometry.attributes.position,v).applyMatrix4(rear.matrixWorld);low=Math.min(low,p.y);
  }
  assert(Math.abs(low-.02*1.15)<1e-7,'turned and rolled sole remains on its original ground plane');
 }
 assert(lifted,'the rear heel drives the cross');
});

test('the open lead palm closes for contact and recovers without changing on a paused repaint',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');const rig=createDojoFighter(new THREE.Scene()),hands=[];
 rig.root.traverse(o=>{if(o.name==='wrapped fist')hands.push(o);});
 rig.update({time:0});
 const fingers=hands[0].children.filter(o=>o.name==='finger hinge');assert.equal(fingers.length,4);
 const open=fingers[0].rotation.x;assert(open<.5,'lead palm is open at rest');
 for(let i=1;i<=15;i++)rig.update({time:i/60,kata:{stage:0,hand:-1,elapsed:i/60,windup:.12,active:.18,recovery:.2}});
 assert(fingers[0].rotation.x>1.9,'fingers close during held contact');
 const held=fingers.map(o=>o.rotation.x);rig.update({time:.25});assert.deepEqual(fingers.map(o=>o.rotation.x),held);
 for(let i=16;i<=90;i++)rig.update({time:i/60});
 assert(fingers[0].rotation.x<.5,'palm reopens after recovery');
});

test('palm planes face outward and keep a shallow silhouette',async()=>{
 const {palmGeometry}=await import('../src/app/dojo-anatomy.js');const geometry=palmGeometry(),p=geometry.attributes.position,n=geometry.attributes.normal;
 for(let i=8;i<24;i++)assert(p.getX(i)*n.getX(i)+p.getZ(i)*n.getZ(i)>0,'palm side normals face outward');
 geometry.computeBoundingBox();const size=geometry.boundingBox.getSize(new THREE.Vector3());assert(size.z<size.x*.6);geometry.dispose();
});


test('the strike reaches through the shoulder and pronates the hand, then settles on its guard',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');const rig=createDojoFighter(new THREE.Scene());
 const arm=rig.root.getObjectByName('continuous sleeve and forearm'),hand=rig.root.getObjectByName('wrapped fist');
 const up=new THREE.Vector3(0,1,0);
 const twist=()=>{
  const elbow=arm.skeleton.bones[1],start=elbow.getWorldPosition(new THREE.Vector3()),end=hand.getWorldPosition(new THREE.Vector3());
  const chest=rig.root.getObjectByName('chest');chest.worldToLocal(start);chest.worldToLocal(end);
  const untwisted=new THREE.Quaternion().setFromUnitVectors(up,end.sub(start).normalize());
  return untwisted.invert().multiply(hand.quaternion).angleTo(new THREE.Quaternion());
 };
 rig.update({time:0});rig.root.updateMatrixWorld(true);
 const restZ=arm.skeleton.bones[0].position.z,restTwist=twist();
 for(let i=1;i<=12;i++)rig.update({time:i/60,kata:{stage:0,hand:-1,elapsed:i/60,windup:.12,active:.18,recovery:.2}});
 rig.root.updateMatrixWorld(true);
 assert(arm.skeleton.bones[0].position.z>restZ+.04,'the shoulder contributes forward reach');
 assert(twist()>restTwist+.6,'knuckles rotate into contact rather than staying at guard orientation');
 const held=hand.quaternion.toArray();rig.update({time:.2});assert.deepEqual(hand.quaternion.toArray(),held,'paused repaint cannot unwind the wrist');
 for(let i=13;i<=100;i++)rig.update({time:i/60});rig.root.updateMatrixWorld(true);
 assert(Math.abs(arm.skeleton.bones[0].position.z-restZ)<1e-6);assert(Math.abs(twist()-restTwist)<1e-5,'wrist settles back to its own guard');
});


test('limb ink stays registered to the deforming surface under a turned and scaled parent',async()=>{
 const {createDojoInk}=await import('../src/app/dojo-materials.js');
 const parent=new THREE.Group();parent.rotation.y=.7;parent.scale.setScalar(1.15);
 const surface=new THREE.MeshToonMaterial(),ink=createDojoInk();
 const limb=createLimb(parent,{name:'outlined arm',upper:.31,lower:.30,materials:[surface],outline:ink,rings:[[0,.08,.08],[.4,.065,.06],[.5,.055,.055],[.6,.06,.06],[1,.04,.04]]});
 const edge=parent.getObjectByName('continuous limb ink');
 for(const target of [[-.12,.6,.25],[0,.45,.9],[-.35,.15,.1]]){
  const start=[-.29,.4,0],{elbow,hand}=solveArm(start,target,[-.34,.13,.18]);limb.update(start,elbow,hand);parent.updateMatrixWorld(true);
  for(let i=0;i<limb.mesh.geometry.attributes.position.count;i++){
   const a=new THREE.Vector3(),b=new THREE.Vector3();limb.mesh.getVertexPosition(i,a);edge.getVertexPosition(i,b);
   a.applyMatrix4(limb.mesh.matrixWorld);b.applyMatrix4(edge.matrixWorld);
   assert(a.distanceTo(b)<1e-8,'ink bind pose follows every deformed surface vertex; only the shader expands its normal');
  }
 }
 assert.equal(edge.castShadow,false,'the ink shell must not add another shadow draw');
 limb.mesh.skeleton.dispose();limb.mesh.geometry.dispose();surface.dispose();ink.dispose();
});


test('every closed hair wedge has outward faces, including downward fringe',async()=>{
 const {animeHairGeometry}=await import('../src/app/dojo-character.js');
 for(const rival of [false,true]){
  const g=animeHairGeometry(rival),p=g.attributes.position,ix=g.index.array;
  // Split by connected vertex indices: the open crown is a separate surface.
  const parent=Array.from({length:p.count},(_,i)=>i);
  const find=i=>parent[i]===i?i:(parent[i]=find(parent[i]));
  for(let i=0;i<ix.length;i+=3){parent[find(ix[i+1])]=find(ix[i]);parent[find(ix[i+2])]=find(ix[i]);}
  const islands=new Map();
  for(let i=0;i<ix.length;i+=3){const key=find(ix[i]);if(!islands.has(key))islands.set(key,[]);islands.get(key).push([...ix.slice(i,i+3)]);}
  let closed=0,open=0;
  for(const triangles of islands.values()){
   const vertices=[...new Set(triangles.flat())],edges=new Map();
   for(const tri of triangles)for(let j=0;j<3;j++){const key=[tri[j],tri[(j+1)%3]].sort((a,b)=>a-b).join(',');edges.set(key,(edges.get(key)||0)+1);}
   const directed=new Set();
   for(const tri of triangles){
    for(let j=0;j<3;j++){const key=tri[j]+','+tri[(j+1)%3];assert(!directed.has(key),'adjacent faces traverse shared edges in opposite directions');directed.add(key);}
    const [a,b,c]=tri.map(v=>new THREE.Vector3().fromBufferAttribute(p,v));
    assert(b.sub(a).cross(c.sub(a)).lengthSq()>1e-14,'no degenerate crown or blade triangle');
   }
   const boundary=[...edges.values()].filter(n=>n===1).length;
   if(boundary){open++;assert.equal(boundary,24,'only the fitted crown base is open');continue;}
   closed++;assert([...edges.values()].every(n=>n===2));
   const centre=new THREE.Vector3();for(const v of vertices)centre.add(new THREE.Vector3().fromBufferAttribute(p,v));centre.divideScalar(vertices.length);
   let volume=0;
   for(const tri of triangles){
    const [a,b,c]=tri.map(v=>new THREE.Vector3().fromBufferAttribute(p,v).sub(centre));
    const normal=b.clone().sub(a).cross(c.clone().sub(a));
    assert(normal.lengthSq()>1e-14,'no degenerate face');
    assert(normal.dot(a)>0,'each convex wedge face points away from its interior');
    volume+=a.dot(b.clone().cross(c))/6;
   }
   assert(volume>1e-8,'closed wedge has positive signed volume');
  }
  assert.equal(open,1);assert.equal(closed,rival?5:10);g.dispose();
 }
});
