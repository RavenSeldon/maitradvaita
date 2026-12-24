import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../xi/vendor/three.min.js';
import {residentGeometry, cuts, joints} from '../xi/3d/city-wardrobe.js';
import {createResident,posePartner,stepFoot} from '../xi/3d/residents.js';
import {createNeighborhood} from '../xi/3d/neighborhood.js';
import {createStreetLife} from '../xi/3d/street-life.js';

test('each city outfit and its guard variant bind to one continuous rig',()=>{
  for(const index of cuts.keys())for(const guard of [false,true]){
    const g=residentGeometry(T,index,guard);
    const {mesh,pose}=createResident(T,index,g);
    const {skinWeight:w,skinIndex:b,position:p}=g.attributes;
    assert.equal(mesh.skeleton.bones.length,joints.length);
    assert.ok(g.index.count/3<18000);
    assert.ok(g.index.array.every(i=>i<p.count));
    assert.ok(b.array.every(i=>i<joints.length));
    for(let i=0;i<p.count;i++){
      assert.ok(Math.abs(w.getX(i)+w.getY(i)-1)<1e-6);
    }
    const point=new T.Vector3();
    for(const t of [0,.25,.5,.8,1]){
      pose({time:t,distance:t,dance:guard?0:t,guard:+guard,reach:guard?t:0});
      mesh.updateMatrixWorld(true);
      for(let i=0;i<p.count;i+=7){
        mesh.getVertexPosition(i,point);
        assert.ok(mesh.boundingSphere.containsPoint(point));
      }
    }
  }
});

test('stance foot stays planted as the body advances and the other shoe clears the pavement',()=>{
  const {pose,mesh}=createResident(T,2);
  const v=new T.Vector3();
  for(let i=0;i<=104;i++){
    const distance=i/100;
    pose({distance});mesh.position.z=distance;mesh.updateMatrixWorld(true);
    for(const side of [-1,1]){
      const step=stepFoot(distance,side);
      const ankle=mesh.skeleton.bones[side<0?9:15];
      ankle.getWorldPosition(v);
      assert.ok(Math.abs(v.y/mesh.scale.y-.104-step.y)<.0001);
      assert.ok(Math.abs(v.z-distance-step.z)<.0001);
      if(i<52&&side>0)assert.ok(Math.abs(v.z-.26)<.0001);
      if(i>52&&side<0)assert.ok(Math.abs(v.z-.78)<.0001);
    }
  }
});

test('blink, gaze and celebration stop under reduced motion',()=>{
  const {pose,mesh}=createResident(T,0),bones=mesh.skeleton.bones;
  pose({time:2.83});assert.ok(bones[3].scale.y<.06);
  const capture=()=>bones.map(b=>[...b.rotation.toArray(),...b.position.toArray(),...b.scale.toArray()]);
  pose({still:true});const base=capture();
  pose({still:true,time:9,distance:.8,look:.5,dance:1,seed:4});
  assert.deepEqual(capture(),base);
});

test('two city scales preserve identity, bound detail and release pooled skeletons',()=>{
  for(const coarse of [true,false]){
    const scene=new T.Scene(),size=coarse?4:6;
    const pool=createNeighborhood(T,scene,{coarse,streetScale:coarse?.05:0});
    const pedestrians=Array.from({length:9},(_,i)=>({x:i*(coarse?20:1),y:0,z:0,a:0}));
    const me={x:0,z:0};
    const visible=()=>scene.children.filter(m=>m.isSkinnedMesh&&m.visible);
    const near=pool.update(pedestrians,me,0);
    assert.equal(near.size,size);
    assert.equal(visible().length,size);
    const first=visible()[0].geometry;
    const id=pool.identity(pedestrians[0]);
    me.x=8;pool.update(pedestrians,me,.05);
    assert.ok(!near.has(pedestrians[0]));
    me.x=0;pool.update(pedestrians.reverse(),me,.1);
    assert.equal(visible()[0].geometry,first);
    assert.equal(pool.identity(pedestrians.at(-1)),id);
    me.y=30;pool.update(pedestrians,me,.2);
    assert.equal(visible().length,0);
    pool.dispose();assert.equal(scene.children.length,0);
  }
});

test('distant commuters keep their colours as foreground people leave the batch',()=>{
  const scene=new T.Scene(),life=createStreetLife({THREE:T,scene,carCount:1,walkerCount:3});
  const coat=scene.getObjectByName('high-collared jackets'),sample=new T.Color();
  const w={x:2,z:0,yaw:0,phase:0,id:4};
  life.walker(2,w);life.commit();coat.getColorAt(2,sample);
  life.walker(0,w);life.commit(1);
  assert.equal(coat.count,1);
  const now=new T.Color();coat.getColorAt(0,now);
  assert.equal(sample.getHex(),now.getHex());
  assert.equal(now.getHex(),new T.Color(cuts[4].cloth).getHex());
});

test('partners meet at the knuckles and recover over planted feet',()=>{
  const pair=[0,1].map(i=>createResident(T,i,residentGeometry(T,i,true)));
  const soles=[];
  for(const phase of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
    const fists=pair.map((student,i)=>{
      const {mesh}=student;
      posePartner(mesh,student,i,phase/2.55,false);
      mesh.updateMatrixWorld(true);
      for(const j of [9,15]){
        const ankle=mesh.skeleton.bones[j].getWorldPosition(new T.Vector3());
        const start=soles[i*16+j]??=ankle;
        assert.ok(start.distanceTo(ankle)<1e-6);
      }
      return mesh.skeleton.bones[6].localToWorld(new T.Vector3(0,-.06,0));
    });
    const d=fists[0].distanceTo(fists[1]);
    if(phase%Math.PI===0)assert.ok(d>.21);
    else assert.ok(d>.074&&d<.114,String(d));
  }
});

test('a passing glance stays on one neighbour, releases and ignores people behind or above',()=>{
  const pool=createNeighborhood(T,new T.Scene());
  const me={x:0,y:0,z:0,face:0},a={x:1.4,z:2,a:Math.PI},b={x:-1,z:1,a:Math.PI};
  pool.update([a],me,0);
  pool.update([a],me,.1);
  const gaze=pool.glance;assert.ok(gaze>.2);
  pool.update([a,b],me,.1);assert.equal(pool.glance,gaze);
  pool.update([a,b],me,.2);assert.ok(pool.glance>gaze);
  for(let i=3;i<=23;i++)pool.update([a,b],me,i/10);
  assert.ok(pool.glance<.001);
  pool.update([b],{...me,y:4},4);assert.equal(pool.glance,0);
  pool.update([b],{...me,face:Math.PI},4.1);assert.equal(pool.glance,0);
  pool.dispose();
});
