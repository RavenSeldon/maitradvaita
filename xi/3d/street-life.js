// Original procedural street cast. All parts are instanced; no external models or animation loops.
export function createStreetLife({ THREE, scene, carCount, walkerCount }) {
  const root = new THREE.Group(); scene.add(root);
  const matrix = new THREE.Matrix4(), base = new THREE.Matrix4(), local = new THREE.Matrix4();
  const position = new THREE.Vector3(), scale = new THREE.Vector3(), rotation = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), right = new THREE.Vector3(1, 0, 0);
  const mat = (color, roughness = .7, metalness = .05) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const paint = mat('#ffffff', .38, .45), glass = mat('#14232c', .2, .55), rubber = mat('#080a10'), chrome = mat('#7b8790', .3, .65), skin = mat('#815239');
  const cloth = mat('#ffffff'), dark = mat('#161821'), sole = mat('#ad9f91');
  const box = new THREE.BoxGeometry(1, 1, 1), sphere = new THREE.SphereGeometry(1, 16, 12), limb = new THREE.CylinderGeometry(.5,.38,1,12), shoe = new THREE.SphereGeometry(.5,12,8);
  const tyre = new THREE.CylinderGeometry(1, 1, 1, 14); tyre.rotateZ(Math.PI / 2);
  function batch(geometry, material, count) { const mesh = new THREE.InstancedMesh(geometry, material, count); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; root.add(mesh); return mesh; }
  // Tapered continuous side profile: bumpers, bonnet, windscreen, roof and boot.
  const profile = new THREE.Shape(); profile.moveTo(-2, .38); profile.lineTo(-2, .75); profile.lineTo(-1.36, .89); profile.lineTo(-.82, 1.38); profile.lineTo(.66, 1.4); profile.lineTo(1.22, .9); profile.lineTo(1.95, .78); profile.lineTo(2.04, .4); profile.closePath();
  const hullGeo = new THREE.ExtrudeGeometry(profile, { depth:1.8, bevelEnabled:true, bevelSegments:3, steps:1, bevelSize:.1, bevelThickness:.07 }); hullGeo.translate(0, 0, -.9); hullGeo.rotateY(Math.PI / 2);
  const hull = batch(hullGeo, paint, carCount), windows = batch(box, glass, carCount * 3), wheels = batch(tyre, rubber, carCount * 4), hubs = batch(tyre, chrome, carCount * 4), trim = batch(box, chrome, carCount * 3), shadows = batch(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color:'#020308', transparent:true, opacity:.5, depthWrite:false }),carCount);
  const torsos = batch(new THREE.CylinderGeometry(.18, .23, .63, 16), cloth, walkerCount), heads = batch(sphere, skin, walkerCount), hair = batch(sphere, dark, walkerCount), legs = batch(limb, dark, walkerCount * 2), arms = batch(limb, cloth, walkerCount * 2), shoes = batch(shoe, sole, walkerCount * 2);
  const colors = ['#9b6d46','#3e6169','#553b56','#293543','#9c443f','#77745c'].map(c=>new THREE.Color(c));
  const carColors = ['#80353d','#46586a','#24272e','#688184','#563c54'].map(c=>new THREE.Color(c));
  const gold = new THREE.Color('#d0a246');
  for(let i=0;i<carCount;i++) hull.setColorAt(i,i%4===0?gold:carColors[i%carColors.length]);
  for(let i=0;i<walkerCount;i++) { torsos.setColorAt(i,colors[i%colors.length]); for(let side=0;side<2;side++) arms.setColorAt(i*2+side,colors[i%colors.length]); }
  function begin(x,z,yaw) { position.set(x,0,z);rotation.setFromAxisAngle(up,yaw);scale.set(1,1,1);base.compose(position,rotation,scale); }
  function part(mesh,i,x,y,z,sx,sy,sz,rx=0) { position.set(x,y,z);rotation.setFromAxisAngle(right,rx);scale.set(sx,sy,sz);local.compose(position,rotation,scale);matrix.multiplyMatrices(base,local);mesh.setMatrixAt(i,matrix); }
  return {
    car(i,c) {
      begin(c.x,c.z,c.yaw);const h=c.danfo?1.32:1,l=c.danfo?1.16:1;
      part(hull,i,0,0,0,1,h,l);
      part(windows,i*3,0,1.16*h,.94*l,1.56,.47*h,.04,.65);
      part(windows,i*3+1,0,1.15*h,-.98*l,1.54,.43*h,.04,-.66);
      part(windows,i*3+2,0,1.17*h,0,1.99,.32*h,1.2*l);
      for(let side=0;side<2;side++) for(let end=0;end<2;end++) { const j=i*4+side*2+end,x=(side?1:-1)*.92,z=(end?1:-1)*1.28*l;part(wheels,j,x,.35,z,.23,.34,.34);part(hubs,j,x+(side?1:-1)*.12,.35,z,.025,.16,.16); }
      part(trim,i*3,0,.49,1.99*l,1.75,.08,.08);part(trim,i*3+1,0,.5,-1.99*l,1.75,.08,.08);part(trim,i*3+2,0,.72,0,1.88,.035,3.4*l);
      part(shadows,i,0,.018,0,2.2,4.4*l,1,-Math.PI/2);
    },
    walker(i,w) {
      begin(w.x,w.z,w.yaw);const stride=Math.sin(w.phase)*.32,hop=w.hop||0;
      part(torsos,i,0,1.12+hop,0,1,1,1);part(heads,i,0,1.62+hop,.01,.16,.21,.16);part(hair,i,0,1.72+hop,-.025,.17,.15,.17);
      for(let k=0;k<2;k++) {const side=k?1:-1,swing=stride*side;part(legs,i*2+k,side*.105,.43+hop,swing*.35,.13,.75,.15,swing);part(shoes,i*2+k,side*.105,.09+hop,swing*.68+.04,.16,.12,.29);part(arms,i*2+k,side*.26,1.05+hop,-swing*.3,.105,.56,.12,-swing);}
    },
    commit() {root.children.forEach(m=>{m.instanceMatrix.needsUpdate=true;});},
    get drawCalls(){return root.children.length;},
  };
}
