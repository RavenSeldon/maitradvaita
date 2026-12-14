import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {createTurnFlow} from '../xi/3d/motion-flow.js';
import {createHero} from '../xi/3d/hero.js';

const matrixPose=root=>{root.updateMatrixWorld(true);const values=[];root.traverse(o=>values.push(...o.matrixWorld.elements));return values;};

test('turn follow-through is frame-rate independent, takes the short path, freezes and settles',()=>{
 const end=[];
 for(const fps of [30,60,120]){
  const flow=createTurnFlow();flow({time:0,yaw:Math.PI-.1});let value;
  for(let i=1;i<=fps;i++)value=flow({time:i/fps,yaw:Math.atan2(Math.sin(Math.PI-.1+i/fps),Math.cos(Math.PI-.1+i/fps))});
  assert(value>0&&value<.251);end.push(value);
  assert.equal(flow({time:1,yaw:0}),value,'paused repaint cannot advance turn flow');
  for(let i=1;i<=fps;i++)value=flow({time:1+i/fps,yaw:Math.PI+.9});
  assert(Math.abs(value)<.00002);
  assert.equal(flow({time:.1,yaw:2}),0,'clock reset');
  assert.equal(flow({time:.2,yaw:3,reduced:true}),0);
 }
 assert(Math.max(...end)-Math.min(...end)<1e-9);
});

test('city locomotion eases its stop, freezes with simulation time and recovers without moving the root',()=>{
 for(const fps of [30,60,120]){
  const hero=createHero({THREE});hero.root.position.set(4,2,-6);
  for(let i=1;i<=fps;i++)hero.update({time:i/fps,dt:1/fps,speed:8,step:i/fps*8});
  const shoulder=hero.root.getObjectByName('left shoulder'),before=shoulder.rotation.x;
  hero.update({time:1+1/fps,dt:1/fps,speed:0,step:8});
  assert(Math.abs(shoulder.rotation.x-before)<.35,'no abrupt idle switch');
  const pose=matrixPose(hero.root);hero.update({time:1+1/fps,dt:.05,speed:0,step:8});assert.deepEqual(matrixPose(hero.root),pose);
  for(let i=2;i<=fps;i++)hero.update({time:1+i/fps,dt:1/fps,speed:0,step:8});
  assert(Math.abs(shoulder.rotation.x)<.001);assert.deepEqual(hero.root.position.toArray(),[4,2,-6]);
 }
});

test('city anticipation flows between authored holds while contact remains exact',()=>{
 const hero=createHero({THREE}),shoulder=hero.root.getObjectByName('left shoulder');
 const kata=t=>({stage:0,elapsed:t,windup:.18,active:.12,recovery:.25});
 hero.update({time:.02,dt:.02,kata:kata(.02)});const first=shoulder.rotation.x;
 hero.update({time:.03,dt:.01,kata:kata(.03)});assert.notEqual(shoulder.rotation.x,first,'anticipation updates inside the same phase');
 hero.update({time:.18,dt:.016,kata:kata(.18)});assert.equal(shoulder.rotation.x,-1.52);
 hero.update({time:.20,dt:.02,kata:kata(.20)});assert.equal(shoulder.rotation.x,-1.52,'authored contact hold remains');
 const contact=matrixPose(hero.root);hero.update({time:.20,dt:.03,kata:kata(.20)});assert.deepEqual(matrixPose(hero.root),contact);
});
