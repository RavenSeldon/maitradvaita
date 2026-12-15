import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../xi/vendor/three.min.js';
import {animeHeadGeometry} from '../src/app/dojo-character.js';
import {palmGeometry,createTorso} from '../src/app/dojo-anatomy.js';

function closedOutward(g){
 const p=g.attributes.position,ix=g.index.array,edges=new Map();let volume=0;
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 for(let i=0;i<ix.length;i+=3){
  a.fromBufferAttribute(p,ix[i]);b.fromBufferAttribute(p,ix[i+1]);c.fromBufferAttribute(p,ix[i+2]);
  assert(b.clone().sub(a).cross(c.clone().sub(a)).lengthSq()>1e-16,'no collapsed triangles');
  volume+=a.dot(b.clone().cross(c));
  for(const [u,v]of [[ix[i],ix[i+1]],[ix[i+1],ix[i+2]],[ix[i+2],ix[i]]]){
   const key=[Math.min(u,v),Math.max(u,v)].join(':');const e=edges.get(key)||{count:0,direction:0};
   e.count++;e.direction+=u<v?1:-1;edges.set(key,e);
  }
 }
 assert([...edges.values()].every(e=>e.count===2&&e.direction===0),'closed, consistently wound surface');
 assert(volume>0,'positive enclosed volume');
 assert(Array.from(p.array).every(Number.isFinite));assert(Array.from(g.attributes.normal.array).every(Number.isFinite));
}

test('refined faces remain closed and keep the fitted eyes and mouth outside the skin',()=>{
 for(const rival of [false,true]){
  const g=animeHeadGeometry(rival);closedOutward(g);
  const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial());mesh.updateMatrixWorld();
  for(const [x,y,z]of [[-.066,.013,.110],[.066,.013,.110],[0,-.101,.105]]){
   const ray=new THREE.Raycaster(new THREE.Vector3(x,y,1),new THREE.Vector3(0,0,-1));
   const hit=ray.intersectObject(mesh)[0];assert(hit,'face underneath feature');
   assert(z-hit.point.z>0&&z-hit.point.z<.025,'features stay fitted without burying or floating');
  }
  g.computeBoundingBox();assert(g.boundingBox.min.y>=-.164&&g.boundingBox.max.y<=.186);
  assert(g.boundingBox.max.x<=.134&&g.boundingBox.min.x>=-.134,'head remains in its fitted hair and camera envelope');
 }
});

test('rounded palms and shoulders retain closed surfaces and bounded silhouettes',()=>{
 const palm=palmGeometry();closedOutward(palm);palm.computeBoundingBox();
 const size=palm.boundingBox.getSize(new THREE.Vector3());assert(size.x<=.099&&size.z<size.x*.6);
 const mesh=new THREE.Mesh(palm,new THREE.MeshBasicMaterial());mesh.updateMatrixWorld();
 for(const x of [-.033,-.011,.011,.033]){
  const ray=new THREE.Raycaster(new THREE.Vector3(x,.034,1),new THREE.Vector3(0,0,-1));
  assert(ray.intersectObject(mesh).length,'all four finger anchors retain palm support');
 }
 const torso=createTorso(new THREE.Group(),{material:new THREE.MeshBasicMaterial()});closedOutward(torso.mesh.geometry);
 torso.mesh.geometry.computeBoundingBox();const bounds=torso.mesh.geometry.boundingBox;
 assert(bounds.max.x<=.281&&bounds.min.x>=-.281,'shoulders keep the authored socket envelope');
 assert(bounds.max.z<=.143&&bounds.min.z>=-.143,'lapels and shoulder wrap retain their fitted depth');
});
