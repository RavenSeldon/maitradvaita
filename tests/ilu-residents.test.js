import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../xi/vendor/three.min.js';
import {residentGeometry, cuts, joints} from '../xi/3d/city-wardrobe.js';
import {createResident,stepFoot} from '../xi/3d/residents.js';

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
