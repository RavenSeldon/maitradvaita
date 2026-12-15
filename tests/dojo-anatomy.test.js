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
      const weights=geometry.attributes.skinWeight;assert(Math.abs(weights.getX(i)+weights.getY(i)+weights.getZ(i)+weights.getW(i)-1)<1e-7);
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
 const curl=finger=>finger.rotation.x+finger.getObjectByName('distal finger hinge').rotation.x;
 const open=curl(fingers[0]);assert(open<.5,'lead palm is open at rest');
 for(let i=1;i<=15;i++)rig.update({time:i/60,kata:{stage:0,hand:-1,elapsed:i/60,windup:.12,active:.18,recovery:.2}});
 assert(curl(fingers[0])>1.9,'both finger joints close during held contact');
 const held=fingers.map(curl);rig.update({time:.25});assert.deepEqual(fingers.map(curl),held);
 for(let i=16;i<=90;i++)rig.update({time:i/60});
 assert(curl(fingers[0])<.5,'palm reopens after recovery');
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

test('punch shoulders counter-rotate without a shrug or a paused-pose drift',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');
 for(const fps of [30,60,120]){
  const rig=createDojoFighter(new THREE.Scene()),arms=[];
  rig.root.traverse(o=>{if(o.name==='continuous sleeve and forearm')arms.push(o);});
  rig.update({time:0});
  const guard=arms.map(a=>a.skeleton.bones[0].position.clone());
  for(let i=1;i<=Math.round(.2*fps);i++)rig.update({time:i/fps,kata:{stage:0,hand:-1,elapsed:i/fps,windup:.12,active:.18,recovery:.2}});
  const [lead,rear]=arms.map(a=>a.skeleton.bones[0].position);
  assert(lead.z>guard[0].z+.08,'striking shoulder drives through the chest');
  assert(lead.y<guard[0].y,'shoulder settles rather than shrugging upward');
  assert(rear.z<guard[1].z-.025,'opposite shoulder draws back');
  const positions=arms.map(a=>a.skeleton.bones[0].position.toArray());
  rig.update({time:.2,kata:{stage:0,hand:-1,elapsed:.2,windup:.12,active:.18,recovery:.2}});
  assert.deepEqual(arms.map(a=>a.skeleton.bones[0].position.toArray()),positions,'paused frame is unchanged');
 }
});

test('the tailored torso and shoulder wrap share deformation while the waist stays anchored',async()=>{
 const {createTorso}=await import('../src/app/dojo-anatomy.js');
 const parent=new THREE.Group(),material=new THREE.MeshBasicMaterial(),torso=createTorso(parent,{material,outline:material});
 parent.rotation.y=.4;parent.scale.setScalar(1.15);parent.updateMatrixWorld(true);
 const g=torso.mesh.geometry,p=g.attributes.position,before=[];
 for(let i=0;i<p.count;i++){const v=new THREE.Vector3();torso.mesh.getVertexPosition(i,v);before.push(v);}
 torso.update(-1,-.014,.09);parent.updateMatrixWorld(true);
 let moved=0;
 for(let i=0;i<p.count;i++){
  const v=new THREE.Vector3();torso.mesh.getVertexPosition(i,v);assert(v.toArray().every(Number.isFinite));
  const weights=g.attributes.skinWeight;assert(Math.abs(weights.getX(i)+weights.getY(i)+weights.getZ(i)+weights.getW(i)-1)<1e-7);
  if(p.getY(i)<.22||Math.abs(p.getX(i))<.15)assert(v.distanceTo(before[i])<1e-8,'waist and collar stay anchored');
  if(p.getX(i)<-.265&&p.getY(i)>.37){assert(v.z-before[i].z>.085);moved++;}
  const edge=parent.getObjectByName('tailored torso ink'),inkV=new THREE.Vector3();edge.getVertexPosition(i,inkV);assert(inkV.distanceTo(v)<1e-8,'ink follows the same skeleton');
 }
 assert(moved>0);
 assert.equal(torso.mesh.skeleton.bones.length,3);
});

test('SDZ grin follows Laugh, freezes on pause and closes again',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');
 const rig=createDojoFighter(new THREE.Scene()),grin=rig.root.getObjectByName('SDZ grin'),mouth=rig.root.getObjectByName('quiet mouth');
 rig.update({time:0});assert(!grin.visible&&mouth.visible);
 for(let i=1;i<=18;i++)rig.update({time:i/60,laugh:true});
 assert(grin.visible&&!mouth.visible);assert(grin.scale.y>.99);
 const held=grin.scale.y;rig.update({time:.3});assert.equal(grin.scale.y,held);
 for(let i=19;i<=60;i++)rig.update({time:i/60});assert(!grin.visible&&mouth.visible);
});

test('tailored limb surfaces keep outward shading, a smooth UV seam and centred end joints',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');
 const rig=createDojoFighter(new THREE.Scene()),surfaces=[];
 rig.root.traverse(o=>{if(['continuous sleeve and forearm','continuous tailored trouser'].includes(o.name))surfaces.push(o);});
 for(const surface of surfaces){
  const p=surface.geometry.attributes.position,n=surface.geometry.attributes.normal;
  for(let row=0;row<p.count/17;row++){
   const first=row*17,last=first+16;
   assert(new THREE.Vector3().fromBufferAttribute(n,first).distanceTo(new THREE.Vector3().fromBufferAttribute(n,last))<1e-7,'UV seam cannot split its light or ink contour');
   for(let i=first;i<=last;i++)assert(p.getX(i)*n.getX(i)+p.getZ(i)*n.getZ(i)>0,'surface normals face away from the limb axis');
  }
 }
 for(let i=0;i<40;i++){
  const time=i/60;rig.update({time,guard:i>25,dash:i<12?{t:time,x:1,z:0}:null,kata:i>=12&&i<26?{stage:0,hand:-1,elapsed:time-.2,windup:.12,active:.18,recovery:.2}:null});rig.root.updateMatrixWorld(true);
  for(const surface of surfaces){
   const p=surface.geometry.attributes.position,centre=new THREE.Vector3();
   for(let v=0;v<p.count;v++){
    const point=new THREE.Vector3();surface.getVertexPosition(v,point);assert(point.toArray().every(Number.isFinite));
    if(v>=p.count-17&&v<p.count-1)centre.add(point);
   }
   centre.divideScalar(16).applyMatrix4(surface.matrixWorld);
   const length=surface.name==='continuous tailored trouser'?.49:.30;
   const joint=new THREE.Vector3(0,length,0).applyMatrix4(surface.skeleton.bones[1].matrixWorld);
   assert(centre.distanceTo(joint)<1e-6,'wrist and ankle stay centred on their existing joint');
  }
 }
});

test('rear coat panels sweep behind the dodge from a fixed belt hinge and recover without pause drift',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');
 for(const fps of [30,60,120]){
  const rig=createDojoFighter(new THREE.Scene()),body=rig.root.getObjectByName('body'),hems=[];
  rig.root.traverse(o=>{if(o.name==='trailing split hem')hems.push(o);});
  const tip=hem=>{const p=hem.geometry.attributes.position;let index=0;for(let i=1;i<p.count;i++)if(p.getY(i)<p.getY(index))index=i;return new THREE.Vector3().fromBufferAttribute(p,index).applyMatrix4(hem.matrix);};
  rig.update({time:0});rig.root.updateMatrixWorld(true);const rest=hems.map(tip);
  for(let i=1;i<=fps*1.5;i++){
   const time=i/fps,input={time,dash:time<.24?{t:time,x:0,z:-1}:null};rig.update(input);rig.root.updateMatrixWorld(true);
   for(const hem of hems)assert(Math.abs(hem.position.z+.14)<1e-8,'belt hinge remains attached');
   if(Math.abs(time-.2)<1e-8){
    hems.forEach((hem,index)=>{const current=tip(hem);assert(current.z<rest[index].z-.1,'trailing panel clears behind the legs');assert(current.y>rest[index].y+.04,'trailing tip lifts instead of drawing a vertical chair leg');});
    const held=hems.map(h=>h.matrixWorld.elements.slice());rig.update(input);rig.root.updateMatrixWorld(true);assert.deepEqual(hems.map(h=>h.matrixWorld.elements.slice()),held);
   }
  }
  hems.forEach((hem,index)=>assert(tip(hem).distanceTo(rest[index])<.025,'panels settle back into the resting silhouette'));
 }
});

test('the cutaway collar leaves the throat visible while the dodge head lift remains bounded and pauseable',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');
 const {Scene,Vector3}=await import('../xi/vendor/three.min.js');
 for(const rival of [false,true]){
  const rig=createDojoFighter(new Scene(),rival),head=rig.root.getObjectByName('head'),chest=rig.root.getObjectByName('chest'),collar=rig.root.getObjectByName('cutaway standing collar');
  const p=collar.geometry.attributes.position;
  const frontTop=new Vector3(p.getX(32),p.getY(32),p.getZ(32));
  assert(frontTop.y<.57&&p.getY(40)>.62,'open throat retains the tall back collar');
  for(let i=0;i<=90;i++){
   const time=i/60,input={time,guard:i>35,dash:i<15?{t:time,x:0,z:-1}:null};
   rig.update(input);rig.root.updateMatrixWorld(true);
   assert(head.position.y>=.75&&head.position.y<=.770001,'head lift stays attached to the continuous neck');
   const chin=chest.worldToLocal(head.localToWorld(new Vector3(0,-.163,.09)));
   assert(chin.y-frontTop.y>.020,'the front collar keeps at least two centimetres below the chin through guard and dodge');
   const before=head.matrixWorld.elements.slice();rig.update(input);rig.root.updateMatrixWorld(true);
   assert.deepEqual(head.matrixWorld.elements,before,'pause holds the lifted head');
  }
  assert(Math.abs(head.position.y-.75)<.0001,'head settles into its original idle position');
 }
});


test('deeply bent cloth retains its joint cross-section without moving either endpoint',()=>{
  const parent=new THREE.Group(),material=new THREE.MeshStandardMaterial();
  const limb=createLimb(parent,{name:'bend test',upper:.3,lower:.3,materials:[material],
    rings:[[0,.06,.06],[.34,.06,.06],[.5,.06,.06],[.66,.06,.06],[1,.04,.04]]});
  const start=[0,0,0],joint=[0,.3,0];
  for(const degrees of [0,45,90,135,150])for(const heading of [0,.8,2.1]){
    const angle=degrees*Math.PI/180;
    const end=[Math.sin(angle)*Math.sin(heading)*.3,.3+Math.cos(angle)*.3,Math.sin(angle)*Math.cos(heading)*.3];
    limb.update(start,joint,end);parent.updateMatrixWorld(true);
    for(let i=34;i<50;i++){
      const v=new THREE.Vector3();limb.mesh.getVertexPosition(i,v);
      assert(Math.abs(v.distanceTo(new THREE.Vector3(...joint))-.06)<1e-7,
        'elbow and knee cloth must not pinch flat in a deep guard or crouch');
    }
    for(const [row,target] of [[0,start],[4,end]]){
      const centre=new THREE.Vector3();
      for(let i=row*17;i<row*17+16;i++){
        const v=new THREE.Vector3();limb.mesh.getVertexPosition(i,v);centre.add(v);
      }
      centre.divideScalar(16);assert(centre.distanceTo(new THREE.Vector3(...target))<1e-7,
        'the volume correction cannot move the shoulder, wrist, hip or ankle');
    }
  }
  limb.mesh.skeleton.dispose();limb.mesh.geometry.dispose();material.dispose();
});


test('split coat panels follow through independently while the belt and paused pose stay fixed',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');
 for(const fps of [30,60,120]){
  const rig=createDojoFighter(new THREE.Scene()),front=[],back=[];
  rig.root.traverse(o=>{if(o.name==='front split hem')front.push(o);if(o.name==='trailing split hem')back.push(o);});
  const panels=[...front,...back],anchors=panels.map(o=>o.position.toArray());
  rig.update({time:0});let separation=0;
  for(let i=1;i<=fps*2;i++){
   const time=i/fps,kata=time<.5?{stage:0,hand:-1,elapsed:time,windup:.12,active:.18,recovery:.2}:null;
   rig.update({time,kata});
   assert.deepEqual(panels.map(o=>o.position.toArray()),anchors,'all seams remain sewn to the belt');
   if(time>.15&&time<.6)separation=Math.max(separation,Math.abs(front[0].rotation.y-back[0].rotation.y));
   if(Math.abs(time-.3)<1e-8){
    const held=panels.map(o=>o.rotation.toArray());rig.update({time,kata});
    assert.deepEqual(panels.map(o=>o.rotation.toArray()),held,'paused recovery cannot spend cloth follow-through');
   }
  }
  assert(separation>.002,'rear fabric must visibly trail the shorter front panels');
  assert(Math.abs(front[0].rotation.y-back[0].rotation.y)<.003,'fabric settles instead of accumulating twist');
 }
});


test('refined hair surfaces have consistent winding, finite normals and no collapsed triangles',async()=>{
 const {naturalHairGeometry,sweptHairGeometry}=await import('../src/app/dojo-character.js');
 for(const make of [naturalHairGeometry,sweptHairGeometry]){
  const g=make(),p=g.attributes.position,n=g.attributes.normal,ix=g.index.array,directed=new Set(),edges=new Map();
  for(let i=0;i<p.count;i++){
   assert([p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i)].every(Number.isFinite));
   assert(Math.hypot(p.getX(i),p.getY(i)-.035,p.getZ(i))<.31,'hair fits the existing head camera envelope');
  }
  let volume=0;
  for(let i=0;i<ix.length;i+=3){
   const tri=Array.from(ix.slice(i,i+3)),[a,b,c]=tri.map(v=>new THREE.Vector3().fromBufferAttribute(p,v));
   assert(b.clone().sub(a).cross(c.clone().sub(a)).lengthSq()>1e-14,'no collapsed crown or swept-tip triangles');
   volume+=a.dot(b.clone().cross(c))/6;
   for(let j=0;j<3;j++){
    const x=tri[j],y=tri[(j+1)%3],key=x+','+y;assert(!directed.has(key),'neighbours must traverse shared edges in opposite directions');directed.add(key);
    const edge=[x,y].sort((a,b)=>a-b).join(',');edges.set(edge,(edges.get(edge)||0)+1);
   }
  }
  assert(volume>0,'surface points outward');
  assert.equal([...edges.values()].filter(n=>n===1).length,make===naturalHairGeometry?64:24,'only the fitted hairline remains open');
  assert([...edges.values()].every(n=>n<=2));g.dispose();
 }
});

test('cloth relief preserves sewn ends, exposed skin and the shared ink through flexion',()=>{
 const parent=new THREE.Group(),material=new THREE.MeshStandardMaterial();
 const options={name:'folded sleeve',upper:.31,lower:.30,materials:[material],split:.5,
  rings:[[0,.08,.08],[.15,.09,.08],[.25,.08,.07],[.4,.06,.06],[.5,.055,.055],[.7,.05,.04],[1,.04,.04]]};
 const plain=createLimb(parent,options),folded=createLimb(parent,{...options,
  folds:[{at:.25,spread:.1,amount:.016,angle:.7,slant:.05}]});
 const a=plain.mesh.geometry.attributes.position,b=folded.mesh.geometry.attributes.position;
 let sculpted=false;
 for(let i=0;i<a.count;i++){
  const delta=new THREE.Vector3().fromBufferAttribute(a,i).distanceTo(new THREE.Vector3().fromBufferAttribute(b,i));
  assert(delta<=.01601,'fold relief remains bounded');
  if(a.getY(i)===0||a.getY(i)>=.5*(.31+.30)-1e-7)assert(delta<1e-7,'sockets and exposed skin remain unchanged');
  else sculpted ||= delta>.005;
 }
 assert(sculpted,'folds must change the actual silhouette');
 const normals=folded.mesh.geometry.attributes.normal;
 for(let row=0;row<options.rings.length;row++){
  const first=new THREE.Vector3().fromBufferAttribute(normals,row*17),last=new THREE.Vector3().fromBufferAttribute(normals,row*17+16);
  assert(first.distanceTo(last)<1e-7,'the UV seam must not introduce a false crease');
 }
 for(const angle of [0,Math.PI/2,Math.PI*.83]){
  folded.update([0,0,0],[0,.31,0],[Math.sin(angle)*.3,.31+Math.cos(angle)*.3,0]);parent.updateMatrixWorld(true);
  for(let i=0;i<b.count;i++){const v=new THREE.Vector3();folded.mesh.getVertexPosition(i,v);assert(v.toArray().every(Number.isFinite));}
 }
 for(const limb of [plain,folded]){limb.mesh.skeleton.dispose();limb.mesh.geometry.dispose();}material.dispose();
});
