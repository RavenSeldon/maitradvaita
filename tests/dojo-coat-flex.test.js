import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {createDojoFighter} from '../src/app/dojo-rig.js';

const coats=rig=>{const result=[];rig.root.traverse(o=>{if(['trailing split hem','front split hem'].includes(o.name))result.push(o);});return result;};

test('coat flex holds its belt and lining together through dodge, pause and reset',()=>{
 for(const rival of [false,true])for(const fps of [30,60,120]){
  const rig=createDojoFighter(new THREE.Scene(),rival);rig.update({time:0,quiet:true});
  const panels=coats(rig),rest=panels.map(o=>o.geometry.attributes.position.array.slice());
  let moved=false;
  for(let i=1;i<=fps*2;i++){
   const time=i/fps,input={time,quiet:true,dash:time>=.1&&time<.34?{t:time-.1,x:1,z:0}:null};
   rig.update(input);
   for(const [j,panel]of panels.entries()){
    const p=panel.geometry.attributes.position,a=rest[j],half=p.count/2;
    for(let v=0;v<p.count;v++){
     assert([p.getX(v),p.getY(v),p.getZ(v)].every(Number.isFinite));
     if(a[v*3+1]===0)assert.deepEqual(Array.from(p.array.slice(v*3,v*3+3)),Array.from(a.slice(v*3,v*3+3)),'belt attachment remains fixed');
     assert(Math.abs(p.getZ(v)-a[v*3+2])<.1,'cloth stays within the bounded drape');
     if(Math.abs(p.getZ(v)-a[v*3+2])>.001)moved=true;
     if(v<half)for(let axis=0;axis<3;axis++)assert(Math.abs((p.array[(v+half)*3+axis]-p.array[v*3+axis])-(a[(v+half)*3+axis]-a[v*3+axis]))<1e-7,'lining thickness survives every deformation');
    }
   }
   const held=panels.map(o=>o.geometry.attributes.position.array.slice());rig.update(input);
   panels.forEach((o,j)=>assert.deepEqual(o.geometry.attributes.position.array,held[j],'paused repaint freezes cloth'));
  }
  assert(moved,'the lower coat must flex, not only rotate as a rigid panel');
  panels.forEach((o,j)=>assert(Math.max(...o.geometry.attributes.position.array.map((v,i)=>Math.abs(v-rest[j][i])))<.001,'cloth settles after the dodge'));
  rig.update({time:0,quiet:true});panels.forEach((o,j)=>assert.deepEqual(o.geometry.attributes.position.array,rest[j]));
  rig.update({time:.2,reduced:true,dash:{t:.1,x:1,z:0}});panels.forEach((o,j)=>assert.deepEqual(o.geometry.attributes.position.array,rest[j]));
 }
});

test('coat flex keeps comparable recovery at 30, 60 and 120 Hz',()=>{
 const samples=[];
 for(const fps of [30,60,120]){
  const rig=createDojoFighter(new THREE.Scene());rig.update({time:0,quiet:true});
  for(let i=1;i<=fps*.5;i++){const time=i/fps;rig.update({time,quiet:true,dash:time<.3?{t:time,x:1,z:0}:null});}
  samples.push(coats(rig).flatMap(o=>Array.from(o.geometry.attributes.position.array)));
 }
 for(const sample of samples.slice(1))assert(Math.max(...sample.map((v,i)=>Math.abs(v-samples[0][i])))<.008,'recovery varies by less than eight millimetres across frame rates');
});
