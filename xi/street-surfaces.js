// Original procedural materials and coachwork for ÌLÚ's midnight street.
// Two small, seeded canvas textures; no downloaded art or additional rendering loop.
export function createStreetSurfaces(THREE) {
  let seed = 711;
  const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  function texture(size, draw, repeat) {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = size;
    draw(canvas.getContext('2d'), size);
    const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); return t;
  }
  const concrete = texture(128, (g, size) => {
    g.fillStyle = '#8b8d90'; g.fillRect(0, 0, size, size);
    for (let i = 0; i < 3500; i++) {
      g.fillStyle = random() > .5 ? '#ffffff12' : '#00000018';
      g.fillRect(random() * size, random() * size, 1, 1 + random() * 5);
    }
    g.fillStyle = '#00000025'; g.fillRect(0, 0, size, 1); g.fillRect(0, 0, 1, size);
  }, 3);
  const asphalt = texture(256, (g, size) => {
    g.fillStyle = '#4a4d52'; g.fillRect(0, 0, size, size);
    for (let i = 0; i < 20000; i++) {
      const v = 45 + Math.floor(random() * 70); g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(random() * size, random() * size, 1, 1);
    }
    // Hairline wear rather than a visible checkerboard tile grid.
    g.strokeStyle = '#191d23'; g.lineWidth = .6; g.beginPath(); g.moveTo(0, 91);
    for (let x = 0; x < size; x += 18) g.lineTo(x, 91 + random() * 13); g.stroke();
  }, 36);
  const footprint = new THREE.Shape();
  const corners = [[-.46,-.5],[.46,-.5],[.5,-.46],[.5,.46],[.46,.5],[-.46,.5],[-.5,.46],[-.5,-.46]];
  footprint.moveTo(...corners[0]); for (const p of corners.slice(1)) footprint.lineTo(...p); footprint.closePath();
  const architecture = new THREE.ExtrudeGeometry(footprint, {depth:1,bevelEnabled:false,steps:1});
  architecture.rotateX(-Math.PI/2); architecture.translate(0,-.5,0);
  const wall = new THREE.MeshStandardMaterial({color: '#ffffff', map: concrete, roughness: .87, metalness: .12});
  const road = new THREE.MeshStandardMaterial({color: '#373d49', map: asphalt, roughness: .39, metalness: .24});
  const glass = new THREE.MeshStandardMaterial({color: '#14242c', roughness: .24, metalness: .7});
  const chrome = new THREE.MeshStandardMaterial({color: '#909aa3', roughness: .32, metalness: .72});
  // Side profiles extruded across each vehicle: angled windscreen, bonnet and tail.
  function hull(points, width) {
    const shape = new THREE.Shape(); shape.moveTo(...points[0]);
    for (const p of points.slice(1)) shape.lineTo(...p); shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {depth: width, bevelEnabled: true, bevelSegments: 1, steps: 1, bevelSize: .025, bevelThickness: .025});
    geo.translate(0, 0, -width / 2); return geo;
  }
  const bodies = new Map(), cabins = new Map();
  function coachwork(type, l, w) {
    if (!bodies.has(type)) {
      const bus = type === 'danfo', bike = type === 'okada';
      bodies.set(type, hull([[-l*.48,.23],[-l*.5,.43],[-l*.32,.55],[l*.17,.52],[l*.49,.4],[l*.46,.24]], bike ? w*.55 : w));
      cabins.set(type, hull(bus
        ? [[-l*.43,.52],[-l*.43,1.05],[l*.26,1.05],[l*.42,.78],[l*.4,.52]]
        : [[-l*.3,.51],[-l*.19,.78],[l*.09,.78],[l*.29,.5]], bike ? w*.2 : w*.79));
    }
    return {body:bodies.get(type), cabin:cabins.get(type)};
  }
  return {wall, road, glass, chrome, coachwork, architecture, dispose() {
    // Coachwork may belong only to cars which have already left the scene.
    for (const geo of [...bodies.values(), ...cabins.values()]) geo.dispose();
    architecture.dispose(); concrete.dispose(); asphalt.dispose(); wall.dispose(); road.dispose(); glass.dispose(); chrome.dispose();
  }};
}

// Four local print plates shared by all shop signs. Physical surfaces, not floating UI.
export function createNightSigns(THREE, scene, buildings, scale) {
  const plates = [['BLACK', 'FREQUENCY / AFTER HOURS'], ['ÀṢẸ', 'SOUND SYSTEM / ÌLÚ'], ['BEN.MD', 'MIDNIGHT / INDEPENDENT'], ['ỌJÀ', 'NIGHT MARKET / OPEN']];
  const plane = new THREE.PlaneGeometry(1, 1), dummy = new THREE.Object3D();
  plates.forEach(([title, sub], style) => {
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 256;
    const g = canvas.getContext('2d'); g.fillStyle = '#080a0d'; g.fillRect(0,0,512,256);
    g.fillStyle = style % 2 ? '#91283c' : '#527b82'; g.fillRect(0,0,12,256);
    g.fillStyle = '#d6d1c8'; g.font = 'bold 74px sans-serif'; g.fillText(title,30,112);
    g.fillStyle = '#c2a7ab'; g.font = '18px monospace'; g.fillText(sub,32,160);
    g.fillStyle = '#8b3449'; g.fillRect(32,195,144,3); g.font = '14px monospace'; g.fillText('XI / 00'+(style+1),380,221);
    const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace;
    const selected = buildings.filter(b => (b.district === 'street' || b.seed % 5 === 0) && Math.floor(b.seed / 5) % 4 === style);
    const mesh = new THREE.InstancedMesh(plane, new THREE.MeshBasicMaterial({map, color:'#b8b8b8'}), selected.length*4);
    let i=0;
    for (const b of selected) {
      const x=(b.x0+b.x1)*scale/2,z=(b.y0+b.y1)*scale/2,w=(b.x1-b.x0)*scale,d=(b.y1-b.y0)*scale;
      for (const side of [-1,1]) {
        dummy.position.set(x,2.8,z+side*(d/2+.18)); dummy.rotation.set(0,side<0?Math.PI:0,0); dummy.scale.set(Math.min(2.8,w*.8),1.1,1);dummy.updateMatrix();mesh.setMatrixAt(i++,dummy.matrix);
        dummy.position.set(x+side*(w/2+.18),2.8,z);dummy.rotation.y=side*Math.PI/2;dummy.scale.x=Math.min(2.8,d*.8);dummy.updateMatrix();mesh.setMatrixAt(i++,dummy.matrix);
      }
    }
    scene.add(mesh);
  });
}

// Suspended cloth blades add a readable Black punk identity above the walkway.
// Their static folds and cut hems need no animation, lights or external texture.
export function createStreetBanners(THREE, scene, buildings, scale) {
  const canvas = document.createElement('canvas'); canvas.width=256; canvas.height=512;
  const g=canvas.getContext('2d');g.fillStyle='#100b13';g.fillRect(0,0,256,512);
  g.fillStyle='#72213c';g.fillRect(0,0,20,512);g.fillStyle='#c1cacd';g.fillRect(226,0,3,512);
  g.strokeStyle='#d4c7bd';g.lineWidth=2;
  for(let i=0;i<5;i++){g.beginPath();g.moveTo(48+i*23,45);g.lineTo(80+i*23,97);g.lineTo(48+i*23,149);g.stroke();}
  g.fillStyle='#e0dbd3';g.textAlign='center';g.font='bold 43px sans-serif';g.fillText('BLACK',128,227);
  g.font='bold 27px monospace';g.fillText('FREQUENCY',128,268);g.fillStyle='#b8a2aa';g.font='20px monospace';g.fillText('ÌLÚ / ÀṢẸ',128,322);
  g.fillStyle='#8fc0c4';g.fillRect(60,356,135,3);g.font='16px monospace';g.fillText('AFTER HOURS',128,408);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
  const cloth=new THREE.PlaneGeometry(1,1,5,8),p=cloth.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,Math.sin(x*9+y*3)*.045);if(y<-.49)p.setY(i,y+.12*(x+.5));}cloth.computeVertexNormals();
  const locations=buildings.filter(b=>(b.district==='street'||b.district==='avenue')&&b.seed%3===0);
  const banners=new THREE.InstancedMesh(cloth,new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,color:'#b9b9b9'}),locations.length*2);
  const arms=new THREE.InstancedMesh(new THREE.CylinderGeometry(.022,.022,1,6),new THREE.MeshStandardMaterial({color:'#6b7482',metalness:.6,roughness:.4}),locations.length*2);
  const dummy=new THREE.Object3D();let i=0;
  for(const b of locations){const x=(b.x0+b.x1)*scale/2,z=(b.y0+b.y1)*scale/2,w=(b.x1-b.x0)*scale;
    for(const side of [-1,1]){
      dummy.position.set(x+side*(w/2+.63),3.8,z);dummy.rotation.set(0,0,0);dummy.scale.set(1.05,2.35,1);dummy.updateMatrix();banners.setMatrixAt(i,dummy.matrix);
      dummy.position.set(x+side*(w/2+.63),5.03,z);dummy.rotation.z=Math.PI/2;dummy.scale.set(1,1.27,1);dummy.updateMatrix();arms.setMatrixAt(i++,dummy.matrix);
    }
  }
  scene.add(banners,arms);
}
