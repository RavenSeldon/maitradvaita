import {createLimbSurface,fitInlays} from './raven-limbs.js';
import { portraitLight } from './portrait-light.js';
import { handSurface, poseHand } from './hand-surface.js';
import { sculptedPalm, drapedCloth } from './raven-geometry.js';
import { embroidered, coiledCrop, facing, runningBoot } from './raven-tailoring.js';
import { buildPortrait } from './raven-portrait.js';
import { createAirFlow, createGroundFlow } from './travel-motion.js';
import { createTurnFlow } from './motion-flow.js';
import { createCelRamp, createCelMaterial } from './look.js';
// Raven Seldon · avatar study from Ben’s Vision Kid reference.
// Creative source: Ben + Z3THN, as directly clarified by Ben.
// Shared Persephone movement rig, Codex, December 2026.
// Original code geometry; no downloaded model, sprite, recording or photographic likeness.
// createHero({THREE,scene}) -> {root,update(state),silhouette(material),inspect()}
// Position/rotate `root` in the caller. All animation is driven by that caller's frame.
// flowingTravel opts the rooftop city into velocity-driven air poses and landing recovery.
// Optional kata: {stage:0|1|2,elapsed,windup,active,recovery,landed}; durations are seconds.
// kataWindow is the controller-owned follow-up grace period; presentation never extends it.
export function createHero({ THREE, scene, flowingTravel = false, atelier = null }) {
  const TAU = Math.PI * 2, clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const ramp = createCelRamp(THREE);
  const toon = (color, emissive = '#000000') => createCelMaterial(THREE, { color, gradientMap: ramp, emissive, emissiveIntensity: .12, rim: true, softBands: true });
  const mats = {
    skin: atelier ? new THREE.MeshStandardMaterial({color:'#633c32',roughness:.57}) : toon('#75432e', '#1b0904'), face: portraitLight(toon('#75432e', '#1b0904')), ink: new THREE.MeshBasicMaterial({ color: '#070811', side: THREE.BackSide }),
    suit: toon('#131726'), coat: toon('#283044'), tails: embroidered(toon('#273249')), silk: embroidered(toon('#cb183e'),true), lining: toon('#731f30'), hair: coiledCrop(toon('#be2944')), glove: toon('#24232c'), sole: toon('#57535c'), ivory: toon('#bcb09c'), scarf: toon('#a3263c'),
    silver: toon('#b9c5d2'), gold: toon('#d4a158'), rose: toon('#9b7c53'), eye: new THREE.MeshBasicMaterial({ color: '#ead6b4' }),
    black: new THREE.MeshBasicMaterial({ color: '#100e19' }), red: new THREE.MeshBasicMaterial({ color: '#ed4a61' }), cyan: new THREE.MeshBasicMaterial({ color: '#8ee9ed' }),
  };
  const root = new THREE.Group(); root.name = 'Raven Seldon · Vision Kid study'; scene?.add(root);
  const rig = new THREE.Group(); rig.name = 'articulated silhouette'; root.add(rig);
  const mainMeshes = [], inkMeshes = [];
  function mesh(parent, geometry, material, at = [0, 0, 0], scale = [1, 1, 1], outline = false, ghost = outline) {
    const m = new THREE.Mesh(geometry, material); m.position.set(...at); m.scale.set(...scale); parent.add(m);
    if (ghost) mainMeshes.push(m);
    if (outline && !atelier) {
      const ink = new THREE.Mesh(geometry, mats.ink); ink.scale.setScalar(1.035); ink.userData.ink = true; m.add(ink); inkMeshes.push(ink);
    }
    return m;
  }
  const tube = (points, radius, radial = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 12, radius, radial, false);
  // Ring profiles describe the garment's silhouette, rather than stacked boxes.
  function profile(rings, sides = 16) {
    const points = rings.map(([y, r]) => new THREE.Vector2(r, y));
    return new THREE.LatheGeometry(points, sides);
  }
  function group(parent, at, name) { const g = new THREE.Group(); g.position.set(...at); g.name = name; parent.add(g); return g; }
  const limbs=[];
  const fabric=fitInlays(createCelMaterial(THREE,{vertexColors:true,gradientMap:ramp,rim:true,softBands:true}));
  function fitLimb(parent,joint,arm,side){
    const surface=createLimbSurface(THREE,joint,arm,side,!!atelier);
    const cloth=mesh(parent,surface.geometry,fabric,undefined,undefined,false,true);
    cloth.name=arm?'continuous sleeve':'continuous trouser';
    limbs.push(surface);
  }
  // Long-legged runner. Both feet and all joint pivots retain their game coordinates.
  const pelvis = mesh(rig, profile([[-.092,.083],[-.067,.16],[-.022,.212],[.042,.235],[.105,.222],[.154,.18]]), mats.suit, [0,.99,0], [1,1,.69], true);
  const legs = [-1, 1].map(side => {
    const thigh = group(rig, [side * (atelier ? .114 : .135), 1.04, 0], side < 0 ? 'left hip' : 'right hip');
    const knee = group(thigh, [0, -.43, 0], 'knee'); fitLimb(thigh,knee,false,side);
    const ankle = group(knee, [0,-.43,0], 'ankle');
    mesh(ankle, profile([[-.04,.071],[.015,.078],[.053,.072],[.082,.072],[.135,.078],[.157,.082],[.164,.074]]), mats.glove, [0, 0, 0], [1,1,1.03], false, true);
    // A shaped running boot: low toe, bevelled white sole, raised heel and two straps.
    const upper=runningBoot(THREE);
    mesh(ankle,upper,mats.glove,undefined,undefined,true);
    mesh(ankle,runningBoot(THREE,true),mats.sole);
    for(const [y,x,z,mat] of [[.137,.08,.084,mats.gold],[.106,.075,.081,mats.suit],[.05,.075,.081,mats.silver]]){
      const arch=Array.from({length:7},(_,i)=>{
        const a=(i-3)*.46;
        return [x*Math.sin(a),y-.013*Math.sin(a)*side,z*Math.cos(a)];
      });
      mesh(ankle,tube(arch,.005,4),mat);
    }
    // Raised bindings follow the widening instep from ankle to toe.
    for(const row of [2.6,3.32,4.05]){
      const arch=[];
      for(let i=-3;i<=3;i++){
        const j=16*Math.floor(row)+(i+16)%16;
        const p=upper.attributes.position;
        const v=new THREE.Vector3().fromBufferAttribute(p,j);
        v.lerp(new THREE.Vector3().fromBufferAttribute(p,j+16),row%1);
        v.y+=.004;v.z+=.006;v.x*=1.035;
        arch.push(v.toArray());
      }
      mesh(ankle,tube(arch,.0045,4),mats.ivory);
    }
    return { thigh, knee, ankle };
  });
  const torso = group(rig, [0, 1.19, 0], 'chest');
  mesh(torso, profile([[-.1,.19],[0,.175],[.2,.22],[.36,.26],[.43,.21],[.46,.1]]), mats.suit, [0,0,0], [1,1,.63], true);
  // Tailored open jacket, asymmetrical shoulders and lapels expose the underlying fitted suit.
  const jacketRows=[[-.095,.209],[-.032,.2],[.025,.195],[.115,.218],[.209,.254],
    [.274,.276],[.334,.281],[.385,.271],[.409,.238],[.442,.164],[.462,.115]];
  const shell=profile(jacketRows,24);
  mesh(torso,shell,mats.coat,[0,0,-.012],[1,1,.693],true);
  const jacketDepth=(x,y)=>{
    const k=jacketRows.findIndex(row=>row[0]>=y);
    const [top,w]=jacketRows[k],[bottom,v]=jacketRows[k-1];
    const radius=v+(w-v)*(y-bottom)/(top-bottom);
    return .693*Math.sqrt(Math.max(.001,radius*radius-x*x))-.005;
  };
  const lapels=[
    [[.435,-.132,-.078],[.389,-.163,-.071],[.36,-.179,-.045],[.27,-.121,.017],[.18,-.055,.071],[.07,.028,.095],[-.035,.075,.101]],
    [[.435,.065,.132],[.388,.05,.157],[.36,.034,.174],[.27,-.016,.115],[.19,-.082,.058],[.09,-.095,-.046],[.04,-.084,-.08]]
  ];
  lapels.forEach((rows,i)=>{
    const depth=(x,y)=>jacketDepth(x,y)+(i?0:.009);
    mesh(torso,facing(THREE,rows,depth),i?mats.coat:mats.lining);
    const trim=rows.map(([y,l,r])=>[y,r-.008,r]);
    mesh(torso,facing(THREE,trim,(x,y)=>depth(x,y)+.003),mats.gold);
  });
  for(const y of [.035,.09,.145]){
    const points=[.094,.125,.161].map(x=>[x,y,jacketDepth(x,y)+.004]);
    mesh(torso,tube(points,.004,4),mats.gold);
  }
  // A raised half collar and a small original split-wheel emblem across the back.
  mesh(torso, new THREE.CylinderGeometry(.115,.19,.16,18,1,true,.55,TAU-1.1), mats.coat, [0,.455,-.015], [1,1,.9], true);
  const emblem = group(torso, [0,.24,0], 'split wheel emblem');
  for (const angle of [0, Math.PI]) {
    const ring=new THREE.TorusGeometry(.107,.011,5,20,Math.PI*.82);
    ring.rotateZ(angle+.12);
    const p=ring.attributes.position;
    for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)-jacketDepth(p.getX(i),p.getY(i)+.24)-.029);
    ring.computeVertexNormals();mesh(emblem,ring,mats.gold);
  }
  const crossbar=[.13,.18,.25,.3,.35].map(y=>[0,y-.24,-jacketDepth(0,y)-.032]);
  mesh(emblem,tube(crossbar,.009,5),mats.red);
  // Original punk tailoring: asymmetrical silver studs, a draped shoulder chain,
  // and two short back seams. These join the existing per-joint detail batches.
  for (let stud = 0; stud < 3; stud++) {
    const pin = mesh(torso, new THREE.ConeGeometry(.018,.05,5), mats.silver, [-.19-stud*.035,.42-stud*.01,-.075]);
    pin.rotation.z = .35;
  }
  mesh(torso, tube([[-.23,.36,-.118],[-.197,.22,-.155],[-.134,.146,-.162],[-.081,.125,-.176],[-.036,.145,-.183]],.006), mats.silver);
  // Back piping follows the taper to the waist.
  for (const side of [-1,1]){
    const seam=[[.188,.225],[.146,.115],[.131,.025],[.124,-.052]].map(([x,y])=>[side*x,y,-jacketDepth(x,y)-.026]);
    mesh(torso,tube(seam,.005),mats.silver);
  }
  // Belt and clasp read from both street camera and portrait view.
  mesh(rig, new THREE.CylinderGeometry(.226,.23,.067,20), mats.glove, [0,1.135,0], [1,1,.72]);
  mesh(rig,new THREE.BoxGeometry(.085,.065,.025),mats.gold,[0,1.135,.179]);
  mesh(rig,new THREE.BoxGeometry(.045,.033,.028),mats.suit,[0,1.135,.194]);
  // Two independently hinged coat tails. Curved volumetric panels make their side silhouette readable.
  const tails = [-1,1].map(side => {
    const hinge = group(rig,[side*.115,1.15,-.135],side<0?'left coat tail':'right coat tail');
    const rows=[[0,-.112,.117],[-.18,-.085,.177],[-.45,-.07,.22],[-.69,-.051,.248],
      [side<0?-.93:-.83,.117,.204]].map(([y,a,b])=>[y,...[a*side,b*side].sort((a,b)=>a-b)]);
    const outer=mesh(hinge,drapedCloth(THREE,rows,{depth:.014,bend:-.093,fold:.041}),mats.tails,undefined,undefined,true);
    outer.rotation.y=side*.32;
    const lining=mesh(hinge,drapedCloth(THREE,rows,{depth:.006,bend:-.093,fold:.041}),mats.lining,[0,0,.009]);
    lining.rotation.y=side*.32;
    return hinge;
  });
  // A scarf is cloth, not a light source; its two ends follow the same motion clock as the coat.
  const scarf=group(torso,[0,.47,-.04],'crimson scarf');
  mesh(scarf,new THREE.TorusGeometry(.137,.042,8,28),mats.scarf,[0,0,0],[1,1,.8],true).rotation.x=Math.PI/2;
  const scarfTail=group(scarf,[-.13,-.015,-.123],'scarf tail');
  const cloth=mesh(scarfTail,drapedCloth(THREE,[[0,-.07,.09],[-.16,-.17,.01],[-.39,-.249,-.076],[-.62,-.192,-.023],[-.80,-.022,.03]],{depth:.012,bend:-.064,fold:.03}),mats.silk,undefined,undefined,false,true);cloth.rotation.x=.55;cloth.rotation.y=-.25;
  const arms = [-1,1].map(side => {
    const shoulder = group(torso,[side*(atelier ? .248 : .295),atelier ? .405 : .38,0],side<0?'left shoulder':'right shoulder');
    const elbow=group(shoulder,[0,-.285,0],'elbow');
    fitLimb(shoulder,elbow,true,side);
    for(const [y,r,mat] of [[-.078,.095,mats.lining],[-.099,.094,mats.gold]]){
      mesh(shoulder,new THREE.CylinderGeometry(r,r-.001,mat===mats.gold?.009:.029,16,1,true),mat,[0,y,0],[1,1,.95]);
    }
    mesh(elbow,new THREE.CylinderGeometry(.066,.066,.065,12),mats.glove,[0,-.235,0]);
    mesh(elbow,new THREE.CylinderGeometry(.067,.067,.016,12),mats.gold,[0,-.215,0]);
    const hand = group(elbow,[0,-.29,.005],'hand');
    mesh(hand,sculptedPalm(THREE,atelier ? 28 : 12),mats.skin,[0,0,0],[1,1,.64],true);
    mesh(hand,new THREE.SphereGeometry(1,10,6),mats.glove,[0,-.024,-.022],[.046,.051,.012]);
    // The street rig points down the local arm. Rotate the whole grasp into
    // that frame so the thumb opposes the index through travel and combat.
    const fingers=mesh(hand,handSurface(THREE,-side,'all',!!atelier),mats.skin,[0,-.028,.004]);
    fingers.rotation.z=Math.PI;fingers.name='articulated fingers';
    return {shoulder,elbow,hand,fingers,grip:0};
  });
  mesh(torso,atelier ? profile([[.41,.092],[.457,.082],[.49,.076],[.536,.074],[.603,.072],[.653,.075]],32) : profile([[.42,.095],[.49,.081],[.56,.073],[.625,.075],[.669,.083]],16),
    mats.skin,[0,0,-.005],[1,1,.93],false,true);
  const head = group(torso,atelier ? [0,.686,.025] : [0,.715,.012],'head');
  if(atelier)head.scale.setScalar(1.055);
  else head.scale.set(.862,.886,.89);
  const poseEyes=atelier ? atelier.sculpt(head) : buildPortrait(THREE,head,mesh,mats);
  // Batch static face and garment details per joint. Their originals remain
  // hidden as transform sources for the silhouette capture, never as extra draws.
  const detailToon = createCelMaterial(THREE, { vertexColors: true, gradientMap: ramp, softBands: true });
  const detailBasic = new THREE.MeshBasicMaterial({ vertexColors: true });
  function batchDetails(parent) {
    const children = [...parent.children];
    for (const child of children) if (!child.isMesh) batchDetails(child);
    for (const kind of ['toon','basic']) {
      const selected = children.filter(m => m.isMesh && m.material!==fabric && m.material!==mats.silk && m.material!==mats.face && m.material!==mats.hair && !m.children.length && !m.material.transparent && !m.geometry.morphAttributes.position?.length && (kind === 'toon' ? m.material.isMeshToonMaterial : m.material.isMeshBasicMaterial));
      if (selected.length < 2) continue;
      const pos=[],normal=[],color=[],v=new THREE.Vector3(),n=new THREE.Vector3(),nm=new THREE.Matrix3();
      for (const m of selected) {
        m.updateMatrix();nm.getNormalMatrix(m.matrix);
        const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry,a=g.attributes.position,na=g.attributes.normal,c=m.material.color;
        for(let i=0;i<a.count;i++) {v.fromBufferAttribute(a,i).applyMatrix4(m.matrix);n.fromBufferAttribute(na,i).applyNormalMatrix(nm);pos.push(v.x,v.y,v.z);normal.push(n.x,n.y,n.z);color.push(c.r,c.g,c.b);}
        if(g!==m.geometry)g.dispose();m.visible=false;
      }
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
      parent.add(new THREE.Mesh(geo,kind==='toon'?detailToon:detailBasic));
    }
  }
  // The atelier dresses individual meshes. Batch only the city rig.
  if(!atelier)batchDetails(rig);
  let leanState=0, coatLag=0, settleStep=0, wasStepping=false, previousTime=null, stepBlendFor=0;
  const turnFlow=createTurnFlow(),clothTurnFlow=createTurnFlow(), airFlow=createAirFlow(), groundFlow=createGroundFlow(), locomotionPose=new Map();
  const SETTLE=.18,COMBAT_RELEASE=.22;
  // Kata timing belongs to the combat controller. These authored joint poses only
  // visualise palm / elbow / crescent kick; they never move the world-space root.
  const kataJoints = {
    hip: pelvis, chest: torso, head,
    leftHip: legs[0].thigh, rightHip: legs[1].thigh,
    leftKnee: legs[0].knee, rightKnee: legs[1].knee,
    leftFoot: legs[0].ankle, rightFoot: legs[1].ankle,
    leftArm: arms[0].shoulder, rightArm: arms[1].shoulder,
    leftElbow: arms[0].elbow, rightElbow: arms[1].elbow,
    leftHand: arms[0].hand, rightHand: arms[1].hand,
  };
  const locomotionJoints=Object.values(kataJoints),axes=['x','y','z'];
  const stepPose=new Map(),stepPosition=new THREE.Vector3();
  const makePose=()=>Object.fromEntries([...Object.keys(kataJoints).map(name=>[name,[0,0,0]]),['lower',0],['shift',0]]);
  const renderedPose=makePose(),combatEntry=makePose(),combatExit=makePose();
  let renderedReady=false,lastKata=null,combatReleaseAt=-Infinity,guarding=false;
  const capturePose=target=>{for(const [name,joint] of Object.entries(kataJoints))for(let i=0;i<3;i++)target[name][i]=joint.rotation[axes[i]];target.lower=rig.position.y;target.shift=rig.position.z;};
  const copyPose=(target,source)=>{for(const name of Object.keys(kataJoints))for(let i=0;i<3;i++)target[name][i]=source[name][i];target.lower=source.lower;target.shift=source.shift;};
  // Angles are radians, facing +z. Each sequence names anticipation, contact and
  // follow-through. The limb lines remain legible from the shoulder camera.
  const kataPoses = [
    {
      ready: { hip:[0,.24,0], chest:[-.04,.42,0], head:[-.02,-.3,0], leftHip:[-.11,0,0], rightHip:[.18,0,0], leftKnee:[.23,0,0], rightKnee:[.34,0,0], leftArm:[-.68,0,-.16], leftElbow:[-1.58,0,0], leftHand:[.28,0,0], rightArm:[-.6,0,.12], rightElbow:[-1.4,0,0], lower:-.05, shift:-.07 },
      contact: { hip:[0,-.22,0], chest:[.2,-.36,-.025], head:[-.1,.26,0], leftHip:[-.3,0,0], rightHip:[.26,0,0], leftKnee:[.3,0,0], rightKnee:[.1,0,0], leftArm:[-1.52,.1,-.04], leftElbow:[-.065,0,0], leftHand:[1.58,0,Math.PI], rightArm:[-.55,0,.2], rightElbow:[-1.75,0,0], lower:-.06, shift:.13 },
      follow: { hip:[0,-.25,0], chest:[.22,-.4,-.025], head:[-.1,.28,0], leftHip:[-.3,0,0], rightHip:[.26,0,0], leftKnee:[.3,0,0], rightKnee:[.1,0,0], leftArm:[-1.56,.1,-.03], leftElbow:[-.05,0,0], leftHand:[1.58,0,Math.PI], rightArm:[-.55,0,.2], rightElbow:[-1.75,0,0], lower:-.065, shift:.15 },
    },
    {
      ready: { hip:[0,-.22,0], chest:[.08,-.55,.035], head:[-.03,.35,0], leftHip:[-.08,0,0], rightHip:[.1,0,0], leftKnee:[.26,0,0], rightKnee:[.24,0,0], leftArm:[-.86,0,-.14], leftElbow:[-1.35,0,0], rightArm:[-1.1,-.15,.25], rightElbow:[-1.9,0,0], rightHand:[-.1,0,-.2], lower:-.055, shift:-.06 },
      contact: { hip:[0,.3,0], chest:[.18,.5,-.07], head:[-.06,-.3,0], leftHip:[-.1,.12,0], rightHip:[.15,-.12,0], leftKnee:[.17,0,0], rightKnee:[.22,0,0], leftArm:[-.95,0,-.16], leftElbow:[-1.45,0,0], rightArm:[-1.3,-.4,.5], rightElbow:[-2.15,0,0], rightHand:[-.1,0,-.2], lower:-.06, shift:.14 },
      follow: { hip:[0,.3,0], chest:[.13,.54,-.08], head:[-.06,-.35,0], leftHip:[-.1,.12,0], rightHip:[.15,-.12,0], leftKnee:[.17,0,0], rightKnee:[.22,0,0], leftArm:[-.95,0,-.16], leftElbow:[-1.45,0,0], rightArm:[-1.35,-.38,.53], rightElbow:[-2.15,0,0], rightHand:[-.1,0,-.2], lower:-.065, shift:.16 },
    },
    {
      ready: { hip:[0,-.18,0], chest:[-.08,-.34,.1], head:[.02,.22,0], leftHip:[-.03,0,0], rightHip:[-.72,-.48,-.12], leftKnee:[.22,0,0], rightKnee:[1.45,0,0], leftFoot:[-.08,0,0], rightFoot:[-.22,0,0], leftArm:[-1.1,0,-.2], leftElbow:[-1.32,0,0], rightArm:[-.78,0,.33], rightElbow:[-1.5,0,0], lower:-.05, shift:-.04 },
      contact: { hip:[0,-.18,0], chest:[-.19,-.3,.16], head:[.06,.2,0], leftHip:[-.03,0,.025], rightHip:[-1.47,-.55,-.28], leftKnee:[.16,0,0], rightKnee:[.12,0,0], leftFoot:[-.08,.08,0], rightFoot:[-.16,0,0], leftArm:[-1.2,0,-.22], leftElbow:[-1.22,0,0], rightArm:[-.78,0,.38], rightElbow:[-1.5,0,0], lower:-.03, shift:.03 },
      follow: { hip:[0,.24,0], chest:[-.17,.3,.12], head:[.05,-.2,0], leftHip:[-.03,0,.025], rightHip:[-1.16,.6,-.3], leftKnee:[.16,0,0], rightKnee:[.18,0,0], leftFoot:[-.08,.08,0], rightFoot:[-.16,0,0], leftArm:[-1.2,0,-.22], leftElbow:[-1.22,0,0], rightArm:[-.78,0,.38], rightElbow:[-1.5,0,0], lower:-.03, shift:.05 },
    },
  ];
  // Recovery: every strike passes through the same settled guard (knees soft, hands up, weight centred)
  // before the body returns to idle, so the end of each move is as readable as its start.
  const settle = { hip:[0,0,0], chest:[.1,0,0], head:[-.03,0,0], leftHip:[-.22,0,0], rightHip:[-.08,0,0], leftKnee:[.38,0,0], rightKnee:[.3,0,0], leftArm:[-.72,0,-.15], leftElbow:[-1.5,0,0], rightArm:[-.62,0,.12], rightElbow:[-1.4,0,0], lower:-.055, shift:.03 };
  const ease = v => { const t=clamp(v,0,1);return t*t*(3-2*t); };
  // Anime timing (see docs/ANIME-ACTION.md): ease into the coil, HOLD it, snap to contact in a few
  // hundredths of a second, HOLD contact, then follow through. The limb that strikes is smeared
  // (stretched along its line) only during the snap. Authored holds stay deliberate;
  // transitions and secondary cloth now update on every simulation frame.
  const smearLimb = [() => arms[0].elbow, () => arms[1].shoulder, () => legs[1].knee];
  const SMEAR = [1.6, 1.35, 1.6];
  function kataPhases(kata, polished=false) {
    const windup=Number.isFinite(kata.windup)?Math.max(.001,kata.windup):.18,active=Number.isFinite(kata.active)?Math.max(.001,kata.active):.12;
    const snap=Math.min(polished?.065:.05,windup*(polished?.35:.3)),load=windup*(polished?.58:.3);
    return { load, hold:windup-snap, windup, active, contactHold:Math.min(active*.75,.08) };
  }
  function poseKata(kata, reduced=false, entry=null, polished=false) {
    if(!kata || !Number.isInteger(kata.stage) || !kataPoses[kata.stage] || !Number.isFinite(kata.elapsed)) return;
    const duration=(n,fallback)=>Number.isFinite(n)?Math.max(.001,n):fallback;
    const windup=duration(kata.windup,.18),active=duration(kata.active,.12),recovery=duration(kata.recovery,.25),t=kata.elapsed;
    if(t<0 || t>=windup+active+recovery)return;
    const poses=kataPoses[kata.stage],base={lower:rig.position.y,shift:rig.position.z};
    for(const [name,joint] of Object.entries(kataJoints))base[name]=[joint.rotation.x,joint.rotation.y,joint.rotation.z];
    let from,to,k;
    const ph=kataPhases(kata,polished);
    if(t<ph.load){from=entry||base;to=poses.ready;k=ease(t/ph.load);}
    else if(t<ph.hold){from=poses.ready;to=poses.ready;k=1;}
    else if(t<windup){from=poses.ready;to=poses.contact;k=(t-ph.hold)/(windup-ph.hold);
      if(!reduced){const limb=smearLimb[kata.stage]();limb.scale.y=polished?1+(SMEAR[kata.stage]-1)*.3*Math.sin(Math.PI*k):SMEAR[kata.stage];}
      if(polished)k=ease(k);}
    else if(t<windup+ph.contactHold){from=poses.contact;to=poses.contact;k=1;}
    else if(t<windup+active){from=poses.contact;to=poses.follow;k=ease((t-windup-ph.contactHold)/Math.max(.001,active-ph.contactHold));}
    else {
      const recover=(t-windup-active)/recovery;
      // A high kick rechambers before the foot returns; hands recoil directly.
      if(kata.stage===2 && recover<.4){from=poses.follow;to=poses.ready;k=ease(recover/.4);}
      else if(kata.stage===2 && recover<.7){from=poses.ready;to=settle;k=ease((recover-.4)/.3);}
      else if(kata.stage<2 && recover<.4){from=poses.follow;to=settle;k=ease(recover/.4);}
      else {from=settle;to=polished?settle:base;k=ease((recover-.7+(kata.stage<2?.3:0))/(kata.stage<2?.6:.3));}
    }
    for(const [name,joint] of Object.entries(kataJoints)) {
      const a=from[name]||base[name],b=to[name]||base[name];
      // Hips initiate the coil and drive; the guard and striking hand arrive last.
      let jointMix=k;
      if(polished&&t<ph.load)jointMix=ease(clamp(t/ph.load,0,1)**(name==='hip'?.75:/Arm|Elbow|Hand/.test(name)?1.25:1));
      else if(polished&&t>=ph.hold&&t<windup&&name==='hip')jointMix=ease(clamp((t-ph.hold)/(windup-ph.hold)*1.18,0,1));
      joint.rotation.set(a[0]+(b[0]-a[0])*jointMix,a[1]+(b[1]-a[1])*jointMix,a[2]+(b[2]-a[2])*jointMix);
    }
    rig.position.y=(from.lower??base.lower)+((to.lower??base.lower)-(from.lower??base.lower))*k;
    rig.position.z=(from.shift??base.shift)+((to.shift??base.shift)-(from.shift??base.shift))*k;
    // Confirmed contact loads the support leg, then releases. The exact contact
    // pose, hit frame, world root and miss presentation remain authoritative.
    if(polished&&kata.landed){
      const age=t-windup,peak=.065,end=.24;
      const load=age<0||age>=end?0:age<peak?ease(age/peak):1-ease((age-peak)/(end-peak));
      const weight=load*(kata.stage===2?1.2:1);
      rig.position.y-=.018*weight;rig.position.z-=.024*weight;
      torso.rotation.x+=.055*weight;head.rotation.x-=.025*weight;
      const support=legs[kata.stage===0?1:0];
      support.thigh.rotation.x-=.05*weight;support.knee.rotation.x+=.1*weight;support.ankle.rotation.x-=.05*weight;
    }
  }
  function update({ time=0, dt=0, speed=0, step=0, onGround=true, vy=0, dash=null, laserPose=0, lean=0, reduced=false, kata=null, kataWindow=0, travelBlocked=false, riding=false, glance=0, heading=null }={}) {
    const reset=previousTime===null||time<previousTime;
    const elapsed=reset?0:clamp(time-previousTime,0,.05),blend=1-Math.exp(-elapsed*12),moving=onGround&&speed>.1;
    previousTime=time;
    if(reset){renderedReady=false;guarding=false;lastKata=null;combatReleaseAt=-Infinity;locomotionPose.clear();stepPose.clear();stepBlendFor=0;leanState=0;coatLag=0;settleStep=0;wasStepping=false;}
    const turn=turnFlow({time,yaw:root.rotation.y,reduced});
    const flight=airFlow({time,onGround,vy,reduced,blocked:!flowingTravel||travelBlocked||Boolean(dash||kata||laserPose>0)});
    const groundTravel=flowingTravel&&!reduced&&!travelBlocked&&!dash&&!kata&&laserPose<=0&&onGround;
    const momentum=groundFlow({time,speed,onGround,reduced,blocked:!groundTravel});
    arms[0].elbow.scale.y=arms[1].shoulder.scale.y=legs[1].knee.scale.y=1;
    const pace=clamp(speed/10,0,1.5), phase=reduced?0:time;
    const stride=groundTravel?Math.sin(step)*(.52+pace*.23)*momentum.run:moving?Math.sin(step)*(.52+pace*.23):0;
    leanState+=(lean-leanState)*blend;
    rig.rotation.set(0,0,reduced?0:leanState*.7);
    pelvis.rotation.set(0,0,0);
    rig.position.y=moving?Math.abs(Math.cos(step))*.035:Math.sin(phase*1.7)*.006;rig.position.z=0;
    torso.rotation.set(dash?.knock ? -.12 : dash?.red ? .65 : dash ? .42 : moving ? .1+pace*.05 : 0,moving?Math.sin(step)*.045:0,0);
    head.rotation.set(dash?-.17:moving?-.04:0,reduced?0:Math.sin(time*.65)*.025*(moving?0:1),0);
    for(let i=0;i<2;i++) {
      const side=i?1:-1,swing=stride*side,leg=legs[i],arm=arms[i];
      leg.thigh.rotation.set(onGround?swing:i?-.25:-.95,0,0);
      leg.knee.rotation.set(onGround?Math.max(0,-swing)*1.2+.05:i?.45:1.25,0,0);
      leg.ankle.rotation.set(onGround?-Math.max(0,-swing)*.2:-.1,0,0);
      arm.shoulder.rotation.set(laserPose>0&&i===1?-Math.PI*.48:dash ? .65 : onGround ? -swing*.75 : -1.05,0,side*(dash ? .15 : onGround ? .09 : .3));
      arm.elbow.rotation.set(laserPose>0&&i===1?-.1:dash?-.45:moving?-.75:-.12,0,0);
      arm.hand.rotation.set(-.05,0,0);
    }
    if(onGround&&!dash&&!kata&&laserPose<=0){
      // Palms settle toward the thighs. Keep the authored grasp for actions.
      arms[0].hand.rotation.y=1.08;
      arms[1].hand.rotation.y=moving?-1.08:-.42;
    }
    if(groundTravel){
      // The hips accept the stop while the ribs counterbalance. Keep ordinary
      // travel separate from authored flash-step, laser and kata contact poses.
      const load=momentum.brake;
      rig.position.y-=.035*load;
      torso.rotation.x+=momentum.drive*.12+load*.06;
      head.rotation.x-=momentum.drive*.07+load*.025;
      for(let i=0;i<2;i++){
        legs[i].thigh.rotation.x-=.28*load;
        legs[i].knee.rotation.x+=.56*load;
        legs[i].ankle.rotation.x-=.28*load;
        arms[i].elbow.rotation.x=-.12-.63*momentum.run;
        arms[i].shoulder.rotation.z+=(i?1:-1)*load*.09;
      }
    }
    if(flowingTravel&&!reduced&&!travelBlocked&&!dash&&!kata&&laserPose<=0&&!onGround){
      // Rise: a driving knee and swept arms. Apex: a suspended tuck. Fall: reach
      // for the ground. Continuous velocity weights make the second jump flow.
      const r=flight.rise,f=flight.fall,a=flight.air;
      const mix=(base,rise,fall)=>base+(rise-base)*r+(fall-base)*f;
      torso.rotation.x+=(mix(.055,.18,.1)-torso.rotation.x)*a;
      head.rotation.x+=(mix(-.055,-.12,.08)-head.rotation.x)*a;
      for(let i=0;i<2;i++){
        const leg=legs[i],arm=arms[i],side=i?1:-1;
        leg.thigh.rotation.x+=(mix(i?-.48:-.85,i?.24:-1.15,i?-.08:-.25)-leg.thigh.rotation.x)*a;
        leg.knee.rotation.x+=(mix(i?.9:1.1,i?.32:1.65,i?.2:.36)-leg.knee.rotation.x)*a;
        leg.ankle.rotation.x+=(-.08-leg.ankle.rotation.x)*a;
        arm.shoulder.rotation.x+=(mix(i?-.15:-.45,i?.5:.35,-.3)-arm.shoulder.rotation.x)*a;
        arm.shoulder.rotation.z+=(side*mix(.38,.18,.55)-arm.shoulder.rotation.z)*a;
        arm.elbow.rotation.x+=(mix(i?-.55:-.8,-.95,-.55)-arm.elbow.rotation.x)*a;
      }
    }
    if(!moving&&onGround&&!dash&&laserPose<=0&&!kata){
      torso.rotation.set(0,-.1,-.035);head.rotation.y=.12;
      legs[1].thigh.rotation.set(-.12,-.08,-.06);legs[1].knee.rotation.x=.19;
      arms[0].elbow.rotation.x=-.23;
      if(atelier){
        arms[1].shoulder.rotation.set(.09,0,.165);arms[1].elbow.rotation.set(-.23,0,-.12);arms[1].hand.rotation.y=-1.22;
      }else{
        arms[1].shoulder.rotation.set(.07,0,.48);arms[1].elbow.rotation.set(-.78,0,-.81);
      }
    }
    if(groundTravel){
      // Look into the intended turn before the hips catch up. The outside leg
      // accepts the turn while the ribs counterbalance; the physics root is untouched.
      const aim=Number.isFinite(heading)?clamp(Math.atan2(Math.sin(heading-root.rotation.y),Math.cos(heading-root.rotation.y)),-.65,.65):0;
      const load=Math.abs(turn)*clamp(speed/8,0,1);
      head.rotation.y+=aim*.65;
      pelvis.rotation.y-=turn*.16;
      torso.rotation.y+=aim*.16;
      rig.position.y-=load*.025;
      for(let i=0;i<2;i++){
        const side=i?1:-1,plant=load*(side*turn>0?1:.35);
        legs[i].thigh.rotation.x-=plant*.16;
        legs[i].knee.rotation.x+=plant*.32;
        legs[i].ankle.rotation.x-=plant*.16;
        legs[i].ankle.rotation.y-=turn*.08;
        arms[i].shoulder.rotation.z+=side*load*.06;
      }
    }
    if(flight.landing>0&&!kata&&!dash&&laserPose<=0){
      // Absorb through the existing rig only: quick compression, slower release.
      // Hip/knee counter-rotation lifts the sole as the body lowers (at most 7cm).
      const k=flight.landing;
      rig.position.y-=.07*k;torso.rotation.x+=.16*k;head.rotation.x-=.07*k;
      for(let i=0;i<2;i++){
        legs[i].thigh.rotation.x-=.4*k;legs[i].knee.rotation.x+=.8*k;legs[i].ankle.rotation.x-=.4*k;
        arms[i].shoulder.rotation.z+=(i?1:-1)*.16*k;
      }
    }
    // Filter the travelling pose, never the authored action/contact pose. This
    // softens the start/stop switch while keeping collision and hit timing exact.
    torso.rotation.y+=turn*.10;head.rotation.y-=turn*.13;
    torso.rotation.z-=turn*.025;
    const travelMix=reset||reduced?1:1-Math.exp(-elapsed*24);
    for(const joint of locomotionJoints){
      let pose=locomotionPose.get(joint);
      if(!pose){pose=joint.rotation.clone();locomotionPose.set(joint,pose);}
      for(const axis of axes){
        let delta=(joint.rotation[axis]-pose[axis])*travelMix;
        if(flowingTravel&&!reset&&!reduced&&!travelBlocked&&!dash&&!kata&&laserPose<=0)delta=clamp(delta,-7.5*elapsed,7.5*elapsed);
        pose[axis]+=delta;joint.rotation[axis]=pose[axis];
      }
    }
    const stepping=Boolean(dash&&dash.chain&&!dash.knock&&!dash.red);
    if(wasStepping&&!stepping&&onGround&&!kata)settleStep=SETTLE;
    wasStepping=stepping;settleStep=Math.max(0,settleStep-elapsed);
    if(stepping){
      // Launch: knees load and the chest drops over the lead foot, then the body stretches along the line.
      const p=Number.isFinite(dash.t)&&Number.isFinite(dash.dur)&&dash.dur>0?clamp(dash.t/dash.dur,0,1):1,crouch=1-ease(p/.35);
      torso.rotation.x=.42+.36*crouch;head.rotation.x=-.17-.12*crouch;rig.position.y-=.12*crouch;
      legs[0].thigh.rotation.x=-.75*crouch-.5*(1-crouch);legs[0].knee.rotation.x=1.05*crouch+.25*(1-crouch);
      legs[1].thigh.rotation.x=-.45*crouch+.4*(1-crouch);legs[1].knee.rotation.x=.9*crouch+.35*(1-crouch);
    } else if(settleStep>0&&!kata){
      // Landing: absorb the stop through the knees, arms open for balance, then stand.
      const k=ease(settleStep/SETTLE)*(reduced?.5:1);
      rig.position.y-=.1*k;torso.rotation.x+=.32*k;head.rotation.x-=.1*k;
      for(let i=0;i<2;i++){const side=i?1:-1;legs[i].thigh.rotation.x-=.5*k;legs[i].knee.rotation.x+=.95*k;legs[i].ankle.rotation.x+=(flowingTravel&&!reduced?-.45:.35)*k;arms[i].shoulder.rotation.z+=side*.45*k;arms[i].shoulder.rotation.x-=.25*k;}
    }
    const combatFlow=flowingTravel&&!reduced&&!travelBlocked&&!dash&&laserPose<=0;
    const combatKata=combatFlow&&kata&&Number.isInteger(kata.stage)&&kataPoses[kata.stage]&&Number.isFinite(kata.elapsed)&&kata.elapsed>=0;
    const holdGuard=Boolean(combatFlow&&!kata&&kataWindow>0&&onGround&&speed<.1);
    if(!combatFlow){lastKata=null;guarding=false;combatReleaseAt=-Infinity;}
    else if(combatKata){
      if(!lastKata||lastKata.stage!==kata.stage||kata.elapsed<lastKata.elapsed){
        if(renderedReady)copyPose(combatEntry,renderedPose);else capturePose(combatEntry);
      }
      lastKata={stage:kata.stage,elapsed:kata.elapsed};combatReleaseAt=-Infinity;
    }else if(lastKata||(guarding!==holdGuard)){
      if(renderedReady)copyPose(combatExit,renderedPose);else capturePose(combatExit);
      combatReleaseAt=time;lastKata=null;
    }
    poseKata(kata,reduced,combatKata?combatEntry:null,Boolean(combatKata));
    if(holdGuard){
      const k=ease((time-combatReleaseAt)/.08);
      for(const [name,joint] of Object.entries(kataJoints)){
        const target=settle[name]||[0,0,0];
        for(let i=0;i<3;i++)joint.rotation[axes[i]]=combatExit[name][i]+(target[i]-combatExit[name][i])*k;
      }
      rig.position.y=combatExit.lower+(settle.lower-combatExit.lower)*k;
      rig.position.z=combatExit.shift+(settle.shift-combatExit.shift)*k;
    }
    guarding=holdGuard;
    // A cancelled or completed strike hands its last rendered weight back to
    // locomotion. New actions bypass this release and keep exact contact timing.
    if(combatFlow&&!kata&&!holdGuard&&time-combatReleaseAt<COMBAT_RELEASE){
      const k=ease((time-combatReleaseAt)/COMBAT_RELEASE);
      for(const [name,joint] of Object.entries(kataJoints))for(let i=0;i<3;i++)joint.rotation[axes[i]]=combatExit[name][i]+(joint.rotation[axes[i]]-combatExit[name][i])*k;
      rig.position.y=combatExit.lower+(rig.position.y-combatExit.lower)*k;
      rig.position.z=combatExit.shift+(rig.position.z-combatExit.shift)*k;
    }
    // Carry the rendered pose through flash-step launch and recovery. This
    // filter owns no movement; action contact poses always bypass it exactly.
    const stepFlow=flowingTravel&&!reduced&&!travelBlocked&&!kata&&!holdGuard&&laserPose<=0&&(!dash||stepping);
    if(!stepFlow||reset)stepBlendFor=0;
    else stepBlendFor=stepping?.28:Math.max(0,stepBlendFor-elapsed);
    const flowingStep=stepFlow&&stepBlendFor>0&&!reset,stepMix=1-Math.exp(-elapsed*40);
    for(const joint of locomotionJoints){
      let pose=stepPose.get(joint);
      if(!pose){pose=joint.rotation.clone();stepPose.set(joint,pose);}
      for(const axis of axes){
        const target=joint.rotation[axis];
        pose[axis]=flowingStep?pose[axis]+clamp((target-pose[axis])*stepMix,-12*elapsed,12*elapsed):target;
        joint.rotation[axis]=pose[axis];
      }
    }
    for(const axis of ['y','z']){
      const target=rig.position[axis];
      stepPosition[axis]=flowingStep?stepPosition[axis]+clamp((target-stepPosition[axis])*stepMix,-.8*elapsed,.8*elapsed):target;
      rig.position[axis]=stepPosition[axis];
    }
    // The street okada moves as one rigid frame. Seat, grips and foot pegs
    // are fixed in that frame, even at full speed or with reduced motion.
    if(riding){
      rig.position.set(0,-.267,-.202);
      rig.rotation.set(0,0,0);
      torso.rotation.set(.29,0,0);
      head.rotation.set(-.27,0,0);
      for(let i=0;i<2;i++){
        const s=i?1:-1,{thigh,knee,ankle}=legs[i],{shoulder,elbow,hand}=arms[i];
        thigh.rotation.set(-1.38,0,s*.386);
        knee.rotation.set(1.75,0,s*.225);
        ankle.quaternion.multiplyQuaternions(thigh.quaternion,knee.quaternion).invert();
        shoulder.rotation.set(-.53,0,-s*.048);
        elbow.rotation.set(-1.12,0,0);
        hand.rotation.set(-.19,Math.PI,0);
      }
    }
    // Glances are visual only. Apply after the pose filters so a strike or
    // step can assume its exact authored orientation on the very next frame.
    const free=onGround&&!reduced&&!riding&&!travelBlocked&&!dash&&!kata&&kataWindow<=0&&laserPose<=0;
    const look=free?glance*(1-THREE.MathUtils.smoothstep(speed,2,6)):0;
    head.rotation.y+=look*.47;
    head.rotation.x+=Math.abs(look)*.055;
    const take=atelier && root.userData.take;
    if(take)atelier.gesture(take,torso,head,arms,rig,legs);
    for(const limb of limbs)limb.update();
    // Hands gather during travel and recoil, then the lead palm opens into
    // contact. Pose follows simulation time, so pause cannot keep curling them.
    for(const [i,arm] of arms.entries()){
      const leadPalm=kata?.stage===0&&i===0;
      const target=riding ? .76 : leadPalm ? .08 : (kata||holdGuard) ? .86 : stepping ? .65 : moving ? .42 : .16;
      arm.grip=riding||reset||reduced?target:arm.grip+(target-arm.grip)*(1-Math.exp(-elapsed*(leadPalm?42:20)));
      poseHand(arm.fingers,take ? .228+.59*take.step.gather-(i ? .211*take.hand : .05*take.lean) : arm.grip);
    }
    capturePose(renderedPose);renderedReady=true;
    const targetLag=dash ? .85 : groundTravel ? pace*.28+momentum.brake*.18+flight.landing*.20 : moving ? pace*.28 : Math.max(0,-vy)*.018;
    coatLag+=(targetLag-coatLag)*(1-Math.exp(-elapsed*7));
    poseEyes(phase,kata||dash||laserPose>0?1:0,reduced?0:turn+look);
    const clothTurn=clothTurnFlow({time,yaw:root.rotation.y+torso.rotation.y,reduced:reduced||!flowingTravel||travelBlocked});
    scarfTail.rotation.y=-clothTurn*.12;
    scarfTail.rotation.x=reduced?0:coatLag*.6+Math.sin(phase*2.2)*.025;
    scarfTail.rotation.z=reduced?0:Math.sin(phase*1.8)*.035-turn*.09;
    tails.forEach((tail,i)=> {tail.rotation.y=-clothTurn*.18;tail.rotation.x=riding?1.12+(reduced?0:coatLag*.32):reduced?0:coatLag+Math.sin(phase*3.2+i*1.2)*(.015+pace*.02);tail.rotation.z=(i?1:-1)*(.035+(reduced?0:pace*.055))+clothTurn*.045;});

  }
  update();
  // Build a single-draw-call ghost from major surfaces, sharing the rig's geometries.
  // Call ghost.userData.capture() just before placing/reusing it to freeze the current pose.
  function silhouette(material) {
    // Sample the current bend directly. A static expanded copy would restore
    // straight sleeves in every ghost and multiply memory by the trail length.
    const parts=mainMeshes.map(m=>({source:m,points:m.geometry.attributes.position,index:m.geometry.index}));
    const count=parts.reduce((n,p)=>n+(p.index?.count??p.points.count),0),positions=new Float32Array(count*3);
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));
    const g=new THREE.Group(),draw=new THREE.Mesh(geo,material);g.add(draw);
    const inv=new THREE.Matrix4(),mat=new THREE.Matrix4(),v=new THREE.Vector3();
    function capture() {
      root.updateWorldMatrix(true,true);inv.copy(root.matrixWorld).invert();let offset=0;
      for(const {source,points,index} of parts){
        mat.multiplyMatrices(inv,source.matrixWorld);
        const length=index?.count??points.count;
        for(let i=0;i<length;i++){
          v.fromBufferAttribute(points,index?index.getX(i):i).applyMatrix4(mat);
          positions[offset++]=v.x;positions[offset++]=v.y;positions[offset++]=v.z;
        }
      }
      geo.attributes.position.needsUpdate=true;geo.computeBoundingSphere();
    }
    g.userData.capture=capture;g.userData.dispose=()=>geo.dispose();capture();return g;
  }
  return {root,update,silhouette,inspect:()=>{let visibleMeshes=0;root.traverseVisible(o=>{if(o.isMesh)visibleMeshes++;});return {name:root.name,height:2.085,articulatedJoints:legs.length*3+arms.length*3,outlineMeshes:inkMeshes.length,ghostSurfaces:mainMeshes.length,visibleMeshes};}};
}
