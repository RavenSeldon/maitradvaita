import * as THREE from '../../xi/vendor/three.min.js';
import { createDojoFighter } from './dojo-rig.js';
import { createDojoVistaMaterial } from './dojo-materials.js';
import { turnToward, createComboFlow, dojoLightingMood } from './dojo-motion.js';
import { DOJO_VIEW, dojoCameraDistance, createDojoFrameHold } from './dojo-camera.js';
import { createConstellationWeave } from './dojo-weave.js';
import { bootContact, createDojoContactReadout } from './dojo-contact.js';
import { NEON, makeNeonPanel } from './dojo-neon.js';
import { ACCENT_TRIANGLES, contactAccents } from './dojo-impact.js';
import { attackZone } from '../core/dojo.js';

// A presentation of the existing bout, never a second simulation or animation loop.
export function createDojoThree(stage, onLost) {
  const scene=new THREE.Scene();scene.background=new THREE.Color(NEON.ink);scene.fog=new THREE.FogExp2(NEON.ink,.025);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  const element=renderer.domElement;element.className='dojo-webgl';element.setAttribute('role','img');
  element.setAttribute('aria-label','Two articulated sparring partners in a midnight Cyberwakanda training hall overlooking the neon city.');
  const camera=new THREE.PerspectiveCamera(42,1,.1,140);
  const materials=new Set(),geometries=new Set(),textures=new Set();
  const standard=(color,roughness=.55,metalness=.35)=>{const m=new THREE.MeshStandardMaterial({color,roughness,metalness});materials.add(m);return m;};
  const light=color=>{const m=new THREE.MeshBasicMaterial({color});materials.add(m);return m;};
  const steel=standard('#202c33',.4,.45),floorMat=standard('#191820',.44,.28),gold=standard('#bea8b4',.4,.45),wall=standard('#152030',.85,.1);
  const timber=standard('#282432',.85,.04),linen=standard('#aab4b1',.96,0);
  const neonCyan=light(NEON.cyan),neonMagenta=light(NEON.magenta),neonGold=light(NEON.gold);
  const ice=light('#c7dce6'),violet=light('#b19cbf'),warm=light('#d6a8b9'),red=light('#db6a83');
  function mesh(g,m,x=0,y=0,z=0){geometries.add(g);const o=new THREE.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o;}
  const box=(w,h,d,m,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
  function rod(a,b,r,m){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),v=end.clone().sub(start);const o=mesh(new THREE.CylinderGeometry(r,r,v.length(),6),m);o.position.copy(start.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;}
  function ring(r,color,x=0,z=0,width=.022){const o=mesh(new THREE.RingGeometry(r-width,r,80),color,x,.025,z);o.rotation.x=-Math.PI/2;return o;}
  scene.add(new THREE.HemisphereLight('#879dcc','#271831',.65));
  const key=new THREE.DirectionalLight('#ffe7d5',3.2);key.position.set(-3,6,7);scene.add(key);
  // One bounded shadow map grounds the tailored silhouettes without postprocessing.
  key.castShadow=true;const shadowSize=matchMedia('(pointer: coarse)').matches?1024:2048;key.shadow.mapSize.set(shadowSize,shadowSize);
  Object.assign(key.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:1,far:28});
  key.shadow.bias=-.0004;key.shadow.normalBias=.025;
  const rim=new THREE.DirectionalLight(NEON.cyan,2.8);rim.position.set(5,5,-6);scene.add(rim);
  const violetRim=new THREE.DirectionalLight(NEON.magenta,1.5);violetRim.position.set(-6,4,-2);scene.add(violetRim);
  box(21,.35,17,steel,0,-.25,0);const deck=box(16,.06,10,floorMat,0,-.025,0);deck.receiveShadow=true;
  // Code-drawn timber grain and woven mat; no downloaded textures or extra render pass.
  function surface(kind){
    const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');
    ctx.fillStyle=kind==='wood'?'#a58a70':'#78817b';ctx.fillRect(0,0,512,512);
    let seed=41;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    if(kind==='wood'){
      for(let i=0;i<650;i++){const y=random()*512;ctx.strokeStyle=`rgba(35,21,14,${.02+random()*.12})`;ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(180,y+random()*5,340,y-random()*5,512,y);ctx.stroke();}
      for(let y=0;y<512;y+=64){ctx.fillStyle='#554235';ctx.fillRect(0,y,512,2);ctx.fillRect(y%128?170:370,y,1,64);}
    }else{
      for(let i=0;i<512;i+=4){ctx.fillStyle=i%8?'#727b76':'#838b83';ctx.fillRect(0,i,512,1);ctx.fillStyle='rgba(30,42,39,.16)';ctx.fillRect(i,0,1,512);}
    }
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(kind==='wood'?3:5,kind==='wood'?3:5);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.colorSpace=THREE.SRGBColorSpace;textures.add(t);return t;
  }
  floorMat.map=surface('wood');
  const mat=standard('#363742',.82,.08);mat.map=surface('weave');
  const trainingMat=mesh(new THREE.CircleGeometry(4.68,96),mat,0,.017,0);trainingMat.rotation.x=-Math.PI/2;trainingMat.receiveShadow=true;
  // Brass runners frame the charcoal deck; the sparring circle stays visually quiet.
  for(const x of [-7.8,7.8])box(.025,.01,9.6,gold,x,.015,0);
  ring(4.65,gold);ring(4.53,steel,0,0,.12);ring(4.42,ice,0,0,.006);ring(1.15,gold);ring(.25,gold);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;rod([Math.cos(a)*.25,.025,Math.sin(a)*.25],[Math.cos(a)*1.15,.025,Math.sin(a)*1.15],.012,gold);}
  for(const z of [-4.8,4.8])for(let x=-7;x<8;x+=2)box(1.1,.012,.025,z<0?ice:violet,x,.02,z);
  const lamps=[];
  for(let i=0;i<8;i++){const a=i*Math.PI/4,x=Math.cos(a)*4.85,z=Math.sin(a)*4.85;mesh(new THREE.CylinderGeometry(.10,.14,.12,10),gold,x,.06,z);lamps.push(mesh(new THREE.SphereGeometry(.065,8,6),warm,x,.16,z));}
  // Angular, open-sided hall with woven brass braces and fine ceiling lights.
  for(const x of [-8.6,8.6])for(const z of [-6.2,0,6.2]){
    mesh(new THREE.CylinderGeometry(.24,.42,7,6),steel,x,3.4,z);
    rod([x-.19,.4,z+.1],[x+.19,6.7,z+.1],.022,gold);
    for(let y=.7;y<6.3;y+=1.1){rod([x-.27,y,z+.22],[x+.27,y+.5,z+.22],.024,gold);rod([x+.27,y+.5,z+.22],[x-.27,y+1,z+.22],.024,gold);}
  }
  for(const z of [-6.2,0,6.2]){box(18,.22,.3,steel,0,6.9,z);box(8,.04,.08,ice,0,6.75,z);}
  for(const x of [-8.6,8.6])box(.3,.22,13,steel,x,6.9,0);
  for(const x of [-6,6]){box(.12,.06,10,ice,x,5.7,-1);box(.24,.14,10,steel,x,5.8,-1);}
  box(4,.06,.12,warm,0,5.6,-5.9);
  // Open the hall onto an authored city vista. UVs select only the skyline in
  // the existing original Cyberwakanda illustration; one existing local bitmap shared by both surfaces.
  const vistaMaterial=createDojoVistaMaterial();materials.add(vistaMaterial);
  const vista=mesh(new THREE.PlaneGeometry(28,15.5),vistaMaterial,0,4.9,-19);vista.visible=false;
  stage.dataset.skyline='loading';
  const vistaTexture=new THREE.TextureLoader().load(new URL('../../public/artwork/nirvana-cyberdojo.webp',import.meta.url).href,texture=>{
    if(dead){texture.dispose();return;}
    vista.visible=reflectedCity.visible=true;proceduralCity.visible=false;reflectedVista.needsUpdate=true;stage.dataset.skyline='ready';
    if(latest&&latest.phase!=='paused')draw(latest,quietMode,reducedMode);
  },undefined,()=>{if(!dead)stage.dataset.skyline='fallback';});
  vistaTexture.colorSpace=THREE.SRGBColorSpace;vistaTexture.offset.set(.425,.45);vistaTexture.repeat.set(.40,.39);textures.add(vistaTexture);vistaMaterial.map=vistaTexture;
  for(const x of [-7.5,7.5])box(3,6.5,.28,wall,x,3.1,-6.65);
  for(const radius of [4.85,5.02]){
    mesh(new THREE.TorusGeometry(radius,radius<5?.075:.018,6,80,Math.PI),radius<5?gold:ice,0,1.35,-6.5);
    for(const side of [-1,1])rod([side*radius,.1,-6.5],[side*radius,1.35,-6.5],radius<5?.075:.018,radius<5?gold:ice);
  }
  // Warm acoustic slats, inset windows and a ceremonial, woven training backdrop.
  const slatGeometry=new THREE.BoxGeometry(.075,6.1,.13);geometries.add(slatGeometry);
  const slats=new THREE.InstancedMesh(slatGeometry,timber,28),transform=new THREE.Matrix4();
  for(let i=0;i<28;i++){transform.makeTranslation((i<14?-1:1)*(6.1+(i%14)*.212),3.12,-6.43);slats.setMatrixAt(i,transform);}scene.add(slats);
  const screen=standard('#102638',.35,.4);screen.transparent=true;screen.opacity=.16;screen.depthWrite=false;
  box(5.7,4.9,.04,screen,0,3.7,-6.25);
  const textileTexture=new THREE.CanvasTexture(createConstellationWeave());
  textileTexture.colorSpace=THREE.SRGBColorSpace;textures.add(textileTexture);
  const textile=new THREE.MeshBasicMaterial({map:textileTexture,color:'#cbd5df'});materials.add(textile);
  const champagne=standard('#c9b17b',.55,.4);
  for(const x of [-4.45,4.45]){
    mesh(new THREE.PlaneGeometry(1.15,3.5),textile,x,3.2,-6.12);
    box(1.25,.065,.1,champagne,x,4.97,-6.13);box(1.25,.065,.1,champagne,x,1.43,-6.13);
  }
  // Narrow luminous weave, dark glass and a suspended bronze halo frame the room.
  const glass=new THREE.MeshStandardMaterial({color:'#18474e',metalness:.65,roughness:.28});materials.add(glass);
  for(const x of [-3.35,3.35]){
    box(.52,3.6,.07,glass,x,2.7,-6.13);
    for(let y=1.1;y<4.2;y+=.42){rod([x-.18,y,-6.07],[x+.18,y+.2,-6.07],.009,ice);rod([x+.18,y+.2,-6.07],[x-.18,y+.4,-6.07],.009,gold);}
  }
  mesh(new THREE.TorusGeometry(1.04,.018,6,64),gold,0,3.64,-6.10);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;rod([Math.cos(a)*1.10,3.64+Math.sin(a)*1.10,-6.08],[Math.cos(a)*1.18,3.64+Math.sin(a)*1.18,-6.08],.012,i%3?gold:ice);}
  const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=64;
  const glowContext=glowCanvas.getContext('2d'),glowGradient=glowContext.createRadialGradient(32,32,0,32,32,32);
  glowGradient.addColorStop(0,'rgba(255,255,255,.7)');glowGradient.addColorStop(.3,'rgba(255,255,255,.2)');glowGradient.addColorStop(1,'rgba(255,255,255,0)');glowContext.fillStyle=glowGradient;glowContext.fillRect(0,0,64,64);
  const glowTexture=new THREE.CanvasTexture(glowCanvas);textures.add(glowTexture);
  for(const side of [-1,1]){
    const glowMat=new THREE.MeshBasicMaterial({color:side<0?NEON.magenta:NEON.cyan,map:glowTexture,transparent:true,opacity:.34,depthWrite:false,blending:THREE.AdditiveBlending});materials.add(glowMat);
    const pool=mesh(new THREE.PlaneGeometry(5.5,7),glowMat,side*3.7,.022,-2.6);pool.rotation.x=-Math.PI/2;
    mesh(new THREE.PlaneGeometry(3.8,5.8),glowMat,side*3.35,2.5,-6.02);
  }
  // One small point cloud: slow motes behind the action, frozen by Stillness and pause.
  const moteGeometry=new THREE.BufferGeometry(),moteData=new Float32Array(36*3);
  for(let i=0;i<36;i++){moteData[i*3]=Math.sin(i*17.13)*7;moteData[i*3+1]=.5+(i%13)*.27;moteData[i*3+2]=-3-(i%5)*.48;}
  moteGeometry.setAttribute('position',new THREE.BufferAttribute(moteData,3));geometries.add(moteGeometry);
  const moteMaterial=new THREE.PointsMaterial({color:'#d7c699',size:.045,map:glowTexture,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending});materials.add(moteMaterial);
  const motes=new THREE.Points(moteGeometry,moteMaterial);scene.add(motes);
  // Low benches and cylindrical training posts make this a working practice room.
  for(const x of [-7.2,7.2]){
    box(1.5,.13,3.3,timber,x,.45,-1.5);for(const z of [-2.8,-.2])box(1.2,.44,.13,steel,x,.20,z);
    mesh(new THREE.CylinderGeometry(.21,.24,1.7,24),timber,x,.86,-4.6);
    for(const y of [.8,1.2])rod([x-.48,y,-4.5],[x+.48,y,-4.5],.065,timber);
    mesh(new THREE.CylinderGeometry(.35,.35,.95,32),linen,x,4.4,-4.9);
    for(const y of [3.92,4.1,4.7,4.88]){const band=mesh(new THREE.TorusGeometry(.355,.012,5,32),gold,x,y,-4.9);band.rotation.x=Math.PI/2;}
    rod([x,4.9,-4.9],[x,6.8,-4.9],.018,gold);
    mesh(new THREE.CylinderGeometry(.30,.30,.018,24),warm,x,3.91,-4.9);
  }
  box(5.9,.08,.07,gold,0,.15,-6.05);
  // Original angular panther-like crest: no external logo or character asset.
  const shape=new THREE.Shape();const points=[[-1.35,1.4],[-.5,.9],[0,1.1],[.5,.9],[1.35,1.4],[1.05,-.2],[.42,-.95],[0,-1.2],[-.42,-.95],[-1.05,-.2]];
  shape.moveTo(...points[0]);points.slice(1).forEach(p=>shape.lineTo(...p));shape.closePath();
  mesh(new THREE.ExtrudeGeometry(shape,{depth:.14,bevelEnabled:true,bevelSize:.06,bevelThickness:.04,bevelSegments:2,steps:1}),steel,0,3.65,-6.03).scale.setScalar(.55);
  rod([-.43,3.76,-5.90],[-.14,3.68,-5.90],.022,ice);rod([.14,3.68,-5.90],[.43,3.76,-5.90],.022,ice);
  rod([-.29,3.35,-5.90],[0,3.16,-5.90],.014,gold);rod([0,3.16,-5.90],[.29,3.35,-5.90],.014,gold);
  for(const x of [-2.75,2.75]){box(.025,3.3,.018,ice,x,2.8,-6.10);box(.065,.018,1.8,ice,x,.024,-4.7);}
  for(const z of [-4.8,4.8]){box(2.5,.009,.014,ice,0,.025,z);}
  function sign(text,w,h,x,y,z,color='#d4e3d9'){
    const c=document.createElement('canvas');c.width=1024;c.height=256;const ctx=c.getContext('2d');ctx.clearRect(0,0,1024,256);ctx.fillStyle=color;ctx.textAlign='center';ctx.font='500 62px "Space Mono", monospace';ctx.fillText(text,512,144);
    const texture=new THREE.CanvasTexture(c);textures.add(texture);const mat=new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});materials.add(mat);return mesh(new THREE.PlaneGeometry(w,h),mat,x,y,z);
  }
  // Put the room's name above the crest instead of behind the fighters' faces.
  // The action band stays clear at phone scale; the wide view retains authorship.
  sign('CYBERWAKANDA',4.8,.94,0,5.65,-6.10);
  sign('BEN.MD / GALACTIC ORCA',4.2,.72,0,5.15,-6.09,'#9aadb8');
  for(const x of [-7.1,7.1]){
    box(.5,2.8,.4,steel,x,1.4,-5.6);box(.025,2.4,.012,x<0?ice:red,x,1.4,-5.38);
    sign(x<0?'EUREKA / SDZ!':'READ · COMMIT · RECOVER',4.4,1.1,x,5.3,-6.20,x<0?'#ff8d9d':'#b8d6d3');
    if(x<0)sign('AKUMA LIGHT DISTRICT',4.4,1.1,x,4.65,-6.20,'#d89cae');
  }
  // High-chroma district panels and diagonal light accents. Their reflection
  // shares the same texture; no render target, post pass, or animated light.
  for(const side of [-1,1]){
    const accent=side<0?NEON.magenta:NEON.cyan, emitter=side<0?neonMagenta:neonCyan;
    const x=side*7.35;
    const panelTexture=new THREE.CanvasTexture(makeNeonPanel(document,accent,NEON.gold));
    panelTexture.colorSpace=THREE.SRGBColorSpace;textures.add(panelTexture);
    const panelMat=new THREE.MeshBasicMaterial({map:panelTexture,toneMapped:false});
    materials.add(panelMat);
    box(1.38,2.66,.08,steel,x,2.85,-6.43);
    mesh(new THREE.PlaneGeometry(1.22,2.5),panelMat,x,2.85,-6.37);
    const reflectionMat=new THREE.MeshBasicMaterial({map:panelTexture,transparent:true,opacity:.13,
      depthWrite:false,blending:THREE.AdditiveBlending});
    materials.add(reflectionMat);
    const mirror=mesh(new THREE.PlaneGeometry(1.25,3.4),reflectionMat,x,.021,-3.35);mirror.rotation.x=-Math.PI/2;
    rod([x-side*.78,1.32,-6.31],[x-side*.78,3.88,-6.31],.021,emitter);
    rod([side*6.7,5.74,-5.9],[side*8.42,6.65,-5.9],.027,emitter);
    rod([side*6.7,5.82,-5.9],[side*7.28,6.14,-5.9],.012,neonGold);
  }
  // Lightweight fallback until the illustrated vista loads; never layer both skylines.
  const proceduralCity=new THREE.Group();scene.add(proceduralCity);
  const city=standard('#0d1323',.8,.1);
  for(let i=0;i<26;i++){
    const x=-25+i*2.05,z=-13-(i%3)*2,h=2+(i*7%13)*.6;
    proceduralCity.add(mesh(new THREE.CylinderGeometry(.45,.8,h,5),city,x,h/2-1,z));
    for(let k=0;k<4;k++)proceduralCity.add(box(.025,h*.65,.02,i%3?violet:ice,x-.28+k*.19,h*.4,z+.6));
    if(i%4===0){proceduralCity.add(rod([x,h-1,z],[x,h+.7,z],.015,warm));}
  }
  // Restrained reflected city colour stays beyond the readable combat mat.
  const reflectedVista= vistaTexture.clone();reflectedVista.repeat.y=-.39;reflectedVista.offset.y=.84;textures.add(reflectedVista);
  const reflectedCityMaterial=new THREE.MeshBasicMaterial({map:reflectedVista,color:'#a5c4d4',transparent:true,opacity:.14,depthWrite:false,blending:THREE.AdditiveBlending});materials.add(reflectedCityMaterial);
  const reflectedCity=mesh(new THREE.PlaneGeometry(17,3),reflectedCityMaterial,0,.02,-5.4);reflectedCity.rotation.x=-Math.PI/2;reflectedCity.visible=false;
  // Floor reflections are restrained light slivers, not another render pass.
  const reflected=new THREE.MeshBasicMaterial({color:'#609d9b',transparent:true,opacity:.07,depthWrite:false});materials.add(reflected);
  for(const x of [-7.2,-5.4,5.4,7.2]){const o=mesh(new THREE.PlaneGeometry(.15,6),reflected,x,.019,0);o.rotation.x=-Math.PI/2;}
  // Broken astral halo and curved light pylons frame the room, outside the fight.
  const haloGlow=new THREE.MeshBasicMaterial({color:'#946cff',transparent:true,opacity:.10,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});materials.add(haloGlow);
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5;
    const arc=mesh(new THREE.TorusGeometry(1.55,.018,5,28,.88),i%2?ice:violet,0,3.66,-5.94);arc.rotation.z=a;
    const bloom=mesh(new THREE.TorusGeometry(1.55,.07,5,28,.88),haloGlow,0,3.66,-5.96);bloom.rotation.z=a;
  }
  const crystal=standard('#4b3777',.26,.55);crystal.emissive=new THREE.Color('#3e146e');crystal.emissiveIntensity=.4;
  for(const side of [-1,1]){
    const x=side*5.2;
    const shard=mesh(new THREE.LatheGeometry([new THREE.Vector2(.015,-.6),new THREE.Vector2(.12,-.35),new THREE.Vector2(.09,.4),new THREE.Vector2(.005,.6)],12),crystal,x,2.6,-5.75);shard.scale.set(.6,2.2,.6);shard.rotation.z=side*.18;
    rod([x,1.1,-5.7],[x,4.2,-5.7],.014,side<0?red:ice);
    const seal=mesh(new THREE.RingGeometry(.55,.58,6),side<0?red:violet,x,.03,-5.3);seal.rotation.x=-Math.PI/2;
    const beamMat=new THREE.MeshBasicMaterial({color:side<0?'#d24a99':'#69d8ec',transparent:true,opacity:.035,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});materials.add(beamMat);
    mesh(new THREE.CylinderGeometry(.10,.8,4.8,6,1,true),beamMat,x,2.45,-5.65);
  }
  const perimeterGlow=new THREE.MeshBasicMaterial({color:'#8268dd',transparent:true,opacity:.13,depthWrite:false,blending:THREE.AdditiveBlending});materials.add(perimeterGlow);
  for(let i=0;i<6;i++){
    const arc=mesh(new THREE.TorusGeometry(4.74,.012,4,24,.65),i%2?ice:red,0,.035,0);arc.rotation.set(-Math.PI/2,0,i*Math.PI/3);
    const haze=mesh(new THREE.TorusGeometry(4.74,.065,4,24,.65),perimeterGlow,0,.03,0);haze.rotation.copy(arc.rotation);
  }
  const auroraMat=new THREE.MeshBasicMaterial({color:'#854cba',map:glowTexture,transparent:true,opacity:.36,depthWrite:false,blending:THREE.AdditiveBlending});materials.add(auroraMat);
  mesh(new THREE.PlaneGeometry(7.5,5.5),auroraMat,0,3.5,-6.04);
  const player=createDojoFighter(scene),rival=createDojoFighter(scene,true);
  player.root.scale.setScalar(1.15);rival.root.scale.setScalar(1.15);
  for(const rig of [player,rival])rig.root.traverse(o=>{
    // Skip ink shells, fingers and tiny trims; major body volumes carry the shadow.
    if(o.isMesh&&(o.material.isMeshStandardMaterial||o.material.isMeshToonMaterial)&&o.geometry.attributes.position.count>80){o.castShadow=true;o.receiveShadow=true;}
  });
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;
  const shadowContext=shadowCanvas.getContext('2d'),gradient=shadowContext.createRadialGradient(32,32,2,32,32,32);gradient.addColorStop(0,'rgba(0,0,0,.55)');gradient.addColorStop(1,'rgba(0,0,0,0)');shadowContext.fillStyle=gradient;shadowContext.fillRect(0,0,64,64);
  const shadowTexture=new THREE.CanvasTexture(shadowCanvas);textures.add(shadowTexture);
  const shadowMat=new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false});materials.add(shadowMat);
  const shadows=[0,1].map(()=>{const o=mesh(new THREE.PlaneGeometry(1.35,1.35),shadowMat);o.rotation.x=-Math.PI/2;o.position.y=.018;return o;});
  const footShadows=rigRoot=>[-1,1].map(()=>{const material=shadowMat.clone();materials.add(material);const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1),material);o.name='boot contact shadow';o.rotation.order='YXZ';o.rotation.x=-Math.PI/2;rigRoot.add(o);return o;});
  const contactShadows=[footShadows(player.root),footShadows(rival.root)];
  const labels=[sign('BEN.MD',1.35,.28,0,.04,0,'#c7fff0'),sign('RIVAL',1.3,.32,0,.04,0,'#ffacbc')];labels.forEach(o=>o.rotation.x=-Math.PI/2);
  const dangerMat=new THREE.MeshBasicMaterial({color:'#ee5575',transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false});materials.add(dangerMat);
  const danger=mesh(new THREE.CircleGeometry(1,64),dangerMat);danger.rotation.x=-Math.PI/2;
  const outlineMat=new THREE.MeshBasicMaterial({color:'#ff8c9f',side:THREE.DoubleSide});materials.add(outlineMat);
  const outline=mesh(new THREE.RingGeometry(.985,1,64),outlineMat);outline.rotation.x=-Math.PI/2;
  const laneGeometry=new THREE.BufferGeometry();laneGeometry.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(12),3));laneGeometry.setIndex([0,1,2,0,2,3]);const lane=mesh(laneGeometry,dangerMat);
  const laneEdgeGeometry=new THREE.BufferGeometry();laneEdgeGeometry.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(12),3));geometries.add(laneEdgeGeometry);const laneEdgeMat=new THREE.LineBasicMaterial({color:'#ff9aab'});materials.add(laneEdgeMat);const laneEdge=new THREE.LineLoop(laneEdgeGeometry,laneEdgeMat);scene.add(laneEdge);
  const guardMat=ice.clone();materials.add(guardMat);
  const guard=ring(.70,guardMat),release=ring(1,ice),releaseInner=ring(.72,gold),impact=ring(.45,warm);guard.visible=release.visible=releaseInner.visible=impact.visible=false;
  const accentGeometry=new THREE.BufferGeometry();
  accentGeometry.setAttribute('position',new THREE.Float32BufferAttribute(ACCENT_TRIANGLES.flatMap(triangle=>triangle.flatMap(([x,y])=>[x,y,0])),3));
  geometries.add(accentGeometry);
  const contactMarks=Array.from({length:2},()=>{
    const material=new THREE.MeshBasicMaterial({color:'#ffffff',side:THREE.DoubleSide,transparent:true,depthWrite:false,opacity:0,toneMapped:false});
    materials.add(material);const mark=mesh(accentGeometry,material);mark.visible=false;return mark;
  });
  let lastTime=0,latest=null,quietMode=true,reducedMode=true,dead=false,lastW=0,lastH=0;
  let cameraLook=null,cameraRound=0;
  const frameHold=createDojoFrameHold(),readContact=createDojoContactReadout(),comboFlow=createComboFlow();
  const xy=(x,y)=>[(x-500)*.018,(y-435)*.022];
  function resize(){const w=Math.round(stage.clientWidth),portrait=matchMedia('(max-width: 600px), (max-width: 900px) and (min-height: 501px)').matches;const h=Math.round(w*(portrait?.95:.65));if(!w)return;const short=innerHeight<=500&&innerWidth>=600&&innerWidth<=900;const shortPortrait=innerWidth<=600&&innerHeight<=650;const height=short?Math.min(h,innerHeight-190):shortPortrait?Math.min(h,Math.max(200,innerHeight-355)):h;if(w===lastW&&height===lastH)return;lastW=w;lastH=height;renderer.setPixelRatio(Math.min(devicePixelRatio||1,2,Math.sqrt(2400000/(w*height))));renderer.setSize(w,height,false);camera.aspect=w/height;camera.updateProjectionMatrix();if(latest)draw(latest,quietMode,reducedMode);}
  function draw(s,quiet,reducedMotion=quiet){
    if(dead)return;latest=s;quietMode=quiet;reducedMode=reducedMotion;const dt=Math.max(0,Math.min(.1,s.time-lastTime));lastTime=s.time;
    const playerKata=comboFlow(s);
    const contacts=readContact(s);
    const bodies=[s.player,s.enemy],rigs=[player,rival],poses=bodies.map(t=>xy(t.x,t.y));
    for(let i=0;i<2;i++){
      const t=bodies[i],rig=rigs[i],pos=poses[i],other=poses[1-i];
      const speed=rig.previous&&dt?Math.min(8,Math.hypot(pos[0]-rig.previous[0],pos[1]-rig.previous[1])/dt):0;rig.previous=pos;
      rig.root.position.set(pos[0],0,pos[1]);
      const heading=i?Math.atan2(other[0]-pos[0],other[1]-pos[1]):Math.atan2(Math.cos(t.face)*.018,Math.sin(t.face)*.022);
      rig.root.rotation.y=reducedMotion||rig.headingTime===undefined||s.time<rig.headingTime?heading:turnToward(rig.root.rotation.y,heading,dt);rig.headingTime=s.time;
      if(i===1&&t.phase==='recover'&&rig.lastPhase==='windup')rig.recoverAt=s.time;rig.lastPhase=t.phase;
      const parried=i===1&&contacts.player?.perfect&&s.time-contacts.player.at<.42;
      const rivalContact=parried&&(!contacts.enemy||contacts.player.at>=contacts.enemy.at)?{at:contacts.player.at,strength:.75,kind:'hit'}:contacts.enemy;
      let kata=i===0?playerKata:null;
      if(i===1&&t.phase==='windup')kata={stage:s.round-1,elapsed:Math.max(0,((s.stepped?1.1:.9)-s.round*.08)-t.timer),windup:(s.stepped?1.1:.9)-s.round*.08,active:.18,recovery:.2};
      if(i===1&&t.phase==='recover'&&t.flash<=0&&!parried)kata={stage:s.round-1,elapsed:.12+Math.max(0,s.time-(rig.recoverAt??s.time)),windup:.12,active:.18,recovery:.2};
      rig.update({time:s.time,speed,reduced:reducedMotion,quiet,kata,contact:i===0?contacts.player:rivalContact,guard:i===0&&t.guard,hurt:(i===0?t.hurt:t.flash)>0||parried,laugh:i===0&&t.laughCooldown>5.2,counterReady:i===0&&t.token,release:i===0?t.release:0,dash:i===0&&t.dodge>0?{t:.24-t.dodge,x:t.dx*.018,z:t.dy*.022}:null});
      const soles=rig.root.children.filter(o=>o.name==='contact-sole');
      soles.forEach((sole,j)=>{
        const shadow=contactShadows[i][j],contact=bootContact(sole);
        shadow.position.set(contact.x,.022/rig.root.scale.x,contact.z);
        shadow.rotation.y=contact.yaw;shadow.scale.set(contact.width,contact.length,1);
        shadow.material.opacity=contact.opacity;shadow.visible=contact.opacity>.001;
      });
      rig.root.visible=i===0||t.phase!=='down';shadows[i].position.set(pos[0],.018,pos[1]);labels[i].position.set(pos[0],.03,pos[1]+.75);
    }
    const midpoint=new THREE.Vector3((poses[0][0]+poses[1][0])/2,1.02,(poses[0][1]+poses[1][1])/2);
    if(!cameraLook||reducedMotion||cameraRound!==s.round||cameraLook.distanceTo(midpoint)>2)cameraLook=midpoint.clone();
    else cameraLook.lerp(midpoint,1-Math.exp(-8*dt));
    const newRound=cameraRound!==s.round;cameraRound=s.round;
    const distance=dojoCameraDistance([...player.framingEnvelopes(),...rival.framingEnvelopes()],cameraLook,camera.aspect);
    // Keep a brief, stable frame through contact before easing into recovery.
    const cameraDistance=frameHold({time:s.time,required:distance,reduced:reducedMotion,reset:newRound});
    camera.position.copy(cameraLook).addScaledVector(DOJO_VIEW,cameraDistance);camera.lookAt(cameraLook);
    const accents=contactAccents(s,quiet);
    contactMarks.forEach((mark,i)=>{
      const accent=accents[i];mark.visible=!!accent;if(!accent)return;
      const [x,z]=xy(accent.x,accent.y);
      mark.position.set(x,1.12,z);mark.quaternion.copy(camera.quaternion);
      // Keep the rays just in front of the receiving silhouette, not over the telegraph.
      mark.position.addScaledVector(DOJO_VIEW,.40);mark.scale.setScalar(accent.scale*.82);
      mark.material.color.set(accent.color);mark.material.opacity=accent.opacity;
    });
    danger.visible=outline.visible=lane.visible=laneEdge.visible=false;
    if(s.phase==='playing'&&s.enemy.phase==='windup'){
      const z=attackZone(s.enemy),urgent=s.enemy.timer<=.23;dangerMat.color.set(urgent?'#fff2cd':'#ee5575');outlineMat.color.set(urgent?'#fff7dc':'#ff8c9f');laneEdgeMat.color.copy(outlineMat.color);
      if(z.kind==='circle'){const at=xy(z.x,z.y);for(const o of [danger,outline]){o.visible=true;o.position.set(at[0],.04,at[1]);o.scale.set(z.radius*.018,z.radius*.022,1);}}
      else {const pts=[[0,-z.width/2],[z.length,-z.width/2],[z.length,z.width/2],[0,z.width/2]].flatMap(([x,y])=>{const at=xy(z.x+x*Math.cos(z.angle)-y*Math.sin(z.angle),z.y+x*Math.sin(z.angle)+y*Math.cos(z.angle));return[at[0],.04,at[1]];});for(const g of [laneGeometry,laneEdgeGeometry]){g.attributes.position.array.set(pts);g.attributes.position.needsUpdate=true;g.computeBoundingSphere();}lane.visible=laneEdge.visible=true;}
    }
    const mood=dojoLightingMood(s,quiet);
    key.intensity=mood.key;rim.intensity=mood.rim;violetRim.intensity=mood.violetRim;scene.fog.density=mood.fog;
    guardMat.color.set(mood.counterGlow?'#ffe5a2':'#c7dce6');
    guard.visible=s.player.guard||mood.counterGlow;guard.position.set(poses[0][0],.045,poses[0][1]);
    const releaseScale=(quiet?180:35+(1-s.player.release/.5)*145)*.018;
    release.visible=releaseInner.visible=s.player.release>0;release.position.set(poses[0][0],.05,poses[0][1]);release.scale.setScalar(releaseScale);
    releaseInner.position.set(poses[0][0],.052,poses[0][1]);releaseInner.scale.setScalar(releaseScale*.72);
    impact.visible=s.enemy.flash>0;impact.position.set(poses[1][0],.055,poses[1][1]);
    const lampPulse=1+mood.lampGlow*.16;
    lamps.forEach((o,i)=>{o.visible=i<(s.phase==='won'?8:s.parries);o.scale.setScalar(o.visible?lampPulse:1);});
    motes.visible=!quiet;if(!quiet){motes.position.y=Math.sin(s.time*.17)*.10;motes.rotation.y=Math.sin(s.time*.11)*.018;}
    renderer.render(scene,camera);
  }
  function lost(event){event.preventDefault();if(!dead)onLost();}
  element.addEventListener('webglcontextlost',lost);stage.prepend(element);stage.dataset.renderer='3d';
  const observer=new ResizeObserver(resize);observer.observe(stage);resize();
  return {draw,destroy(){if(dead)return;dead=true;observer.disconnect();element.removeEventListener('webglcontextlost',lost);scene.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose();if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();key.shadow.map?.dispose();renderer.dispose();renderer.forceContextLoss();element.remove();delete stage.dataset.renderer;delete stage.dataset.skyline;}};
}
