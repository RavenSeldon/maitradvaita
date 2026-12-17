// A readable line through space: direction before a step, ink/light after a completed step.
export function createStepEffects({ THREE, scene, glowTex, reduced }) {
  const root = new THREE.Group(); scene.add(root);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.7), new THREE.MeshBasicMaterial({ map:glowTex, color:'#000000', transparent:true, opacity:.65, depthWrite:false })); shadow.rotation.x=-Math.PI/2;root.add(shadow);
  const guide = new THREE.Group(); root.add(guide);guide.visible=false;
  const lineGeometry = new THREE.BufferGeometry();const points=new Float32Array(20*3);lineGeometry.setAttribute('position',new THREE.BufferAttribute(points,3));
  const line = new THREE.Line(lineGeometry,new THREE.LineDashedMaterial({color:'#a0e6df',dashSize:.32,gapSize:.22,transparent:true,opacity:.65,depthWrite:false}));guide.add(line);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.65,.7,40),new THREE.MeshBasicMaterial({color:'#c8fcf0',transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;guide.add(ring);
  const ribbons=Array.from({length:4},()=>{const pos=new Float32Array(25*3),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const mat=new THREE.LineBasicMaterial({color:'#b8fcf5',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});const mesh=new THREE.Line(geo,mat);root.add(mesh);return{mesh,pos,age:1};});let next=0;
  // Two grounded ink strokes point along the actual step, even after
  // an obstacle shortened it. Every burst reuses one of four markers.
  const arrivalGeometry = new THREE.RingGeometry(.66,.72,32,1,Math.PI/4,Math.PI*1.5);
  const glyph = new THREE.Shape();
  glyph.moveTo(.35, -.32); glyph.lineTo(.72, 0); glyph.lineTo(.35, .32);
  glyph.lineTo(.48, .32); glyph.lineTo(.85, 0); glyph.lineTo(.48, -.32); glyph.closePath();
  const glyphGeometry = new THREE.ShapeGeometry(glyph);
  for (const r of ribbons) {
    const material = new THREE.MeshBasicMaterial({color:'#b8fcf5', transparent:true, opacity:0, depthWrite:false, side:THREE.DoubleSide, forceSinglePass:true, blending:THREE.AdditiveBlending});
    r.arrival = new THREE.Group();
    r.arrival.name = 'Step arrival';
    r.arrival.rotation.x = -Math.PI / 2;
    r.arrival.visible = false;
    r.arrival.add(new THREE.Mesh(arrivalGeometry, material), new THREE.Mesh(glyphGeometry, material));
    r.arrivalMaterial = material;
    root.add(r.arrival);
  }
  return {
    burst({from,to,color}) {if(Math.hypot(to.x-from.x,to.z-from.z)<.5)return;const r=ribbons[next++%ribbons.length];r.age=0;r.mesh.material.color.set(color);for(let i=0;i<25;i++){const t=i/24,j=(i===0||i===24||reduced)?0:Math.sin(i*17.13)*.17;r.pos[i*3]=from.x+(to.x-from.x)*t+j;r.pos[i*3+1]=(from.y||0)+1+(to.y-(from.y||0))*t+j*.8;r.pos[i*3+2]=from.z+(to.z-from.z)*t-j;}r.mesh.geometry.attributes.position.needsUpdate=true;r.mesh.geometry.computeBoundingSphere();
      r.arrival.position.set(to.x,to.y+.06,to.z);r.arrival.rotation.z = -Math.atan2(to.z - from.z, to.x - from.x); r.arrivalMaterial.color.set(color);
    },
    update({dt,player,floor,training,aim,blocked,reach=13}) {
      shadow.position.set(player.x,floor+.025,player.z);const altitude=Math.max(0,player.y-floor);shadow.material.opacity=.65*Math.max(0,1-altitude/10);shadow.scale.setScalar(1+altitude*.05);
      for(const r of ribbons){r.age+=dt;r.mesh.material.opacity=Math.max(0,1-r.age/.36)*.85;r.mesh.visible=r.age<.36;
        r.arrival.visible = r.age < .30; r.arrivalMaterial.opacity = Math.max(0, 1-r.age/.30) * (reduced ? .32 : .86);
        r.arrival.scale.setScalar(reduced ? 1 : .91 + Math.min(1,r.age/.30)*.12);
      }
      guide.visible=training;if(!training)return;
      let length=0;for(let d=.25;d<=reach;d+=.25){if(blocked(player.x+aim.x*d,player.z+aim.z*d,player.y))break;length=d;}
      const y=player.y+.05;for(let i=0;i<20;i++){const t=i/19;points[i*3]=player.x+aim.x*length*t;points[i*3+1]=y;points[i*3+2]=player.z+aim.z*length*t;}
      lineGeometry.attributes.position.needsUpdate=true;lineGeometry.computeBoundingSphere();line.computeLineDistances();ring.position.set(player.x+aim.x*length,y,player.z+aim.z*length);ring.material.color.set(length<5?'#f3a693':'#c8fcf0');
    },
  };
}
