import * as THREE from '../../xi/vendor/three.min.js';
import { createHero } from '../../xi/3d/hero.js';
import { attackZone } from '../core/dojo.js';

// A presentation of the existing bout, never a second simulation or animation loop.
export function createDojoThree(stage, onLost) {
  const scene=new THREE.Scene();scene.background=new THREE.Color('#040810');scene.fog=new THREE.FogExp2('#040810',.025);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1:1.5));
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
  const element=renderer.domElement;element.className='dojo-webgl';element.setAttribute('role','img');
  element.setAttribute('aria-label','Two articulated sparring partners in a midnight Cyberwakanda training hall overlooking the neon city.');
  const camera=new THREE.PerspectiveCamera(42,1,.1,140);
  const materials=new Set(),geometries=new Set(),textures=new Set();
  const standard=(color,roughness=.55,metalness=.35)=>{const m=new THREE.MeshStandardMaterial({color,roughness,metalness});materials.add(m);return m;};
  const light=color=>{const m=new THREE.MeshBasicMaterial({color});materials.add(m);return m;};
  const steel=standard('#293847',.4,.45),floorMat=standard('#293c45',.42,.25),gold=standard('#b59a68',.4,.45),wall=standard('#1c2b3d',.65,.2);
  const ice=light('#b8ece1'),violet=light('#8f72be'),warm=light('#d3b579'),red=light('#db6a83');
  function mesh(g,m,x=0,y=0,z=0){geometries.add(g);const o=new THREE.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o;}
  const box=(w,h,d,m,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
  function rod(a,b,r,m){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),v=end.clone().sub(start);const o=mesh(new THREE.CylinderGeometry(r,r,v.length(),6),m);o.position.copy(start.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;}
  function ring(r,color,x=0,z=0,width=.022){const o=mesh(new THREE.RingGeometry(r-width,r,80),color,x,.025,z);o.rotation.x=-Math.PI/2;return o;}
  scene.add(new THREE.HemisphereLight('#b8cce6','#3f4552',1.8));
  const key=new THREE.DirectionalLight('#fff2d9',2.5);key.position.set(-4,8,6);scene.add(key);
  const rim=new THREE.DirectionalLight('#8de9ed',1.8);rim.position.set(5,5,-6);scene.add(rim);
  box(21,.35,17,steel,0,-.25,0);box(16,.06,10,floorMat,0,-.025,0);
  // Fine floor joints and geometric inlay, all static geometry.
  for(let x=-8;x<=8;x+=1)box(.012,.006,10,steel,x,.013,0);
  for(let z=-5;z<=5;z+=1)box(16,.006,.012,steel,0,.014,z);
  ring(4.65,gold);ring(4.53,steel);ring(4.42,ice,0,0,.009);ring(1.15,gold);ring(.25,gold);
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
  box(5.6,6.5,.28,wall,0,3.1,-6.5);
  // Original angular panther-like crest: no external logo or character asset.
  const shape=new THREE.Shape();const points=[[-1.35,1.4],[-.5,.9],[0,1.1],[.5,.9],[1.35,1.4],[1.05,-.2],[.42,-.95],[0,-1.2],[-.42,-.95],[-1.05,-.2]];
  shape.moveTo(...points[0]);points.slice(1).forEach(p=>shape.lineTo(...p));shape.closePath();
  mesh(new THREE.ExtrudeGeometry(shape,{depth:.14,bevelEnabled:true,bevelSize:.06,bevelThickness:.04,bevelSegments:1,steps:1}),steel,0,4.25,-6.2);
  rod([-.78,4.45,-5.98],[-.26,4.3,-5.98],.022,ice);rod([.26,4.3,-5.98],[.78,4.45,-5.98],.022,ice);
  rod([-.52,3.7,-5.98],[0,3.35,-5.98],.014,gold);rod([0,3.35,-5.98],[.52,3.7,-5.98],.014,gold);
  function sign(text,w,h,x,y,z,color='#d4e3d9'){
    const c=document.createElement('canvas');c.width=1024;c.height=256;const ctx=c.getContext('2d');ctx.clearRect(0,0,1024,256);ctx.fillStyle=color;ctx.textAlign='center';ctx.font='500 62px "Space Mono", monospace';ctx.fillText(text,512,144);
    const texture=new THREE.CanvasTexture(c);textures.add(texture);const mat=new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});materials.add(mat);return mesh(new THREE.PlaneGeometry(w,h),mat,x,y,z);
  }
  sign('CYBERWAKANDA',5.1,1.27,0,2.5,-6.25);sign('STILLPOINT / NIGHT SHIFT',4.8,1.2,0,1.7,-6.24,'#b2c6cc');
  for(const x of [-7.1,7.1]){
    box(.5,2.8,.4,steel,x,1.4,-5.6);box(.025,2.4,.012,x<0?ice:red,x,1.4,-5.38);
    sign(x<0?'EUREKA / SDZ!':'READ · COMMIT · RECOVER',4.4,1.1,x,5.3,-6.3,x<0?'#ff8d9d':'#b8d6d3');
    if(x<0)sign('AKUMA LIGHT DISTRICT',4.4,1.1,x,4.65,-6.3,'#d89cae');
  }
  // Distant tapered skyline, with narrow window strips rather than toy blocks.
  const city=standard('#0d1323',.8,.1);
  for(let i=0;i<26;i++){
    const x=-25+i*2.05,z=-13-(i%3)*2,h=2+(i*7%13)*.6;
    mesh(new THREE.CylinderGeometry(.45,.8,h,5),city,x,h/2-1,z);
    for(let k=0;k<4;k++)box(.025,h*.65,.02,i%3?violet:ice,x-.28+k*.19,h*.4,z+.6);
    if(i%4===0){rod([x,h-1,z],[x,h+.7,z],.015,warm);}
  }
  // Floor reflections are restrained light slivers, not another render pass.
  const reflected=new THREE.MeshBasicMaterial({color:'#609d9b',transparent:true,opacity:.07,depthWrite:false});materials.add(reflected);
  for(const x of [-7.2,-5.4,5.4,7.2]){const o=mesh(new THREE.PlaneGeometry(.15,6),reflected,x,.019,0);o.rotation.x=-Math.PI/2;}
  const player=createHero({THREE,scene}),rival=createHero({THREE,scene});
  player.root.scale.setScalar(1.12);rival.root.scale.setScalar(1.12);
  const changed=new Set();rival.root.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(changed.has(m)||!m.color)return;changed.add(m);const hex=m.color.getHexString();if(hex==='d2c8b8')m.color.set('#3c2c3d');if(hex==='a3263c')m.color.set('#a27a48');if(hex==='c8c1c9')m.color.set('#242032');});
  const shadowMat=new THREE.MeshBasicMaterial({color:'#000000',transparent:true,opacity:.5,depthWrite:false});materials.add(shadowMat);
  const shadows=[0,1].map(()=>{const o=mesh(new THREE.CircleGeometry(.55,24),shadowMat);o.rotation.x=-Math.PI/2;o.position.y=.018;return o;});
  const labels=[sign('YOU',1.1,.28,0,.04,0,'#c7fff0'),sign('RIVAL',1.3,.32,0,.04,0,'#ffacbc')];labels.forEach(o=>o.rotation.x=-Math.PI/2);
  const dangerMat=new THREE.MeshBasicMaterial({color:'#ee5575',transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false});materials.add(dangerMat);
  const danger=mesh(new THREE.CircleGeometry(1,64),dangerMat);danger.rotation.x=-Math.PI/2;
  const outlineMat=new THREE.MeshBasicMaterial({color:'#ff8c9f',side:THREE.DoubleSide});materials.add(outlineMat);
  const outline=mesh(new THREE.RingGeometry(.985,1,64),outlineMat);outline.rotation.x=-Math.PI/2;
  const laneGeometry=new THREE.BufferGeometry();laneGeometry.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(12),3));laneGeometry.setIndex([0,1,2,0,2,3]);const lane=mesh(laneGeometry,dangerMat);
  const laneEdgeGeometry=new THREE.BufferGeometry();laneEdgeGeometry.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(12),3));geometries.add(laneEdgeGeometry);const laneEdgeMat=new THREE.LineBasicMaterial({color:'#ff9aab'});materials.add(laneEdgeMat);const laneEdge=new THREE.LineLoop(laneEdgeGeometry,laneEdgeMat);scene.add(laneEdge);
  const guard=ring(.70,ice),release=ring(1,ice),impact=ring(.45,warm);guard.visible=release.visible=impact.visible=false;
  let lastTime=0,lastSlash=0,attackAt=-99,latest=null,quietMode=true,dead=false,lastW=0,lastH=0;
  const xy=(x,y)=>[(x-500)*.018,(y-435)*.022];
  function resize(){const w=Math.round(stage.clientWidth),portrait=matchMedia('(max-width: 600px), (max-width: 900px) and (min-height: 501px)').matches;const h=Math.round(w*(portrait?.8:.65));if(!w)return;const short=innerHeight<=500&&innerWidth>=600&&innerWidth<=900;const height=short?Math.min(h,innerHeight-150):h;if(w===lastW&&height===lastH)return;lastW=w;lastH=height;renderer.setSize(w,height,false);camera.aspect=w/height;camera.updateProjectionMatrix();if(latest)draw(latest,quietMode);}
  function draw(s,quiet){
    if(dead)return;latest=s;quietMode=quiet;const dt=Math.max(0,Math.min(.1,s.time-lastTime));if(s.time<lastTime){attackAt=-99;lastSlash=0;}lastTime=s.time;
    if(s.player.slash>lastSlash)attackAt=s.time-.12;lastSlash=s.player.slash;
    const bodies=[s.player,s.enemy],rigs=[player,rival],poses=bodies.map(t=>xy(t.x,t.y));
    for(let i=0;i<2;i++){
      const t=bodies[i],rig=rigs[i],pos=poses[i],other=poses[1-i];
      const speed=rig.previous&&dt?Math.min(8,Math.hypot(pos[0]-rig.previous[0],pos[1]-rig.previous[1])/dt):0;rig.previous=pos;
      rig.root.position.set(pos[0],0,pos[1]);rig.root.rotation.y=i?Math.atan2(other[0]-pos[0],other[1]-pos[1]):Math.atan2(Math.cos(t.face)*.018,Math.sin(t.face)*.022);
      let kata=null;if(i===0&&s.time-attackAt<.5)kata={stage:0,elapsed:s.time-attackAt,windup:.12,active:.18,recovery:.2};
      if(i===1&&t.phase==='windup')kata={stage:s.round===3?2:0,elapsed:.05,windup:.12,active:.18,recovery:.2};
      if(i===1&&t.phase==='recover'&&t.flash<=0)kata={stage:s.round===3?2:0,elapsed:.12+Math.max(0,.85-s.round*.07-t.timer),windup:.12,active:.18,recovery:.2};
      rig.update({time:s.time,dt,speed,step:s.time*8,onGround:true,reduced:quiet,kata,dash:i===0&&t.dodge>0?{chain:1,t:.24-t.dodge,dur:.24}:null});
      if(!kata&&!(i===0&&t.dodge>0)){
        const chest=rig.root.getObjectByName('chest');chest.rotation.x=.08;
        for(const side of ['left','right']){const arm=rig.root.getObjectByName(side+' shoulder');arm.rotation.x=i===0&&t.guard?-.95:-.55;arm.getObjectByName('elbow').rotation.x=-1.35;}
      }
      if((i===0?t.hurt:t.flash)>0)rig.root.getObjectByName('chest').rotation.x=-.24;
      rig.root.visible=i===0||t.phase!=='down';shadows[i].position.set(pos[0],.018,pos[1]);labels[i].position.set(pos[0],.03,pos[1]+.75);
    }
    const midpoint=new THREE.Vector3((poses[0][0]+poses[1][0])/2,.95,(poses[0][1]+poses[1][1])/2);
    const spread=Math.abs(poses[0][0]-poses[1][0])+4.2;const distance=Math.max(7.7,spread/(2*Math.tan(THREE.MathUtils.degToRad(21))*camera.aspect)*1.1);
    camera.position.set(midpoint.x+1.3,4.5,midpoint.z+distance);camera.lookAt(midpoint);
    danger.visible=outline.visible=lane.visible=laneEdge.visible=false;
    if(s.phase==='playing'&&s.enemy.phase==='windup'){
      const z=attackZone(s.enemy),urgent=s.enemy.timer<=.23;dangerMat.color.set(urgent?'#fff2cd':'#ee5575');outlineMat.color.set(urgent?'#fff7dc':'#ff8c9f');laneEdgeMat.color.copy(outlineMat.color);
      if(z.kind==='circle'){const at=xy(z.x,z.y);for(const o of [danger,outline]){o.visible=true;o.position.set(at[0],.04,at[1]);o.scale.set(z.radius*.018,z.radius*.022,1);}}
      else {const pts=[[0,-z.width/2],[z.length,-z.width/2],[z.length,z.width/2],[0,z.width/2]].flatMap(([x,y])=>{const at=xy(z.x+x*Math.cos(z.angle)-y*Math.sin(z.angle),z.y+x*Math.sin(z.angle)+y*Math.cos(z.angle));return[at[0],.04,at[1]];});for(const g of [laneGeometry,laneEdgeGeometry]){g.attributes.position.array.set(pts);g.attributes.position.needsUpdate=true;g.computeBoundingSphere();}lane.visible=laneEdge.visible=true;}
    }
    guard.visible=s.player.guard;guard.position.set(...[poses[0][0],.045,poses[0][1]]);
    release.visible=s.player.release>0;release.position.set(poses[0][0],.05,poses[0][1]);release.scale.setScalar((quiet?180:35+(1-s.player.release/.5)*145)*.018);
    impact.visible=s.enemy.flash>0;impact.position.set(poses[1][0],.055,poses[1][1]);
    lamps.forEach((o,i)=>{o.visible=i<(s.phase==='won'?8:s.parries);});
    renderer.render(scene,camera);
  }
  function lost(event){event.preventDefault();if(!dead)onLost();}
  element.addEventListener('webglcontextlost',lost);stage.prepend(element);stage.dataset.renderer='3d';
  const observer=new ResizeObserver(resize);observer.observe(stage);resize();
  return {draw,destroy(){if(dead)return;dead=true;observer.disconnect();element.removeEventListener('webglcontextlost',lost);scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();renderer.dispose();renderer.forceContextLoss();element.remove();delete stage.dataset.renderer;}};
}
