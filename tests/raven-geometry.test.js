import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {createHero} from '../xi/3d/hero.js';
import {sculptedFace,sculptedNose,sculptedPalm,taperedFinger,drapedCloth,croppedHair} from '../xi/3d/raven-geometry.js';
const finite=g=>{for(const name of ['position','normal'])assert([...g.attributes[name].array].every(Number.isFinite),name);for(const index of g.index.array)assert(index<g.attributes.position.count);};

test('sculpted head and hand surfaces have finite bounded geometry and outward skin normals',()=>{
 for(const make of [sculptedFace,sculptedNose,sculptedPalm,croppedHair]){const g=make(THREE);finite(g);g.computeBoundingSphere();assert(g.boundingSphere.radius<.3);}
 for(const [g,curve] of [[sculptedPalm(THREE),false],[taperedFinger(THREE,.073),true]]){
  finite(g);const p=g.attributes.position,n=g.attributes.normal;let samples=0;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)-(curve?.018*(y/.073)**2:0);
   if(Math.hypot(x,z)<.003)continue;
   assert(x*n.getX(i)+z*n.getZ(i)>0,'skin surface faces outward, not its ink shell');samples++;
  }assert(samples>p.count*.6);
 }
});

test('draped cloth is closed, curved and bounded instead of a flat extruded polygon',()=>{
 const g=drapedCloth(THREE,[[.06,-.08,.08],[-.2,-.06,.09],[-.5,-.02,.05]]);finite(g);
 const edges=new Map(),idx=g.index.array;
 for(let i=0;i<idx.length;i+=3)for(const [a,b] of [[idx[i],idx[i+1]],[idx[i+1],idx[i+2]],[idx[i+2],idx[i]]]){const key=[a,b].sort((a,b)=>a-b).join(':');edges.set(key,(edges.get(key)||0)+1);}
 assert([...edges.values()].every(n=>n===2),'no open thickness edges');
 const p=g.attributes.position,z=[];for(let i=0;i<45;i++)z.push(p.getZ(i));assert(Math.max(...z)-Math.min(...z)>.025);
 g.computeBoundingBox();assert(g.boundingBox.min.y>=-.501&&g.boundingBox.max.y<=.061);
});

test('Raven stays within the phone mesh budget with no additional draw surfaces',()=>{
 const hero=createHero({THREE,flowingTravel:true});let triangles=0,draws=0;
 hero.root.traverseVisible(o=>{if(!o.isMesh)return;draws++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});
 assert(draws<=76);assert(triangles<=21000,`${triangles} triangles`);
 assert.equal(hero.inspect().articulatedJoints,12);
});

test('all new surfaces follow combat and flash-step ghost capture without non-finite vertices',()=>{
 const hero=createHero({THREE,flowingTravel:true}),ghost=hero.silhouette(new THREE.MeshBasicMaterial());
 for(const state of [{time:1},{time:1.1,dash:{chain:1,t:.05,dur:.11}},{time:2,kata:{stage:2,elapsed:.24,windup:.24,active:.1,recovery:.34}}]){
  hero.update(state);ghost.userData.capture();ghost.traverse(o=>{if(o.isMesh)assert([...o.geometry.attributes.position.array].every(Number.isFinite));});
  assert.deepEqual(hero.root.position.toArray(),[0,0,0]);
 }ghost.userData.dispose();
});
