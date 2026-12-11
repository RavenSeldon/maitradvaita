// Original lagoon architecture and painted light; no external models or textures.
import { LOOK, createCelMaterial } from '../3d/look.js';
export function createLagoon({ THREE, scene, ramp }) {
  const root = new THREE.Group(); scene.add(root);
  const material = color => createCelMaterial(THREE, { color, gradientMap: ramp });
  const dark = material('#171823'), stone = material('#30303d');
  const glow = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  const shape = new THREE.Shape(); shape.moveTo(-.42,-.5); shape.lineTo(.42,-.5); shape.quadraticCurveTo(.5,-.5,.5,-.42); shape.lineTo(.5,.42); shape.quadraticCurveTo(.5,.5,.42,.5); shape.lineTo(-.42,.5); shape.quadraticCurveTo(-.5,.5,-.5,.42); shape.lineTo(-.5,-.42); shape.quadraticCurveTo(-.5,-.5,-.42,-.5);
  const towerGeometry = new THREE.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,curveSegments:4}); towerGeometry.translate(0,0,-.5);
  const cube = new THREE.BoxGeometry(1,1,1), rows=[], ledges=[], lights=[], crowns=[];
  const colours = ['#8c9bab','#bd6b72','#84a6ac','#d5aa70'];
  for(let i=0;i<27;i++) {
    const x=(i-13)*3.2, z=-25-(i%4)*3.7, h=3.5+(i*13%17), w=1.8+(i%3)*.45, d=2.2;
    if(i===11||i===16) continue; // Leave breathing room around the two sculpted landmarks.
    rows.push([x,h/2,z,w,h,d]);
    if(i%3===0) rows.push([x+.2,h+1.1,z,w*.67,2.2,d*.7]);
    for(let y=.8;y<h-.2;y+=1.1) {
      ledges.push([x,y,z,w+.1,.055,d+.08]);
      for(let side=0;side<2;side++)for(let col=0;col<4;col++) {
        if((i*11+Math.floor(y)*7+col*3+side)%6===0)continue;
        lights.push({v:[x-w*.35+col*w*.23,y+.3,z+(side?-.5:.5)*(d+.025),.18+(col%2)*.08,.48,.035],color:col===0&&i%4===0?LOOK.rose:colours[(i+col)%4]});
      }
    }
    if(i%4===0) {crowns.push([x,h+.7,z,.045,1.4,.045]);lights.push({v:[x,h+1.4,z,.09,.09,.09],color:LOOK.rose});}
    // Off-centre luminous seams and stepped crowns break the repeated cube silhouette.
    if(i%3===1)lights.push({v:[x-w*.47,h*.5,z+d*.51,.035,h*.84,.035],color:LOOK.cyan});
  }
  const dummy=new THREE.Object3D();
  function batch(geometry,mat,items){const m=new THREE.InstancedMesh(geometry,mat,items.length);items.forEach((item,i)=>{const v=item.v||item;dummy.position.set(...v.slice(0,3));dummy.scale.set(...v.slice(3));dummy.rotation.set(0,0,0);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);if(item.color)m.setColorAt(i,new THREE.Color(item.color).multiplyScalar(1.4));});root.add(m);return m;}
  batch(towerGeometry,dark,rows);batch(cube,stone,ledges);batch(cube,dark,crowns);const windows=batch(cube,glow,lights);
  // Original swept spires: a curved crown, not a stack of rectangular floors.
  for(const [x,z,h,tint] of [[-6.4,-28,18,'#e2b77c'],[9.6,-29,23,'#dc5b6b']]) {
    const profile=[[0,1.3],[.08,1.8],[.35,1.6],[.68,.95],[.86,.5],[1,.04]];
    const points=profile.map(([y,r])=>new THREE.Vector2(r,y*h));
    const spire=new THREE.Mesh(new THREE.LatheGeometry(points,32),dark);spire.position.set(x,0,z);root.add(spire);
    for(const angle of [-.9,0,.9,Math.PI]) {
      const path=new THREE.CatmullRomCurve3(profile.map(([y,r])=>new THREE.Vector3(x+Math.sin(angle)*(r+.035),y*h,z+Math.cos(angle)*(r+.035))));
      root.add(new THREE.Mesh(new THREE.TubeGeometry(path,32,.027,4,false),new THREE.MeshBasicMaterial({color:tint})));
    }
    // Broken gold collar gives each tower an identifiable silhouette.
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.8,.06,6,48,Math.PI*1.6),stone);ring.rotation.x=Math.PI/2;ring.rotation.y=.15;ring.position.set(x,h*.35,z);root.add(ring);
    lights.push({v:[x,h*.72,z, .14,h*.38,.03],color:tint});
  }
  // A thin red crescent at the horizon, with empty black space and stars around it.
  const ember=new THREE.Mesh(new THREE.RingGeometry(7.85,8,96,1,.18,Math.PI*1.75),new THREE.MeshBasicMaterial({color:'#9e3548',side:THREE.DoubleSide,fog:false}));
  ember.position.set(1,13,-58);ember.rotation.z=-.6;root.add(ember);
  // Long, curved skybridges belong to this skyline; they are not collision geometry.
  const bridgeMat=material('#263345');
  for(const x of [-14,5,18]) {
    const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(x-4,7,-29),new THREE.Vector3(x,6.4,-28),new THREE.Vector3(x+5,8,-28)]);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(curve,24,.14,6,false),bridgeMat));
    const rail=new THREE.Mesh(new THREE.TubeGeometry(curve,24,.022,4,false),new THREE.MeshBasicMaterial({color:LOOK.cyan}));rail.position.y=.18;root.add(rail);
  }
  // A quiet waterfront arcade: repeated arches, deep doorways, and a few warm rooms.
  const arcade=[];
  for(let i=0;i<18;i++){const x=(i-8.5)*3.6;arcade.push([x,1,-21, .18,2,.3],[x+2.6,1,-21,.18,2,.3]);
    const arch=new THREE.Mesh(new THREE.TorusGeometry(1.3,.08,5,20,Math.PI),stone);arch.position.set(x+1.3,2,-21);root.add(arch);
  }
  batch(cube,stone,arcade);
  // One painted reflection atlas, distorted by the water shader instead of a second scene render.
  const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=256;const c=atlas.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,1024,256);
  for(const p of lights){const [x,y,,w,h]=p.v;c.fillStyle=p.color;c.globalAlpha=.4+(Math.sin(x*19+y*3)+1)*.2;c.fillRect((x/100+.5)*1024,256-y/24*256,Math.max(1,w*11),h*10);}
  const reflection=new THREE.CanvasTexture(atlas);reflection.colorSpace=THREE.SRGBColorSpace;reflection.wrapS=THREE.RepeatWrapping;
  const water=new THREE.ShaderMaterial({uniforms:{time:{value:0},level:{value:1},linearOut:{value:0},reflection:{value:reflection},ripple:{value:0}},side:THREE.DoubleSide,
    vertexShader:'varying vec3 world; void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}',
    fragmentShader:`uniform float time,level,linearOut,ripple;uniform sampler2D reflection;varying vec3 world;
      void main(){vec2 p=world.xz;float d=length(p-vec2(2.,-6.));float wave=sin(d*5.-time*3.)*exp(-d*.23)*ripple;
      float drift=sin(p.y*4.3+time*.4)*.002+sin(p.y*11.-time*.3)*.001+wave*.002;
      vec2 uv=vec2(p.x/100.+.5+drift,clamp(1.+p.y/35.,0.,1.));vec3 r=texture2D(reflection,uv).rgb;
      float streak=.4+.6*pow(abs(sin(p.y*19.+sin(p.x*4.)+time*.3)),7.);
      vec3 col=vec3(.002,.009,.015)+r*streak*.32*level;col+=vec3(.01,.036,.04)*max(0.,wave)*.3;
      gl_FragColor=vec4(linearOut>.5?col:pow(col,vec3(1./2.2)),1.);}`});
  const waterPlane=new THREE.Mesh(new THREE.PlaneGeometry(100,36),water);waterPlane.rotation.x=-Math.PI/2;waterPlane.position.set(0,-.03,-17.5);root.add(waterPlane);
  const paving=document.createElement('canvas');paving.width=paving.height=512;const g=paving.getContext('2d');g.fillStyle='#17202a';g.fillRect(0,0,512,512);
  for(let y=0;y<512;y+=64)for(let x=0;x<512;x+=128){const dx=(y/64%2)*64;g.strokeStyle='#33414d';g.lineWidth=1;g.strokeRect(x-dx,y,128,64);g.strokeStyle='#0b111c';g.strokeRect(x-dx+2,y+2,124,60);}
  let seed=73;for(let i=0;i<9000;i++){seed=(seed*1664525+1013904223)>>>0;const x=seed%512;seed=(seed*1664525+1013904223)>>>0;g.fillStyle=i%2?'#8b9bad0d':'#00000018';g.fillRect(x,seed%512,1,1);}
  const pavement=new THREE.CanvasTexture(paving);pavement.colorSpace=THREE.SRGBColorSpace;pavement.wrapS=pavement.wrapT=THREE.RepeatWrapping;pavement.repeat.set(8,2);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(60,15),createCelMaterial(THREE,{color:'#62758a',map:pavement,gradientMap:ramp}));ground.rotation.x=-Math.PI/2;ground.position.set(0,-.01,7.8);root.add(ground);
  batch(cube,stone,[[-15,.04,.5,30,.08,.24],[15,.04,.5,30,.08,.24]]);
  const trim=new THREE.MeshBasicMaterial({color:'#75c8d0',toneMapped:false});batch(cube,trim,[[0,.09,.39,60,.018,.018]]);
  // Paint-like reflected pools, with soft contact shadows under the cast.
  const blot=document.createElement('canvas');blot.width=blot.height=128;const b=blot.getContext('2d'),fade=b.createRadialGradient(64,64,2,64,64,64);fade.addColorStop(0,'#ffffffaa');fade.addColorStop(.4,'#ffffff55');fade.addColorStop(1,'#ffffff00');b.fillStyle=fade;b.fillRect(0,0,128,128);const soft=new THREE.CanvasTexture(blot);
  const pools=[];
  function pool(x,z,sx,sz,color,opacity){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:soft,color,transparent:true,opacity,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.02,z);m.scale.set(sx,sz,1);root.add(m);return m;}
  for(const x of [-4,4]){pool(x,4.5,2.8,10,x<0?LOOK.rose:LOOK.cyan,.23);pools.push(pool(x,4.3,.5,9,x<0?LOOK.rose:LOOK.cyan,.3));}
  const heroShadow=pool(-1.4,4.4,1.3,.9,'#000000',.8),dogShadow=pool(.4,4.2,1.5,2,'#000000',.75);
  // Slim, swept lanterns and a low curved guardrail frame the actors.
  for(const x of [-4.6,4.6]) {
    const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(x,0,.9),new THREE.Vector3(x,3.6,.9),new THREE.Vector3(x+(x<0?.65:-.65),4,.9)]);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(curve,18,.035,6,false),stone));
    const lamp=new THREE.Mesh(new THREE.CapsuleGeometry(.06,.65,3,8),trim);lamp.position.set(x+(x<0?.65:-.65),3.86,.9);lamp.rotation.z=x<0?-.35:.35;root.add(lamp);
  }
  return { update(time,level,ripple,dogX){water.uniforms.time.value=time;water.uniforms.level.value=level;water.uniforms.ripple.value=ripple;glow.color.setScalar(level);pools.forEach(p=>p.material.opacity=.3*level);dogShadow.position.x=dogX;},setLinear(on){water.uniforms.linearOut.value=on?1:0;},textures:[reflection,pavement,soft] };
}
