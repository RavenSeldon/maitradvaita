import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../xi/vendor/three.min.js';
import { handSurface,poseHand } from '../xi/3d/hand-surface.js';
import { createDojoFighter } from '../src/app/dojo-rig.js';
import { RIVALS } from '../src/core/dojo.js';

test('continuous digit surfaces close across five grips with no detached tips or open edges',()=>{
  for(const side of [-1,1]){
    const g=handSurface(T,side),mesh=new T.Mesh(g,new T.MeshBasicMaterial());
    const ix=g.index.array,edges=new Map();
    for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){
      const a=ix[i+j],b=ix[i+(j+1)%3],key=Math.min(a,b)+':'+Math.max(a,b);
      edges.set(key,(edges.get(key)||0)+1);
    }
    assert([...edges.values()].every(count=>count===2));
    const pos=g.attributes.position;
    for(let i=0;i<=16;i++){
      poseHand(mesh,i/16);
      const points=Array.from({length:pos.count},(_,j)=>mesh.getVertexPosition(j,new T.Vector3()));
      assert(points.every(p=>p.length()<.145));
      const tri=new T.Triangle();
      for(let j=0;j<ix.length;j+=3){
        tri.set(points[ix[j]],points[ix[j+1]],points[ix[j+2]]);
        assert(tri.getArea()>1e-10);
      }
      for(let d=0;d<4;d++)assert(points[d*96].y<.04);
      const tip=points.at(-1);
      if(i===0)assert(tip.x*side>.07);
      if(i===16)assert(Math.abs(tip.x)<.009&&tip.z>.06);
    }
  }
});

test('rival identities survive reverse study and reset on the same articulated skeleton',()=>{
  const rig=createDojoFighter(new T.Scene(),true),head=rig.root.getObjectByName('head');
  const silhouettes=['swept anime hair','knotted plaits','silver crown'];
  for(const round of [1,2,3,2,1]){
    rig.update({time:.5,round,reduced:true});
    assert.equal(rig.root.name,RIVALS[round-1]);
    assert.deepEqual(silhouettes.filter(name=>head.getObjectByName(name).visible),[silhouettes[round-1]]);
    for(const e of rig.framingEnvelopes())assert(e.center.toArray().every(Number.isFinite));
    let triangles=0;
    rig.root.traverseVisible(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});
    assert(triangles<=22000,round+' · '+triangles);
  }
});

test('a matching guard meets the lead strike at the rehearsal distance without moving the feet',()=>{
  for(const fps of [30,60,120])for(const round of [1,2]){
    const scene=new T.Scene(),player=createDojoFighter(scene),rival=createDojoFighter(scene,true);
    for(const rig of [player,rival]){
      const sign=rig===player?1:-1;
      rig.root.position.x=-.9*sign;rig.root.rotation.y=sign*Math.PI/2;rig.root.scale.setScalar(1.15);
    }
    const solo=player.root.getObjectByName('contact-sole');
    const at=obj=>obj.getWorldPosition(new T.Vector3());
    player.update({time:0});const start=at(solo);
    for(let i=1;i<=fps;i++){
      const time=i/fps;
      player.update({time,guard:time>.8});
      rival.update({time,round,kata:{stage:round-1,elapsed:time,windup:1,active:.18,recovery:.2}});
    }
    const wrist=at(rival.root.getObjectByName('wrapped fist'));
    const block=at(player.root.getObjectByName('wrapped fist'));
    assert(Math.abs(wrist.z)<.14,'strike stays near opponent centreline');
    assert(wrist.distanceTo(block)<.20,'both wrists reach the same guard plane');
    assert(start.distanceTo(at(solo))<.01,'lead boot stays planted');
  }
});
