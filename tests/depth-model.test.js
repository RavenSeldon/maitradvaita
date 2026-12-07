import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectDepth, projectStar } from '../src/app/depth-model.js';

test('a complete camera revolution returns to the original projection without singularities',()=>{
  for(const p of [{x:1.6,y:.8,z:.6},{x:-1.4,y:-1,z:-.85},{x:0,y:0,z:0}]){
    const first=projectDepth(p,0),last=projectDepth(p,Math.PI*2);
    assert.ok(Math.abs(first.x-last.x)<1e-12&&Math.abs(first.y-last.y)<1e-12);
    for(let i=0;i<360;i++)assert.ok(Object.values(projectDepth(p,i*Math.PI/180)).every(Number.isFinite));
  }
});
test('near stars exhibit stronger parallax than distant stars and points behind the camera are culled',()=>{
  const near={x:.2,y:.1,z:1.5},far={x:.8,y:.4,z:6};
  const displacement=p=>Math.abs(projectStar(p,0,10).x-projectStar(p,0,0).x);
  assert.ok(Math.abs(displacement(near)/displacement(far)-4)<1e-10);
  assert.equal(projectStar({x:0,y:0,z:-1},0,0),null);
  assert.notEqual(projectDepth(near,0).scale,projectDepth(near,Math.PI).scale);
});
