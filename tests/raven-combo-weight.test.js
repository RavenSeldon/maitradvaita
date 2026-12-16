import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {createHero} from '../xi/3d/hero.js';
import {KATA_MOVES} from '../xi/3d/light-kata-state.js';
const action=(stage,elapsed,landed=false)=>({stage,elapsed,landed,...KATA_MOVES[stage]});
const pose=hero=>{const p=[];hero.root.traverse(o=>{if(o.name&&!/scarf|coat tail/.test(o.name))p.push(...o.rotation.toArray().slice(0,3),...o.position.toArray(),...o.scale.toArray());});return p;};
const body=hero=>hero.root.getObjectByName('articulated silhouette');

test('city combo stays in guard between strokes, carries into the next coil, then releases on expiry or travel',()=>{
 for(const fps of [30,60,120]){
  const hero=createHero({THREE,flowingTravel:true});let time=0;
  for(let stage=0;stage<3;stage++){
   const move=KATA_MOVES[stage];
   for(let t=0;t<move.duration;t+=1/fps){hero.update({time,kata:action(stage,t,true)});time+=1/fps;}
   const before=pose(hero);hero.update({time,kataWindow:.55});assert.deepEqual(pose(hero),before,'recovery does not jump to idle');
   for(let i=1;i<=Math.ceil(fps*.12);i++)hero.update({time:time+i/fps,kataWindow:.55-i/fps});
   time+=.15;
   assert(hero.root.getObjectByName('left shoulder').rotation.x<-.65,'guard stays raised');
   const guard=pose(hero);hero.update({time,kata:action((stage+1)%3,0)});assert.deepEqual(pose(hero),guard,'next attack begins at the displayed guard');
  }
  hero.update({time:time+1,kataWindow:.2});hero.update({time:time+1.1,kataWindow:.1});const guard=pose(hero);
  hero.update({time:time+1.2,kataWindow:0});assert.deepEqual(pose(hero),guard,'expiry starts a continuous release');
  for(let i=1;i<=fps;i++)hero.update({time:time+1.2+i/fps});
  assert(Math.abs(hero.root.getObjectByName('left shoulder').rotation.x)<.1,'released to idle');
  // New travel can leave guard immediately, without the grace window locking locomotion.
  hero.update({time:time+3,kataWindow:.4});hero.update({time:time+3.1,kataWindow:.3});
  hero.update({time:time+3.2,kataWindow:.2,speed:10,step:1});
  for(let i=1;i<=fps/2;i++)hero.update({time:time+3.2+i/fps,kataWindow:.2,speed:10,step:1+i/fps*10});
  assert(body(hero).position.y>-.04);assert.deepEqual(hero.root.position.toArray(),[0,0,0]);
  const moving=pose(hero);hero.update({time:time+3.8,kataWindow:.1,speed:0});assert.deepEqual(pose(hero),moving,'stopping inside grace returns continuously to guard');
 }
});

test('only confirmed hits absorb weight, without changing contact, root, or permanent posture',()=>{
 for(const stage of [0,1,2])for(const reduced of [false,true]){
  const hit=createHero({THREE,flowingTravel:true}),miss=createHero({THREE,flowingTravel:true}),move=KATA_MOVES[stage];
  for(const age of [0,.02,.065,.12,.24,.3]){
   const elapsed=move.windup+age,state={time:elapsed,reduced};
   hit.update({...state,kata:action(stage,elapsed,true)});miss.update({...state,kata:action(stage,elapsed,false)});
   const diff=body(miss).position.y-body(hit).position.y;
   if(reduced||age===0||age>=.24)assert.deepEqual(pose(hit),pose(miss));
   else assert(diff>0&&diff<=.022,'brief, bounded weight absorption after real contact');
   assert.deepEqual(hit.root.position.toArray(),[0,0,0]);assert(pose(hit).every(Number.isFinite));
   const frozen=pose(hit);hit.update({...state,kata:action(stage,elapsed,true)});assert.deepEqual(pose(hit),frozen,'impact holds with the simulation clock');
  }
 }
});

test('polished attack smear grows and shrinks within the snap, with no scale pop at contact',()=>{
 for(const stage of [0,1,2]){
  const hero=createHero({THREE,flowingTravel:true}),move=KATA_MOVES[stage];let maximum=1;
  const limb=stage===0?hero.root.getObjectByName('left shoulder').getObjectByName('elbow'):stage===1?hero.root.getObjectByName('right shoulder'):hero.root.getObjectByName('right hip').getObjectByName('knee');
  for(let i=0;i<=100;i++){const t=move.windup*i/100;hero.update({time:t,kata:action(stage,t)});assert(limb.scale.y>=1&&limb.scale.y<=1.181);maximum=Math.max(maximum,limb.scale.y);}
  assert(maximum>1.09);assert.equal(limb.scale.y,1,'contact restores authored proportions');
 }
});
