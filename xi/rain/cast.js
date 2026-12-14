// Original sculpted animals and scene-specific performance for the existing hero rig.
import { createCelMaterial } from '../3d/look.js';
export function createRainCast({ THREE, scene, ink }) {
  const mat=color=>createCelMaterial(THREE,{color,gradientMap:ink.ramp});
  const fur=mat('#263044'),rust=mat('#ab754f'),nose=mat('#0c1320'),eye=mat('#22181e'),ivory=new THREE.MeshBasicMaterial({color:'#ffead2'}),tongue=mat('#b97485');
  const sphere=new THREE.SphereGeometry(1,24,16);
  function mesh(parent,g,m,p=[0,0,0],s=[1,1,1]){const o=new THREE.Mesh(g,m);o.position.set(...p);o.scale.set(...s);parent.add(o);return o;}
  const oval=(parent,m,p,s)=>mesh(parent,sphere,m,p,s);
  function finGeometry(points){const s=new THREE.Shape();s.moveTo(...points[0]);for(let i=1;i<points.length;i+=2){if(points[i+1])s.quadraticCurveTo(...points[i],...points[i+1]);else s.lineTo(...points[i]);}s.closePath();return new THREE.ExtrudeGeometry(s,{depth:.045,bevelEnabled:true,bevelSize:.035,bevelThickness:.025,bevelSegments:3,curveSegments:12});}
  const dog=new THREE.Group();dog.name='Stitch · original Rottweiler';scene.add(dog);dog.position.set(.4,0,4.2);dog.rotation.y=.28;
  const body=oval(dog,fur,[0,.75,-.06],[.34,.4,.64]);ink.outline(body,.012);
  oval(dog,fur,[0,.86,.37],[.33,.4,.32]);
  oval(dog,rust,[-.18,.7,.56],[.1,.21,.055]);oval(dog,rust,[.18,.7,.56],[.1,.21,.055]);
  const legs=[];
  for(const side of [-1,1])for(const front of [false,true]){
    const group=new THREE.Group();group.position.set(side*.235,.72,front?.4:-.45);dog.add(group);legs.push(group);
    mesh(group,new THREE.CylinderGeometry(.1,.08,.5,16),fur,[0,-.22,0]);
    mesh(group,new THREE.CylinderGeometry(.08,.09,.23,16),rust,[0,-.5,front?.025:-.03]);
    oval(group,rust,[0,-.64,.07],[.105,.09,.18]);
    for(const x of [-.035,.035])mesh(group,new THREE.BoxGeometry(.008,.012,.065),nose,[x,-.685,.18]);
  }
  const neck=new THREE.Group();neck.position.set(0,.91,.43);dog.add(neck);
  oval(neck,fur,[0,.17,.06],[.315,.29,.29]);
  // Broad muzzle, separate lower jaw and folded ears: no ring around the face.
  oval(neck,rust,[-.09,.035,.3],[.14,.11,.17]);oval(neck,rust,[.09,.035,.3],[.14,.11,.17]);
  oval(neck,nose,[0,.1,.435],[.12,.075,.065]);
  const jaw=new THREE.Group();jaw.position.set(0,-.01,.19);neck.add(jaw);
  oval(jaw,rust,[0,-.025,.12],[.19,.07,.17]);oval(jaw,nose,[0,.026,.14],[.14,.012,.12]);
  const pink=oval(jaw,tongue,[0,.037,.2],[.06,.012,.09]);pink.visible=false;
  for(const side of [-1,1]){
    oval(neck,rust,[side*.19,.3,.25],[.075,.045,.023]);
    oval(neck,nose,[side*.18,.21,.275],[.065,.04,.022]);
    oval(neck,eye,[side*.18,.21,.294],[.037,.028,.009]);
    oval(neck,ivory,[side*.17,.221,.304],[.011,.009,.004]);
    const ear=mesh(neck,finGeometry([[0,0],[.24,.04],[.28,-.16],[.2,-.34],[.1,-.29],[-.02,-.13],[0,0]]),fur,[side*.22,.32,-.08]);ear.scale.x=side;ear.rotation.y=side*.45;ink.outline(ear,.008);
  }
  const collar=mesh(neck,new THREE.TorusGeometry(.235,.022,6,32),mat('#bda477'),[0,-.05,.03]);collar.rotation.x=Math.PI/2;collar.scale.y=.85;
  const tag=mesh(neck,new THREE.CircleGeometry(.042,12),mat('#f0ca91'),[0,-.12,.24]);
  const tail=new THREE.Group();tail.position.set(0,.86,-.58);dog.add(tail);
  const tailCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(.08,.15,-.3),new THREE.Vector3(.13,.37,-.44)]);
  mesh(tail,new THREE.TubeGeometry(tailCurve,16,.055,8,false),fur);

  // Smooth longitudinal body with a painted, fitted black/white pattern.
  const orca=new THREE.Group();orca.name='Lagoon orca · original sculpture';scene.add(orca);
  const rings=[[-2.45,.04],[-2.1,.16],[-1.6,.32],[-1,.52],[-.3,.69],[.4,.76],[.95,.66],[1.4,.46],[1.7,.22],[1.78,.025]];
  const curve=new THREE.CatmullRomCurve3(rings.map(([z,r])=>new THREE.Vector3(r,0,z))), pos=[],uv=[],indices=[],radial=48,long=64;
  for(let i=0;i<=long;i++){const p=curve.getPoint(i/long);for(let j=0;j<=radial;j++){const a=j/radial*Math.PI*2;pos.push(Math.cos(a)*p.x,Math.sin(a)*p.x*.93,p.z);uv.push(j/radial,(p.z+2.45)/4.23);}}
  for(let i=0;i<long;i++)for(let j=0;j<radial;j++){const a=i*(radial+1)+j,b=a+radial+1;indices.push(a,a+1,b,b,a+1,b+1);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
  const paint=document.createElement('canvas');paint.width=1024;paint.height=512;const c=paint.getContext('2d');c.fillStyle='#192334';c.fillRect(0,0,1024,512);c.fillStyle='#e9efeb';
  c.beginPath();c.moveTo(620,95);c.bezierCurveTo(570,170,610,350,750,452);c.bezierCurveTo(900,355,965,190,895,95);c.quadraticCurveTo(755,30,620,95);c.fill();
  for(const x of [0,512,1024]){c.save();c.translate(x,91);c.rotate(x===512?-.18:.18);c.beginPath();c.ellipse(0,0,55,20,0,0,Math.PI*2);c.fill();c.restore();}
  // A small grey saddle behind the dorsal fin.
  c.fillStyle='#7a8394';c.beginPath();c.ellipse(256,315,40,32,0,0,Math.PI*2);c.fill();
  const texture=new THREE.CanvasTexture(paint);texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=THREE.RepeatWrapping;
  const coat=createCelMaterial(THREE,{color:'#ffffff',map:texture,gradientMap:ink.ramp});
  const whale=mesh(orca,geo,coat);ink.outline(whale,.018);
  for(const side of [-1,1]){
    const flipper=mesh(orca,finGeometry([[0,0],[.6,.1],[1.1,-.25],[1.23,-.62],[.75,-.68],[.15,-.5],[0,0]]),fur,[side*.52,-.32,.25]);flipper.rotation.x=Math.PI/2;flipper.scale.x=side;
    oval(orca,nose,[side*.38,.06,1.48],[.027,.026,.032]);
  }
  const dorsal=mesh(orca,finGeometry([[0,0],[.3,.8],[.16,1.6],[-.32,1.18],[-.58,.18],[-.35,-.1],[0,0]]),fur,[0,.66,-.25]);dorsal.rotation.y=Math.PI/2;
  const flukes=new THREE.Group();flukes.position.set(0,0,-2.32);orca.add(flukes);
  const tailFin=mesh(flukes,finGeometry([[0,.1],[.65,.3],[1.25,.02],[1.1,-.4],[.38,-.36],[.12,-.13],[0,-.2],[-.12,-.13],[-.38,-.36],[-1.1,-.4],[-1.25,.02],[-.65,.3],[0,.1]]),fur);tailFin.rotation.x=Math.PI/2;
  return {dog,orca,texture,update({beat,time,quiet,hello={amount:0,wag:0}}){
    neck.rotation.x=beat===3?-.65:beat>=4?-.22:-.06;neck.rotation.y=(beat===2?-.28:.07)-hello.amount*.22;neck.rotation.z=hello.amount*.13;
    jaw.rotation.x=beat===3?.25:beat===2?.16:.025;pink.visible=beat===2||beat===3;
    tail.rotation.z=(quiet?-.16:Math.sin(time*4.5)*.2)+hello.wag;dog.rotation.y=beat>=4?-.12:.28;
    legs.forEach((l,i)=>l.rotation.x=quiet?0:Math.sin(time*1.6+i)*.012);flukes.rotation.x=quiet?.08:Math.sin(time*2)*.14;
  }};
}

export function createRainPerformance(hero) {
  const root=hero.root, torso=root.getObjectByName('chest'),head=root.getObjectByName('head');
  const left=root.getObjectByName('left shoulder'),right=root.getObjectByName('right shoulder');
  const leftElbow=left.getObjectByName('elbow'),rightElbow=right.getObjectByName('elbow');
  const hip=root.getObjectByName('right hip'),knee=hip.getObjectByName('knee');
  return ({beat,time,quiet,stepping})=>{
    const breath=quiet?0:Math.sin(time*1.5)*.012;
    torso.rotation.z=-.065+breath;torso.rotation.y=-.12;head.rotation.x=0;head.rotation.y=beat>=3?-.24:.15;head.rotation.z=beat===2?-.15:.06;
    if(!stepping){hip.rotation.set(-.16,-.12,-.075);knee.rotation.x=.24;}
    left.rotation.z=.18;left.rotation.x=-.15;leftElbow.rotation.x=-.26;
    right.rotation.z=.42;right.rotation.x=.12;rightElbow.rotation.set(-.6,0,-.9);
    if(beat===2){right.rotation.x=-1.1;right.rotation.z=-.18;rightElbow.rotation.set(-1.75,0,0);head.rotation.x=.12;}
    if(beat===3||beat===6){left.rotation.x=-.5;leftElbow.rotation.x=-.65;head.rotation.x=.17;}
  };
}
