import * as THREE from '../vendor/three.min.js';
import { LOOK, createInk, createNightSky, createPost, drawNightSky } from '../3d/look.js';
import { createHero } from '../3d/hero.js';
import { cityLight } from './story.js';
import { createLagoon } from './environment.js';
import { createRainCast, createRainPerformance } from './cast.js';

export function createRainArt(host, { reduced, coarse, onLost }) {
  const renderer = new THREE.WebGLRenderer({ antialias: !coarse, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.info.autoReset = false; host.append(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(46, 1, .1, 350);
  scene.fog = new THREE.FogExp2('#17131e', .008);
  const ink = createInk(THREE), sky = createNightSky({ THREE, scene, camera, reduced, coarse });
  scene.add(new THREE.HemisphereLight('#c9cfe7', '#201320', .65));
  const key = new THREE.DirectionalLight('#ffe4be', 2.5); key.position.set(-5, 8, 8); scene.add(key);
  const cyan = new THREE.DirectionalLight('#91dce9', 1.8); cyan.position.set(4, 3, -5); scene.add(cyan);
  const rose = new THREE.DirectionalLight('#ec6676', 1.3); rose.position.set(-6, 2, -2); scene.add(rose);
  const lagoon = createLagoon({ THREE, scene, ramp: ink.ramp });
  const hero = createHero({ THREE, scene }); hero.root.position.set(-1.4, 0, 4.4); hero.root.rotation.y=.2;
  const perform = createRainPerformance(hero), cast = createRainCast({ THREE, scene, ink });
  const { dog, orca } = cast;
  const ripples = Array.from({length:3},()=>{const m=new THREE.Mesh(new THREE.RingGeometry(1,1.012,64),new THREE.MeshBasicMaterial({color:LOOK.cyan,transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false}));m.position.set(2,.025,-6);m.rotation.x=-Math.PI/2;scene.add(m);return m;});
  const stepRing = new THREE.Mesh(new THREE.RingGeometry(.7,.715,48),new THREE.MeshBasicMaterial({color:LOOK.rose,transparent:true,opacity:0,side:THREE.DoubleSide}));stepRing.position.set(-1.4,.025,4.4);stepRing.rotation.x=-Math.PI/2;scene.add(stepRing);
  const post = createPost({THREE,renderer,scene,camera,coarse,reduced,preserveBlack:true,onLinear:on=>lagoon.setLinear(on)});
  let phone=false;
  function resize(){const w=host.clientWidth,h=host.clientHeight;phone=w<=600;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=phone?46:48;camera.position.set(phone?0:8,phone?2.8:3.8,phone?11.8:13.5);camera.lookAt(0,1,phone?-.7:-1);camera.updateProjectionMatrix();post.resize();}
  const lost=e=>{e.preventDefault();onLost();};renderer.domElement.addEventListener('webglcontextlost',lost);resize();
  return { resize, inspect:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,post:post.enabled}), render({beat,elapsed,time,still,hello={amount:0,wag:0}}) {
    const quiet=reduced||still, t=quiet?0:time, e=quiet?1:elapsed;
    sky.update(t);const stepping=beat===1&&!quiet&&e<1.6;
    hero.update({time:t,dt:1/30,speed:stepping?2:0,step:stepping?e*7:0,onGround:true,vy:0,dash:null,laserPose:0,lean:0,reduced:quiet});
    perform({beat,time:t,quiet,stepping});hero.root.position.x=-1.65+(beat>=1?.25:0);hero.root.rotation.y=beat===2?.38:.2;
    dog.position.x=beat===6?-.48:.4;cast.update({beat,time:t,quiet,hello});
    orca.visible=beat>=4;orca.position.set(2,-3,-6);orca.rotation.set(0,-1.05,0);
    if(beat===4){const p=Math.min(1,e/4);orca.position.y=quiet?1.3:-2.7+Math.sin(p*Math.PI)*5;orca.rotation.z=quiet?-.2:-.5+p;orca.rotation.x=-.35;}
    if(beat===5){orca.position.y=quiet?.6:.6+Math.sin(t)*.08;orca.rotation.x=-.9;}
    if(beat===6)orca.visible=false;
    ripples.forEach((m,i)=>{m.visible=beat>=4;const a=quiet?.5:((elapsed*.22+i/3)%1);m.scale.setScalar(1+a*4);m.material.opacity=(1-a)*.18;});
    lagoon.update(t,cityLight(beat,elapsed,quiet),beat>=4?1:0,dog.position.x);
    stepRing.material.opacity=stepping?.4*(1-e/1.6):0;stepRing.scale.setScalar(1+Math.min(e,1.6));
    renderer.info.reset();post.render();
  }, dispose(){renderer.domElement.removeEventListener('webglcontextlost',lost);post.dispose();const gs=new Set(),ms=new Set(),ts=new Set([...lagoon.textures,cast.texture]);scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material){ms.add(o.material);if(o.material.gradientMap)ts.add(o.material.gradientMap);if(o.material.map)ts.add(o.material.map);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());renderer.dispose();renderer.domElement.remove();} };
}

// Lightweight illustrated fallback, using the same sky and colours. Story controls still work.
export function drawFallback(canvas, beat, time, reduced, hello={amount:0,wag:0}) {
  const w=canvas.width=canvas.clientWidth*devicePixelRatio,h=canvas.height=canvas.clientHeight*devicePixelRatio,c=canvas.getContext('2d');
  drawNightSky(c,w,h*.7,time,reduced);c.fillStyle='#07151c';c.fillRect(0,h*.44,w,h*.56);
  for(let i=0;i<23;i++){const x=i*w/22,th=(.04+(i*7%11)/70)*h;c.fillStyle='#17151f';c.fillRect(x,h*.45-th,w/30,th);c.fillStyle=i%2?LOOK.rose:LOOK.gold;for(let k=0;k<3;k++)c.fillRect(x+3,h*.45-th+8+k*th/4,2,3);}
  c.fillStyle=LOOK.rose;c.globalAlpha=.18;for(let i=0;i<12;i++)c.fillRect(i*w/11,h*.47,3,h*.15);c.globalAlpha=1;
  if(beat>=4){c.save();c.translate(w*.6,h*.42);c.rotate(-.4);c.fillStyle='#191922';c.beginPath();c.ellipse(0,0,w*.075,h*.1,0,0,Math.PI*2);c.fill();c.fillStyle='#e8e2df';c.beginPath();c.ellipse(0,h*.015,w*.035,h*.07,0,0,Math.PI*2);c.fill();c.restore();}
  c.strokeStyle='#29212a';c.lineWidth=Math.max(2,w*.009);c.lineCap='round';c.beginPath();c.moveTo(w*.245,h*.595);c.quadraticCurveTo(w*.2,h*(.55-hello.wag*.025),w*.205,h*(.535-hello.wag*.035));c.stroke();
  c.fillStyle='#29212a';c.beginPath();c.ellipse(w*.3,h*.6,w*.07,h*.035,0,0,Math.PI*2);c.fill();c.fillStyle='#ad7347';c.beginPath();c.arc(w*.36,h*(.57-hello.amount*.008),w*.024,0,Math.PI*2);c.fill();
}
