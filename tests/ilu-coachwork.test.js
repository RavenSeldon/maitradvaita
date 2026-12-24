import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../xi/vendor/three.min.js';
import {createHero} from '../xi/3d/hero.js';
import {coachwork} from '../xi/3d/coachwork.js';

test('street vehicles have three reusable indexed layers and rest on their tyres',()=>{
  for(const [type,l,w] of [['cruiser',1.8,.9],['danfo',2.3,1.05],['okada',1.4,.55]]){
    const parts=coachwork(T,type,l,w);
    assert.equal(Object.keys(parts).length,3);
    const box=new T.Box3();
    for(const g of Object.values(parts)){
      g.computeBoundingBox();box.union(g.boundingBox);
      const {position,normal,color}=g.attributes;
      assert.equal(position.count,normal.count);
      assert.equal(position.count,color.count);
      assert.ok(g.index.array.every(i=>i<position.count));
      assert.ok(normal.array.every(Number.isFinite));
    }
    assert.ok(Math.abs(box.min.y)<1e-5);
    assert.ok(box.max.x<=l*.53&&box.min.x>=-l*.53);
    const halfWidth=type==='okada'?.373:w*.61;
    assert.ok(box.max.z<=halfWidth&&box.min.z>=-halfWidth);
  }
});

test('Raven holds the okada grips and footrests at rest, at speed and with reduced motion',()=>{
  const hero=createHero({THREE:T});
  hero.root.scale.setScalar(.9);
  const point=new T.Vector3();
  for(const [time,speed,reduced] of [[0,0,false],[1,21,false],[2,8,true]]){
    hero.update({riding:true,time,speed,reduced,step:time*2.7});
    hero.root.updateMatrixWorld(true);
    for(const side of ['left','right']){
      const shoulder=hero.root.getObjectByName(side+' shoulder');
      const hip=hero.root.getObjectByName(side+' hip');
      shoulder.getObjectByName('hand').localToWorld(point.set(0,-.056,.026));
      assert.ok(Math.abs(point.y-.835)<.004&&Math.abs(point.z-.283)<.004);
      assert.ok(Math.abs(point.x)<.29&&Math.abs(point.x)>.2);
      hip.getObjectByName('ankle').localToWorld(point.set(0,-.165,0));
      assert.ok(Math.abs(point.y-.133)<.004&&Math.abs(point.z-.034)<.043);
      assert.ok(Math.abs(point.x)<.37&&Math.abs(point.x)>.28);
    }
  }
  hero.update({time:3});
  assert.equal(hero.root.getObjectByName('articulated silhouette').position.z,0);
});
