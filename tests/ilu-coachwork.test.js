import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../xi/vendor/three.min.js';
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
    assert.ok(box.max.z<=w*.61&&box.min.z>=-w*.61);
  }
});
