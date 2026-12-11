import * as THREE from '../vendor/three.min.js';
import { LOOK, createCelMaterial, createInk, createNightSky, createPost, drawNightSky } from '../3d/look.js';
import { createHero } from '../3d/hero.js';
import { cityLight } from './story.js';

export function createRainArt(host, { reduced, coarse, onLost }) {
  const renderer = new THREE.WebGLRenderer({ antialias: !coarse, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace; host.append(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(48, 1, .1, 350);
  const ink = createInk(THREE), sky = createNightSky({ THREE, scene, camera, reduced, coarse });
  scene.add(new THREE.HemisphereLight('#cfbded', '#352329', 2.1));
  const moon = new THREE.DirectionalLight('#ffe0bf', 2.6); moon.position.set(-8, 14, 9); scene.add(moon);
  const rim = new THREE.DirectionalLight('#dc789c', 2); rim.position.set(8, 5, -4); scene.add(rim);
  const mat = c => createCelMaterial(THREE, { color: c, gradientMap: ink.ramp });
  const light = c => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.6), toneMapped: false });
  const black = mat('#1b1b25'), brown = mat('#ae7347'), pale = mat('#e1e2df'), neon = [light(LOOK.rose), light(LOOK.cyan), light(LOOK.gold)];
  const sphere = new THREE.SphereGeometry(1, 24, 16), cube = new THREE.BoxGeometry(1, 1, 1);
  function mesh(parent, geometry, material, pos, scale = [1, 1, 1]) { const m = new THREE.Mesh(geometry, material); m.position.set(...pos); m.scale.set(...scale); parent.add(m); return m; }
  const ellipsoid = (parent, material, pos, scale) => mesh(parent, sphere, material, pos, scale);
  const box = (parent, material, pos, scale) => mesh(parent, cube, material, pos, scale);
  const city = new THREE.Group(); scene.add(city);
  const towerMaterial = mat('#151822');
  const streakCanvas = document.createElement('canvas'); streakCanvas.width=64; streakCanvas.height=256; const paint=streakCanvas.getContext('2d');
  for(let y=0;y<256;y++){const taper=Math.sin(y/256*Math.PI);const spread=8+Math.sin(y*.11)*4+(y%7);const alpha=(.14+(y*17%13)/18)*taper;const fade=paint.createLinearGradient(32-spread,0,32+spread,0);fade.addColorStop(0,'#ffffff00');fade.addColorStop(.5,`rgba(255,255,255,${alpha})`);fade.addColorStop(1,'#ffffff00');paint.fillStyle=fade;paint.fillRect(0,y,64,1);}
  const streakTexture = new THREE.CanvasTexture(streakCanvas);
  const towers = new THREE.InstancedMesh(cube, towerMaterial, 28), windows = new THREE.InstancedMesh(cube, light(LOOK.gold), 336), reflections = new THREE.InstancedMesh(cube, new THREE.MeshBasicMaterial({ color: '#d788ac', map: streakTexture, transparent: true, opacity: .35, depthWrite: false }), 28);
  const dummy = new THREE.Object3D(); let wi = 0;
  for (let i = 0; i < 28; i++) {
    const x = (i - 13.5) * 2.8, h = 3 + (i * 7 % 11), z = -28 - (i % 3) * 4;
    dummy.position.set(x, h / 2, z); dummy.scale.set(2, h, 2.2); dummy.updateMatrix(); towers.setMatrixAt(i, dummy.matrix);
    for (let n = 0; n < 12; n++) { dummy.position.set(x - .65 + (n % 3) * .65, .6 + Math.floor(n / 3) * h / 4, z + 1.12); dummy.scale.set(.09, .55, .03); dummy.updateMatrix(); windows.setMatrixAt(wi, dummy.matrix); windows.setColorAt(wi++, new THREE.Color(i % 3 === 0 ? LOOK.cyan : i % 3 === 1 ? LOOK.rose : LOOK.gold)); }
    dummy.position.set(x, .014, -18 + i % 4); dummy.scale.set(.16 + i % 3 * .1, .01, 8 + i % 4); dummy.updateMatrix(); reflections.setMatrixAt(i, dummy.matrix);
  }
  city.add(towers, windows, reflections);
  box(scene, mat('#081920'), [0, -.08, -12], [100, .1, 40]);
  box(scene, mat('#151420'), [0, -.12, 7], [100, .2, 15]);
  box(scene, neon[1], [0, .03, .3], [80, .035, .045]);
  for (let i = 0; i < 15; i++) box(scene, mat('#302833'), [(i - 7) * 2.2, .006, 7], [.018, .01, 13]);
  const wet = new THREE.MeshBasicMaterial({ color: LOOK.rose, map: streakTexture, transparent: true, opacity: .3, depthWrite: false });
  for (let i = 0; i < 12; i++) box(scene, wet, [(i - 5) * 1.5, .012, 2 + (i % 4) * 2], [.18 + i % 3 * .2, .01, 1.8 + i % 2]);
  for (const x of [-6.5, 6.5]) {
    box(scene, black, [x, 2.5, 1.1], [.07, 5, .07]); box(scene, neon[0], [x, 4.9, 1.1], [1.2, .04, .07]);
    box(scene, wet, [x, .018, 5.5], [.32, .01, 8]);
  }
  const hero = createHero({ THREE, scene }); hero.root.position.set(-1.65, 0, 4.4); hero.root.rotation.y = .55;
  const dog = new THREE.Group(); scene.add(dog); dog.position.set(.4, 0, 4.2); dog.rotation.y = .5;
  ellipsoid(dog, black, [0, .68, 0], [.36, .4, .7]);
  for (const x of [-.25, .25]) for (const z of [-.43, .43]) {
    ellipsoid(dog, black, [x, .36, z], [.12, .35, .14]); ellipsoid(dog, brown, [x, .1, z + .07], [.13, .12, .2]);
  }
  const dogHead = new THREE.Group(); dogHead.position.set(0, .85, .53); dog.add(dogHead);
  ellipsoid(dogHead, black, [0, .1, 0], [.31, .29, .32]); ellipsoid(dogHead, brown, [0, -.02, .25], [.23, .15, .22]);
  ellipsoid(dogHead, black, [0, .035, .43], [.13, .085, .065]);
  for (const x of [-1, 1]) { const ear = ellipsoid(dogHead, black, [x * .29, .08, -.04], [.11, .22, .17]); ear.rotation.z = x * .3; ellipsoid(dogHead, brown, [x * .17, .23, .23], [.075, .045, .025]); ellipsoid(dogHead, pale, [x * .17, .15, .272], [.028, .025, .018]); }
  const collar = mesh(dog, new THREE.TorusGeometry(.29, .025, 6, 32), neon[2], [0, .8, .42]); collar.rotation.x = -.5;
  const tail = mesh(dog, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0,.75,-.5),new THREE.Vector3(.12,.9,-.95),new THREE.Vector3(.2,1.18,-1.08)]), 12, .07, 6, false), black, [0,0,0]);
  ink.outline(dog, .012);
  const orca = new THREE.Group(); scene.add(orca);
  ellipsoid(orca, black, [0,0,0], [.72,.83,2.05]);
  ellipsoid(orca, pale, [0,-.48,.4], [.57,.38,1.35]);
  for (const side of [-1,1]) {
    const patch = ellipsoid(orca,pale,[side*.64,.22,1.05],[.09,.17,.38]);patch.rotation.y=side*.2;
    const fin = ellipsoid(orca,black,[side*.93,-.35,.35],[.66,.1,.44]);fin.rotation.z=-side*.3;fin.rotation.y=side*.35;
    const fluke = ellipsoid(orca,black,[side*.55,-.12,-1.95],[.74,.1,.35]);fluke.rotation.y=side*.4;
  }
  const dorsalShape=new THREE.Shape();dorsalShape.moveTo(0,0);dorsalShape.quadraticCurveTo(.25,.8,.15,1.6);dorsalShape.quadraticCurveTo(-.5,.8,-.55,0);dorsalShape.closePath();
  const dorsal = mesh(orca,new THREE.ExtrudeGeometry(dorsalShape,{depth:.08,bevelEnabled:true,bevelSize:.04,bevelThickness:.03,bevelSegments:2,steps:1}),black,[0,.65,-.2]);dorsal.rotation.y=Math.PI/2;
  ink.outline(orca,.02);
  const ripples = Array.from({length:3},(_,i)=>{const m=mesh(scene,new THREE.RingGeometry(1,1.015,64),new THREE.MeshBasicMaterial({color:LOOK.cyan,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}),[2,.025,-6]);m.rotation.x=-Math.PI/2;m.scale.setScalar(1+i*.5);return m;});
  const stepRing = mesh(scene,new THREE.RingGeometry(.7,.72,48),new THREE.MeshBasicMaterial({color:LOOK.rose,transparent:true,opacity:0,side:THREE.DoubleSide}),[-1.65,.03,4.4]);stepRing.rotation.x=-Math.PI/2;
  const post = createPost({THREE,renderer,scene,camera,coarse,reduced,preserveBlack:true});
  function resize(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.set(camera.aspect<.8?5:10,camera.aspect<.8?6:6,camera.aspect<.8?22:18);camera.lookAt(0,1,-2);camera.updateProjectionMatrix();post.resize();}
  const lost=e=>{e.preventDefault();onLost();};renderer.domElement.addEventListener('webglcontextlost',lost);resize();
  return { resize, render({beat,elapsed,time,still}) {
    const quiet=reduced||still, t=quiet?0:time, e=quiet?1:elapsed;
    sky.update(t);const stepping=beat===1&&!quiet&&e<1.6;
    hero.update({time:t,dt:1/30,speed:stepping?2:0,step:stepping?e*7:0,onGround:true,vy:0,dash:null,laserPose:0,lean:0,reduced:quiet});
    hero.root.position.x=-1.65+(beat>=1?.25:0);hero.root.rotation.y=beat===2?1.0:.55;
    dog.position.x=beat===6?-.65:.4;dogHead.rotation.x=beat===3?-.7:beat>=4?-.2:0;tail.rotation.z=quiet?0:Math.sin(t*5)*.12;
    orca.visible=beat>=4;orca.position.set(2,-3,-6);orca.rotation.set(0,-1.0,0);
    if(beat===4){const p=Math.min(1,e/4);orca.position.y=quiet?1.5:-2.7+Math.sin(p*Math.PI)*5;orca.rotation.z=quiet?-.25:-.5+p;orca.rotation.x=-.5;}
    if(beat===5){orca.position.y=quiet?.6:.6+Math.sin(t)*.08;orca.rotation.x=-.9;}
    if(beat===6)orca.visible=false;
    ripples.forEach((m,i)=>{m.visible=beat>=4;const a=quiet?.5:((elapsed*.22+i/3)%1);m.scale.setScalar(1+a*4);m.material.opacity=(1-a)*.3;});
    windows.material.color.setScalar(cityLight(beat,elapsed,quiet)*1.6);reflections.material.opacity=.23*cityLight(beat,elapsed,quiet);
    stepRing.material.opacity=stepping?.45*(1-e/1.6):0;stepRing.scale.setScalar(1+Math.min(e,1.6));
    post.render();
  }, dispose(){renderer.domElement.removeEventListener('webglcontextlost',lost);post.dispose();const gs=new Set(),ms=new Set(),ts=new Set();scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material){ms.add(o.material);if(o.material.gradientMap)ts.add(o.material.gradientMap);if(o.material.map)ts.add(o.material.map);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());renderer.dispose();renderer.domElement.remove();} };
}

// Lightweight illustrated fallback, using the same sky and colours. Story controls still work.
export function drawFallback(canvas, beat, time, reduced) {
  const w=canvas.width=canvas.clientWidth*devicePixelRatio,h=canvas.height=canvas.clientHeight*devicePixelRatio,c=canvas.getContext('2d');
  drawNightSky(c,w,h*.7,time,reduced);c.fillStyle='#07151c';c.fillRect(0,h*.44,w,h*.56);
  for(let i=0;i<23;i++){const x=i*w/22,th=(.04+(i*7%11)/70)*h;c.fillStyle='#17151f';c.fillRect(x,h*.45-th,w/30,th);c.fillStyle=i%2?LOOK.rose:LOOK.gold;for(let k=0;k<3;k++)c.fillRect(x+3,h*.45-th+8+k*th/4,2,3);}
  c.fillStyle=LOOK.rose;c.globalAlpha=.18;for(let i=0;i<12;i++)c.fillRect(i*w/11,h*.47,3,h*.15);c.globalAlpha=1;
  if(beat>=4){c.save();c.translate(w*.6,h*.42);c.rotate(-.4);c.fillStyle='#191922';c.beginPath();c.ellipse(0,0,w*.075,h*.1,0,0,Math.PI*2);c.fill();c.fillStyle='#e8e2df';c.beginPath();c.ellipse(0,h*.015,w*.035,h*.07,0,0,Math.PI*2);c.fill();c.restore();}
  c.fillStyle='#29212a';c.beginPath();c.ellipse(w*.3,h*.6,w*.07,h*.035,0,0,Math.PI*2);c.fill();c.fillStyle='#ad7347';c.beginPath();c.arc(w*.36,h*.57,w*.024,0,Math.PI*2);c.fill();
}
