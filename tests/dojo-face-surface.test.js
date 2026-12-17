import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import { animeNoseGeometry, createAnimeHead, poseDojoFace } from '../src/app/dojo-character.js';

function surface(g) {
  const p=g.attributes.position, n=g.attributes.normal, ix=g.index.array;
  for(const value of p.array) assert(Number.isFinite(value));
  for(const value of n.array) assert(Number.isFinite(value));
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
  for(let i=0;i<ix.length;i+=3){
    a.fromBufferAttribute(p,ix[i]);b.fromBufferAttribute(p,ix[i+1]);c.fromBufferAttribute(p,ix[i+2]);
    assert(b.sub(a).cross(c.sub(a)).lengthSq()>1e-20,'nondegenerate triangle');
  }
}
for(const rival of [false,true]){
  test('refined nose retains landmarks and valid surface: '+rival,()=>{
    const g=animeNoseGeometry(rival);surface(g);g.computeBoundingBox();
    assert(Math.abs(g.boundingBox.min.y+.058)<1e-6);
    assert(Math.abs(g.boundingBox.max.y-.030)<1e-6);
    assert(Math.abs(g.boundingBox.max.x-(rival?.020:.025))<1e-6);
    assert(g.boundingBox.max.z<=.150001);
  });
  test('rounded eyes retain expression rig and finite surfaces: '+rival,()=>{
    const head=createAnimeHead(new THREE.Group(),{rival,cel:color=>new THREE.MeshBasicMaterial({color})});
    assert.equal(head.userData.expression.eyes.length,2);
    assert.equal(head.userData.expression.gazes.length,2);
    for(const eye of head.userData.expression.eyes){
      for(const o of eye.children)if(o.isMesh&&o.geometry.index)surface(o.geometry);
      assert(Math.abs(Math.abs(eye.position.x)-.066)<1e-9);
    }
    for(const gaze of [-1,0,1])for(const focus of [0,1]){
      poseDojoFace(head,{focus,hurt:1-focus,laugh:focus,gaze,impact:focus});
      for(const eye of head.userData.expression.eyes)assert(eye.scale.y>0&&eye.scale.y<=.72);
      for(const eye of head.userData.expression.gazes)assert(Math.abs(eye.position.x)<=.004);
    }
  });
}
