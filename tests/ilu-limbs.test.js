import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../xi/vendor/three.min.js';
import {createHero} from '../xi/3d/hero.js';

test('continuous limb skins close at both ends and track the actual wrist and ankle',()=>{
  const hero=createHero({THREE:T}),limbs=[];
  hero.root.traverse(o=>{if(o.name.startsWith('continuous '))limbs.push(o);});
  assert.equal(limbs.length,4);
  for(const {geometry:g} of limbs){
    const edges=new Map(),idx=g.index.array;
    for(let i=0;i<idx.length;i+=3)for(let k=0;k<3;k++){
      const a=idx[i+k],b=idx[i+(k+1)%3],key=[Math.min(a,b),Math.max(a,b)].join('/');
      edges.set(key,(edges.get(key)||0)+1);
    }
    assert.ok([...edges.values()].every(n=>n===2));
  }
  for(const state of [{time:0},{time:.5,speed:8,step:1.2},{time:.6,riding:true},
    ...[0,1,2].map(stage=>({time:1+stage,kata:{stage,elapsed:.11,windup:.22,active:.12,recovery:.26}}))]){
    hero.update(state);hero.root.updateMatrixWorld(true);
    for(const m of limbs){
      const boot=m.name.endsWith('trouser');
      const end=m.parent.getObjectByName(boot?'ankle':'hand').getWorldPosition(new T.Vector3());
      const {position:p,normal,pattern}=m.geometry.attributes;
      assert.ok(normal.array.every(Number.isFinite));
      const center=new T.Vector3();
      let count=0;
      for(let j=p.count-1;j>=0&&pattern.getY(j)===pattern.getY(p.count-1);j--){
        center.add(new T.Vector3().fromBufferAttribute(p,j));count++;
      }
      center.divideScalar(count).applyMatrix4(m.matrixWorld);
      assert.ok(end.distanceTo(center)<.016);
    }
    const versions=limbs.map(m=>m.geometry.attributes.position.version);
    hero.update(state);
    assert.deepEqual(limbs.map(m=>m.geometry.attributes.position.version),versions);
  }
});

test('a ghost freezes its own copy of a bent sleeve and does not own the live geometry',()=>{
  const hero=createHero({THREE:T}),trail=hero.silhouette(new T.MeshBasicMaterial());
  const elbow=hero.root.getObjectByName('right shoulder').getObjectByName('elbow');
  const points=trail.children[0].geometry.attributes.position.array;
  const first=points.slice();
  hero.update({time:1,riding:true});
  assert.ok(Math.abs(elbow.rotation.x)>1);
  assert.ok(first.every((v,i)=>v===points[i]));
  trail.userData.capture();
  assert.ok(first.some((v,i)=>v!==points[i]));
  const sleeve=hero.root.getObjectByName('continuous sleeve');
  sleeve.geometry.addEventListener('dispose',()=>assert.fail('ghost released live geometry'));
  trail.userData.dispose();
});

test('a glance turns the eyes and head without steering or changing an action pose',()=>{
  const hero=createHero({THREE:T}),control=createHero({THREE:T});
  const read=h=>h.root.getObjectByName('head').rotation.y;
  const pupils=h=>h.root.getObjectByName('amethyst eyes').material.uniforms.gaze.value;
  for(const [i,state] of [{},{riding:true},{reduced:true},{speed:8},{onGround:false},
    {kata:{stage:0,elapsed:.18,windup:.18,active:.12,recovery:.25}}].entries()){
    hero.update({...state,time:i,glance:.7});control.update({...state,time:i});
    if(i===0){
      assert.ok(read(hero)>read(control)&&pupils(hero)>pupils(control));
    }else{
      assert.equal(read(hero),read(control));
      assert.equal(pupils(hero),pupils(control));
    }
    assert.deepEqual(hero.root.quaternion.toArray(),control.root.quaternion.toArray());
  }
});
