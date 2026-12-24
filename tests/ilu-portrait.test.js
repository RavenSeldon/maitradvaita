import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../xi/vendor/three.min.js';
import {sculptedFace,faceDepth,croppedHair} from '../xi/3d/raven-geometry.js';
import {cuts,residentGeometry} from '../xi/3d/city-wardrobe.js';
import {eyePatch} from '../xi/3d/raven-portrait.js';

test('jaw changes leave orbital landmarks fixed and both lids clear of the skin',()=>{
  const noses=[],widths=[];
  for(const jaw of [-.11,0,.044]){
    const g=sculptedFace(T,jaw),p=g.attributes.position;
    let jawSpan=0;
    for(let i=0;i<p.count;i++){
      if(p.getY(i)<-.14)jawSpan=Math.max(jawSpan,Math.abs(p.getX(i)));
    }
    widths.push(jawSpan);
    noses.push(faceDepth(0,-.022,jaw));
    const eye=eyePatch(T).attributes.position;
    for(let i=0;i<eye.count;i++){
      const gap=eye.getZ(i)-faceDepth(eye.getX(i),eye.getY(i),jaw);
      assert.ok(gap>.0019&&gap<.0041);
    }
  }
  assert.ok(widths[0]<widths[1]&&widths[1]<widths[2]);
  assert.equal(new Set(noses).size,1);
});

test('every outfit carries exactly two eye patches on the blink joint and all pigment follows the skull',()=>{
  for(const index of cuts.keys()){
    const {features,position,skinIndex}=residentGeometry(T,index).attributes;
    assert.equal(features.count,position.count);
    const eyes=[0,0];
    for(let i=0;i<features.count;i++){
      const z=features.getZ(i);
      if(Math.abs(z)===2){
        eyes[z>0?1:0]++;
        assert.equal(skinIndex.getX(i),3);
      }else if(z!==0)assert.equal(skinIndex.getX(i),2);
    }
    assert.ok(eyes[0]>0&&eyes[0]===eyes[1]);
  }
});

test('the silver crop clears the rear of the skull down to the nape',()=>{
  const head=sculptedFace(T),hair=croppedHair(T);
  const target=new T.Mesh(head,new T.MeshBasicMaterial());
  const p=hair.attributes.position,point=new T.Vector3(),forward=new T.Vector3(0,0,1);
  for(let i=0;i<p.count;i++){
    point.fromBufferAttribute(p,i);
    if(point.z>-.09||point.y>.08)continue;
    const ray=new T.Raycaster(point.addScaledVector(forward,-.1),forward);
    const [hit]=ray.intersectObject(target);
    assert.ok(hit&&hit.distance>.099);
  }
});
