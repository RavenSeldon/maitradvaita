import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {createDojoFighter} from '../src/app/dojo-rig.js';
import {DOJO_VIEW,dojoCameraDistance,createDojoFrameHold} from '../src/app/dojo-camera.js';

test('pose-aware camera keeps the complete fighters inside phone and landscape frames',()=>{
  const rigs=[createDojoFighter(new THREE.Scene()),createDojoFighter(new THREE.Scene(),true)];
  rigs.forEach(r=>r.root.scale.setScalar(1.15));
  const focus=new THREE.Vector3(),point=new THREE.Vector3();
  for(const aspect of [1/.95,1/.65,2.4]){
    const camera=new THREE.PerspectiveCamera(42,aspect,.1,140);
    for(let i=0;i<60;i++){
      const time=i/30,angle=i/60*Math.PI*2,separation=1.2+Math.sin(i/60*Math.PI)*3;
      rigs.forEach((rig,j)=>{
        const side=j?1:-1;rig.root.position.set(side*Math.cos(angle)*separation/2,0,side*Math.sin(angle)*separation/2);
        rig.root.rotation.y=-angle-side*Math.PI/2;
        rig.update({time,speed:2,guard:i>40,kata:i<30?{stage:Math.floor(i/10),hand:j?1:-1,elapsed:(i%10)/30,windup:.12,active:.18,recovery:.2}:null,
          dash:i>=30&&i<38?{t:(i-30)/30,x:1,z:-1}:null});
      });
      focus.set(0,1.02,0);
      const distance=dojoCameraDistance(rigs.flatMap(r=>r.framingEnvelopes()),focus,aspect);
      assert(Number.isFinite(distance));
      camera.position.copy(focus).addScaledVector(DOJO_VIEW,distance);camera.lookAt(focus);camera.updateMatrixWorld(true);
      for(const rig of rigs)rig.root.traverse(o=>{
        if(!o.isMesh)return;
        const n=o.geometry.attributes.position.count;
        for(let v=0;v<n;v++){
          o.getVertexPosition(v,point);point.applyMatrix4(o.matrixWorld).project(camera);
          assert(Math.abs(point.x)<.96&&Math.abs(point.y)<.96,`clipped ${o.name||'surface'} at frame ${i}, aspect ${aspect}: ${point.toArray()}`);
        }
      });
    }
  }
});

test('close-range phone framing gives the guard a readable silhouette',()=>{
  const rigs=[createDojoFighter(new THREE.Scene()),createDojoFighter(new THREE.Scene(),true)];
  rigs.forEach((r,i)=>{r.root.scale.setScalar(1.15);r.root.position.x=i?.6:-.6;r.root.rotation.y=i?-Math.PI/2:Math.PI/2;r.update({time:0});});
  const focus=new THREE.Vector3(0,1.02,0),aspect=1/.95,camera=new THREE.PerspectiveCamera(42,aspect,.1,140);
  const distance=dojoCameraDistance(rigs.flatMap(r=>r.framingEnvelopes()),focus,aspect);
  camera.position.copy(focus).addScaledVector(DOJO_VIEW,distance);camera.lookAt(focus);camera.updateMatrixWorld(true);
  for(const rig of rigs){
    let min=Infinity,max=-Infinity;const p=new THREE.Vector3();
    rig.root.traverse(o=>{if(!o.isMesh)return;for(let i=0;i<o.geometry.attributes.position.count;i++){o.getVertexPosition(i,p);p.applyMatrix4(o.matrixWorld).project(camera);min=Math.min(min,p.y);max=Math.max(max,p.y);}});
    assert((max-min)/2>.45,`fighter fills only ${((max-min)/2*100).toFixed(1)}% of phone canvas`);
  }
});

test('camera holds strike framing, freezes on pause and releases consistently across frame rates',()=>{
 const results=[];
 for(const fps of [30,60,120]){
  const frame=createDojoFrameHold();assert.equal(frame({time:0,required:5}),5);
  assert.equal(frame({time:.1,required:7}),7);
  let prior=7;
  for(let i=1;i<=fps;i++){
   const time=.1+i/fps,distance=frame({time,required:5});
   assert(distance>=5&&distance<=prior,'framing contracts monotonically without clipping the pose');
   if(time<=.28)assert.equal(distance,7,'contact holds the widest frame');
   assert.equal(frame({time,required:5}),distance,'paused repaint cannot consume the hold');
   prior=distance;
  }
  assert(prior<5.04,'camera returns to readable close framing');results.push(prior);
 }
 assert(Math.max(...results)-Math.min(...results)<1e-10,'same hold and settling at 30/60/120fps');
});

test('camera protects new extents immediately and resets on a new bout or reduced motion',()=>{
 const frame=createDojoFrameHold();frame({time:4,required:6});
 assert.equal(frame({time:4,required:8}),8,'paused resize still fits the wider pose');
 assert.equal(frame({time:4,required:5}),8,'resize cannot trigger an inward jump');
 assert.equal(frame({time:0,required:4.5}),4.5,'rewinding a bout resets framing');
 frame({time:.1,required:7});
 assert.equal(frame({time:.2,required:4.2,reset:true}),4.2,'new round resets framing');
 frame({time:.3,required:7});
 assert.equal(frame({time:.4,required:5,reduced:true}),5,'Stillness removes camera easing');
});
