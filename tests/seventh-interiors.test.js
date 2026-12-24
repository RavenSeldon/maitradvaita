import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../xi/vendor/three.min.js';
import { createHero } from '../xi/3d/hero.js';
import { createStreetLife } from '../xi/3d/street-life.js';
import { faceDepth } from '../xi/3d/raven-geometry.js';
import { beginBout, createBout, stepBout } from '../src/core/dojo.js';
import { canRequestRelease, createDojoInput } from '../src/core/dojo-input.js';

test('both eyes follow the facial surface and the blink follows only the pose clock',()=>{
  const hero=createHero({THREE:T}),eyes=hero.root.getObjectByName('amethyst eyes');
  const p=eyes.geometry.attributes.position, aperture=eyes.material.uniforms.aperture;
  for(let i=0;i<p.count;i++){
    const depth=p.getZ(i)-faceDepth(p.getX(i),p.getY(i));
    assert(depth>.0019&&depth<.0041);
  }
  for(const time of [3.7,3.7]){hero.update({time});assert(aperture.value<.001);}
  hero.update({time:3.7,reduced:true});assert.equal(aperture.value,1);
  hero.update({time:0});assert.equal(aperture.value,1);
});

test('the street cast keeps twelve draws and each shoe meets its articulated leg',()=>{
  const scene=new T.Scene(),cast=createStreetLife({THREE:T,scene,carCount:2,walkerCount:4});
  assert.equal(cast.drawCalls,12);
  const trousers=scene.getObjectByName('trousers'),shoes=scene.getObjectByName('walking shoes');
  const m=new T.Matrix4();
  for(let frame=0;frame<90;frame++){
    const phase=frame*Math.PI/45;
    for(let i=0;i<2;i++)cast.car(i,{x:2,z:3,yaw:phase,danfo:i===1});
    for(let i=0;i<4;i++)cast.walker(i,{x:i,z:2,yaw:phase,phase:phase+i});
    cast.commit();
    for(let k=0;k<8;k++){
      trousers.getMatrixAt(k*2+1,m);
      const ankle=new T.Vector3(0,-1,0).applyMatrix4(m);
      shoes.getMatrixAt(k,m);
      const foot=new T.Vector3().setFromMatrixPosition(m);
      assert(foot.y>=.08499&&ankle.distanceTo(foot)<.00001);
    }
  }
});

test('Release follows the same recovery boundary for buttons and buffered input',()=>{
  for(const stepped of [true,false])for(const cooldown of [0,.05,.1,.101]){
    const s=createBout('feather',stepped);beginBout(s);
    Object.assign(s.player,{charge:3,cooldown});
    const intent=createDojoInput(),enabled=canRequestRelease(s);
    const result=intent.request(s,'release');
    assert.equal(enabled,result!=='ignored');
    assert.equal(enabled,cooldown===0||(!stepped&&cooldown<=.1));
    for(let i=0;i<10;i++){stepBout(s,1/60);intent.flush(s);}
    assert.equal(s.releases,enabled?1:0);
  }
});

import { hallStructure } from '../src/app/dojo-architecture.js';
test('hall batches preserve rod ends and leave shadows, glass and the fallback skyline independent',()=>{
  const scene=new T.Scene(),city=new T.Group(),geometries=new Set();
  scene.add(city);
  const {box,rod,bake}=hallStructure(T,scene,geometries);
  const steel=new T.MeshBasicMaterial(),glass=new T.MeshBasicMaterial({transparent:true});
  const deck=box(16,.06,10,steel,0,0,0);deck.receiveShadow=true;
  for(let i=0;i<3;i++){
    rod([i,2,0],[i+1,3,-2],.03,steel);
    box(2,1,1,glass,i,0,0);
    city.add(box(1,2,3,steel,i,1,0));
  }
  bake(city);bake(scene);
  assert.equal(city.children.length,1);assert.equal(city.children[0].count,3);
  assert.equal(scene.children.filter(o=>o.material===glass).length,3);
  assert.equal(deck.parent,scene);
  const batch=scene.children.find(o=>o.isInstancedMesh),matrix=new T.Matrix4();
  assert.equal(batch.count,3);batch.getMatrixAt(1,matrix);
  for(const [y,end] of [[-.5,[1,2,0]],[.5,[2,3,-2]]])
    assert.ok(new T.Vector3(0,y,0).applyMatrix4(matrix).distanceTo(new T.Vector3(...end))<1e-6);
});
