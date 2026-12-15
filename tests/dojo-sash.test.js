import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {createFoldedSashGeometry} from '../src/app/dojo-tailoring.js';
import {createDojoFighter} from '../src/app/dojo-rig.js';

test('folded sash is closed, bounded and keeps its stitched attachment fixed',()=>{
 const cloth=createFoldedSashGeometry(),g=cloth.geometry,p=g.attributes.position,ix=g.index.array;
 const rest=p.array.slice(),edges=new Map();
 for(let i=0;i<ix.length;i+=3)for(const [a,b]of [[ix[i],ix[i+1]],[ix[i+1],ix[i+2]],[ix[i+2],ix[i]]]){
  const key=[Math.min(a,b),Math.max(a,b)].join(':');edges.set(key,(edges.get(key)||0)+1);
 }
 assert([...edges.values()].every(n=>n===2));
 for(const [bend,turn]of [[1,1],[-1,-1],[.3,-.4]]){
  cloth.pose(bend,turn);
  for(let i=0;i<p.count;i++){
   assert([p.getX(i),p.getY(i),p.getZ(i)].every(Number.isFinite));
   if(rest[i*3+1]===0)assert.deepEqual(Array.from(p.array.slice(i*3,i*3+3)),Array.from(rest.slice(i*3,i*3+3)));
   assert(Math.abs(p.getZ(i))<.23);assert(Math.abs(p.getX(i))<.18);
  }
 }
 cloth.pose(0,0);assert.deepEqual(p.array,rest);
});

test('sash follows contact, freezes with bout time and resets with reduced motion',()=>{
 for(const fps of [30,60,120]){
  const rig=createDojoFighter(new THREE.Scene());rig.update({time:0,quiet:true});
  const p=rig.root.getObjectByName('folded sash cloth').geometry.attributes.position;
  const rest=p.array.slice();let moved=false;
  for(let i=1;i<=fps;i++){
   const input={time:i/fps,quiet:true,contact:{at:.1,kind:'hit',strength:1}};rig.update(input);
   const held=p.array.slice();if(held.some((v,j)=>Math.abs(v-rest[j])>.001))moved=true;
   rig.update(input);assert.deepEqual(p.array,held);
  }
  assert(moved);rig.update({time:0,quiet:true});assert.deepEqual(p.array,rest);
  rig.update({time:.2,reduced:true,contact:{at:.1,kind:'hit',strength:1}});assert.deepEqual(p.array,rest);
 }
});
