import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {createBout,beginBout,stepBout,act} from '../src/core/dojo.js';
import {createDojoContactReadout} from '../src/app/dojo-contact.js';
import {contactLoad} from '../src/app/dojo-motion.js';
import {createDojoFighter} from '../src/app/dojo-rig.js';
const encounter=()=>{const s=createBout();beginBout(s);Object.assign(s.player,{x:500,y:430});Object.assign(s.enemy,{x:550,y:430,aimX:500,aimY:430,phase:'windup',timer:.008});return s;};

test('contact readout follows actual early guard, perfect guard, damage and evasion outcomes',()=>{
 for(const kind of ['early','perfect','hurt','dodge']){
  const s=encounter(),read=createDojoContactReadout();
  if(kind==='early'||kind==='perfect'){s.player.guard=true;s.player.guardAt=kind==='early'?-1:0;}
  if(kind==='dodge')s.player.dodge=.1;
  assert.deepEqual(read(s),{player:null,enemy:null});stepBout(s,1/60);const snapshot=structuredClone(s),result=read(s);
  if(kind==='dodge')assert.equal(result.player,null);
  else{assert.equal(result.player.kind,kind==='hurt'?'hit':'guard');assert.equal(result.player.at,s.time);}
  assert.deepEqual(s,snapshot,'reading impacts cannot mutate the bout');
  for(let i=0;i<4;i++)assert.deepEqual(read(s),result,'repaint must not retrigger contact');
  stepBout(s,1/60);assert.deepEqual(read(s),result,'contact time must not follow the current frame');
 }
});

test('a hit loads the receiving fighter; a miss, round change and new bout cannot invent contact',()=>{
 const s=encounter(),read=createDojoContactReadout();read(s);assert(act(s,'strike'));const hit=read(s);
 assert.equal(hit.enemy.kind,'hit');assert.equal(hit.player,null);
 s.round++;assert.deepEqual(read(s),{player:null,enemy:null});
 s.time=2;read(s);s.time=0;assert.deepEqual(read(s),{player:null,enemy:null});
 const miss=encounter();miss.player.x=100;const observe=createDojoContactReadout();observe(miss);act(miss,'strike');assert.equal(observe(miss).enemy,null);
});

test('contact compression is continuous, bounded, frame-rate independent and absent under reduced motion',()=>{
 const contact={at:1,strength:1,kind:'guard'};
 assert.equal(contactLoad(1,contact),0);assert.equal(contactLoad(.5,contact),0);
 assert(Math.abs(contactLoad(1.055,contact)-1)<1e-10);
 for(let i=0;i<650;i++){
  const a=contactLoad(1+i/1000,contact),b=contactLoad(1+(i+1)/1000,contact);
  assert(a>=0&&a<=1);assert(Math.abs(a-b)<.05);
 }
 for(const fps of [30,60,120]){
  const samples=Array.from({length:fps},(_,i)=>contactLoad(1+i/fps,contact));assert(Math.max(...samples)>.96);
  assert.equal(contactLoad(2,contact),0);assert.equal(contactLoad(1.055,contact,true),0);
 }
});

test('contact compresses knees over fixed toes, holds on pause and flows into a counter',()=>{
 for(const fps of [30,60,120]){
  const rig=createDojoFighter(new THREE.Scene());rig.update({time:0,quiet:true,guard:true});rig.root.updateMatrixWorld(true);
  const body=rig.root.getObjectByName('body'),feet=rig.root.children.filter(o=>o.name==='contact-sole');
  const anchors=feet.map(o=>new THREE.Vector3(0,-.055,.215).applyMatrix4(o.matrixWorld)),rest=body.position.clone();
  let lowest=rest.y,previous=null;
  for(let i=1;i<=fps;i++){
   const time=i/fps,elapsed=time-.22,kata=time>=.22&&time<.72?{stage:0,hand:1,elapsed,windup:.12,active:.18,recovery:.2}:null;
   const input={time,quiet:true,guard:time<.22,kata,contact:{at:.1,strength:1,kind:'guard'}};
   rig.update(input);rig.root.updateMatrixWorld(true);lowest=Math.min(lowest,body.position.y);
   for(const [j,foot]of feet.entries())assert(new THREE.Vector3(0,-.055,.215).applyMatrix4(foot.matrixWorld).distanceTo(anchors[j])<1e-8);
   if(previous)assert(body.position.distanceTo(previous)<.10,'contact-to-counter cannot teleport the pelvis');previous=body.position.clone();
   const held=body.matrixWorld.elements.slice();rig.update(input);rig.root.updateMatrixWorld(true);assert.deepEqual(body.matrixWorld.elements,held);
  }
  assert(lowest<rest.y-.035,'knees visibly accept the impact');
  for(let i=fps+1;i<=fps*3;i++)rig.update({time:i/fps,quiet:true,guard:true});
  assert(body.position.distanceTo(rest)<.001,'the fighter settles back into the original guard');
 }
});

test('raised bracer wraps share geometry and remain fitted to the moving cuff',()=>{
 const rig=createDojoFighter(new THREE.Scene()),wraps=[];rig.root.traverse(o=>{if(o.name==='raised bracer binding')wraps.push(o);});
 assert.equal(wraps.length,2);assert.equal(wraps[0].geometry,wraps[1].geometry);
 for(const o of wraps){assert.equal(o.parent.name,'woven bracer');const p=o.geometry.attributes.position;
  for(let i=0;i<p.count;i++){assert(Math.hypot(p.getX(i),p.getZ(i))<.057);assert(Math.abs(p.getY(i))<.037);}
 }
});
