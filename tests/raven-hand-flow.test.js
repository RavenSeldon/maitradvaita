import test from 'node:test';import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {articulatedFingers} from '../xi/3d/raven-geometry.js';
import {createHero} from '../xi/3d/hero.js';
test('finger morphs retain finite outward geometry and stay within the palm envelope',()=>{
 const g=articulatedFingers(THREE),p=g.attributes.position;
 for(const a of [p,g.attributes.normal,...g.morphAttributes.position,...g.morphAttributes.normal])assert([...a.array].every(Number.isFinite));
 assert.equal(g.morphAttributes.position[0].count,p.count);
 const closed=g.morphAttributes.position[0];
 for(let i=0;i<closed.count;i++){assert(Math.abs(closed.getX(i))<.05);assert(closed.getY(i)>-.105&&closed.getY(i)<-.05);assert(Math.abs(closed.getZ(i))<.07);}
 assert([...g.index.array].every(i=>i<p.count));
});
test('Raven gathers the grip and opens the palm without frame-dependent snaps or pause drift',()=>{
 for(const fps of [30,60,120]){
  const hero=createHero({THREE,flowingTravel:true}),hands=[];hero.root.traverse(o=>{if(o.name==='articulated fingers')hands.push(o)});assert.equal(hands.length,2);
  const values=()=>hands.map(h=>h.morphTargetInfluences[0]);const resting=values();let previous=resting;
  for(let i=1;i<=fps;i++){
   const input={time:i/fps,speed:i<fps/2?8:0,step:i/fps*10,kata:i>=fps/2?{stage:0,elapsed:(i-fps/2)/fps,windup:.18,active:.12,recovery:.25}:null};
   hero.update(input);const next=values();assert(next.every((v,j)=>v>=0&&v<=1&&Math.abs(v-previous[j])<.37));
   hero.update(input);assert.deepEqual(values(),next);previous=next;
  }
  assert(hands[0].morphTargetInfluences[0]<hands[1].morphTargetInfluences[0]-.5,'striking palm opens while the other hand guards');
  hero.update({time:0});assert.deepEqual(values(),resting);assert.deepEqual(hero.root.position.toArray(),[0,0,0]);
 }
});
