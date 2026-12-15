import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {createDojoFighter} from '../src/app/dojo-rig.js';
import {bootContact} from '../src/app/dojo-contact.js';

test('a planted toe retains its contact shadow while the heel rises into a cross',()=>{
 const rig=createDojoFighter(new THREE.Scene());rig.update({time:0});
 const sole=rig.root.children.filter(o=>o.name==='contact-sole')[1];
 const flat=bootContact(sole);let narrowed=false;
 for(let i=1;i<=36;i++){
  rig.update({time:i/60,kata:{stage:0,hand:1,elapsed:i/60,windup:.12,active:.18,recovery:.2}});
  const contact=bootContact(sole);
  assert(Object.values(contact).every(Number.isFinite));
  assert.equal(contact.opacity,1,'plant is measured from the sole, not the raised ankle');
  assert.equal(contact.yaw,sole.rotation.y,'patch turns with the boot');
  assert.deepEqual(bootContact(sole),contact,'paused redraw is stable');
  if(sole.position.y>.1){assert(contact.length<flat.length*.7);narrowed=true;}
 }
 assert(narrowed,'heel lift concentrates the patch under the toe');
});

test('lifting a boot fades its contact shadow continuously without changing the rig',()=>{
 const rig=createDojoFighter(new THREE.Scene());rig.update({time:0});
 const sole=rig.root.children.find(o=>o.name==='contact-sole'),base=sole.position.y;
 let previous=1,maxJump=0;
 for(let i=0;i<=40;i++){
  sole.position.y=base+i*.005;const before=sole.position.toArray(),contact=bootContact(sole);
  assert(contact.opacity<=previous&&contact.opacity>=0);maxJump=Math.max(maxJump,previous-contact.opacity);
  assert.deepEqual(sole.position.toArray(),before);previous=contact.opacity;
 }
 assert.equal(previous,0);assert(maxJump<.07,'swing cannot abruptly pop the contact shadow off');
});
