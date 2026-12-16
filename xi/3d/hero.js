import { articulatedFingers, croppedHair, sculptedFace, sculptedNose, sculptedPalm, taperedFinger, drapedCloth } from './raven-geometry.js';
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
export function createHero({ THREE, scene, flowingTravel = false }) {
  const TAU = Math.PI * 2, clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const ramp = createCelRamp(THREE);
  const toon = (color, emissive = '#000000') => createCelMaterial(THREE, { color, gradientMap: ramp, emissive, emissiveIntensity: .12, rim: true, softBands: true });
  const mats = {
    skin: toon('#75432e', '#1b0904'), lip: toon('#6f3540'), ink: new THREE.MeshBasicMaterial({ color: '#070811', side: THREE.BackSide }),
    suit: toon('#181c27'), coat: toon('#20202b'), lining: toon('#731f30'), hair: toon('#c8c1c9'), glove: toon('#24232c'), sole: toon('#57535c'), ivory: toon('#d2c8b8'), scarf: toon('#a3263c'),
    silver: toon('#b9c5d2'), gold: toon('#c4a16c'), rose: toon('#9b7c53'), eye: new THREE.MeshBasicMaterial({ color: '#ead6b4' }),
    black: new THREE.MeshBasicMaterial({ color: '#100e19' }), red: new THREE.MeshBasicMaterial({ color: '#ed4a61' }), cyan: new THREE.MeshBasicMaterial({ color: '#8ee9ed' }),
  };
  const root = new THREE.Group(); root.name = 'Raven Seldon · Vision Kid study'; scene?.add(root);
  const rig = new THREE.Group(); rig.name = 'articulated silhouette'; root.add(rig);
  const mainMeshes = [], inkMeshes = [];
  function mesh(parent, geometry, material, at = [0, 0, 0], scale = [1, 1, 1], outline = false, ghost = outline) {
    const m = new THREE.Mesh(geometry, material); m.position.set(...at); m.scale.set(...scale); parent.add(m);
    if (ghost) mainMeshes.push(m);
    if (outline) {
      const ink = new THREE.Mesh(geometry, mats.ink); ink.scale.setScalar(1.035); ink.userData.ink = true; m.add(ink); inkMeshes.push(ink);
    }
    return m;
  }
  const sphere = (r = 1) => new THREE.SphereGeometry(r, 16, 12);
  const smallSphere = () => new THREE.SphereGeometry(1, 10, 6);
  const tube = (points, radius, radial = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 12, radius, radial, false);
  // Ring profiles describe the garment's silhouette, rather than stacked boxes.
  function profile(rings, sides = 16) {
    const points = rings.map(([y, r]) => new THREE.Vector2(r, y));
    return new THREE.LatheGeometry(points, sides);
  }
  function panel(parent, points, material, depth = .018, outlined = false) {
    const shape = new THREE.Shape(); shape.moveTo(points[0][0], points[0][1]); for (const p of points.slice(1)) shape.lineTo(p[0], p[1]); shape.closePath();
    return mesh(parent, new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), material, [0, 0, 0], [1, 1, 1], outlined, outlined);
  }
  function group(parent, at, name) { const g = new THREE.Group(); g.position.set(...at); g.name = name; parent.add(g); return g; }
  function segment(parent, length, top, bottom, material, zScale = 1) {
    const g = profile([[-length,bottom*.65],[-length+.02,bottom*.95],[-length*.6,bottom*.35+top*.65],[-.065,top],[-.025,top*.9],[0,top*.7]],16);
    return mesh(parent, g, material, [0, 0, 0], [1, 1, zScale], true);
  }
  // Long-legged runner: planted sole at y=0, head/circlet at approximately 2.15 m.
  const pelvis = mesh(rig, profile([[-.08,.11],[0,.23],[.11,.22],[.16,.17]]), mats.suit, [0,.99,0], [1,1,.69], true);
  const legs = [-1, 1].map(side => {
    const thigh = group(rig, [side * .135, 1.04, 0], side < 0 ? 'left hip' : 'right hip');
    segment(thigh, .43, .126, .085, mats.suit, .92);
    const knee = group(thigh, [0, -.43, 0], 'knee'); segment(knee, .43, .087, .064, mats.suit, .94);
    const cap = mesh(knee, sphere(), mats.glove, [0, -.025, .062], [.076, .07, .019], false);
    const strip = mesh(thigh, new THREE.CylinderGeometry(.012, .012, .29, 5), mats.gold, [side * .113, -.19, .015]); strip.rotation.z = side * .015;
    mesh(knee, new THREE.CylinderGeometry(.011, .011, .23, 5), mats.gold, [side * .077, -.21, .017]);
    const ankle = group(knee, [0,-.43,0], 'ankle');
    mesh(ankle, profile([[-.04,.071],[.035,.078],[.16,.075]]), mats.glove, [0, 0, 0], [1,1,1.03], true);
    // A shaped running boot: low toe, bevelled white sole, raised heel and two straps.
    mesh(ankle, sphere(), mats.glove, [0,-.075,.067], [.105,.09,.18], true);
    mesh(ankle, sphere(), mats.sole, [0,-.135,.07], [.11,.032,.185]);
    mesh(ankle, new THREE.BoxGeometry(.17,.025,.05), mats.suit, [0,-.035,.12]);
    mesh(ankle, new THREE.BoxGeometry(.17,.025,.04), mats.suit, [0,.005,.065]);
    mesh(ankle, new THREE.BoxGeometry(.065,.025,.012), mats.gold, [0,-.07,.245]);
    return { thigh, knee, ankle, cap };
  });
  const torso = group(rig, [0, 1.19, 0], 'chest');
  mesh(torso, profile([[-.1,.19],[0,.175],[.2,.22],[.36,.26],[.43,.21],[.46,.1]]), mats.suit, [0,0,0], [1,1,.63], true);
  // Tailored open jacket, asymmetrical shoulders and lapels expose the underlying fitted suit.
  const jacket = mesh(torso, profile([[-.08,.205],[.02,.205],[.23,.255],[.39,.285],[.44,.205]]), mats.coat, [0,0,-.018], [1,1,.69], true);
  const opening = panel(torso, [[-.105,-.075],[.1,-.075],[.08,.35],[0,.425],[-.09,.35]], mats.suit);
  opening.position.z = .178;
  const leftLapel = panel(torso, [[-.22,.34],[-.12,.43],[-.015,.25],[-.13,.16]], mats.lining); leftLapel.position.z = .185;
  const rightLapel = panel(torso, [[.2,.35],[.1,.435],[.018,.26],[.105,.22]], mats.coat); rightLapel.position.z = .191;
  mesh(torso, new THREE.CylinderGeometry(.015,.015,.33,5), mats.gold, [-.035,.11,.196]).rotation.z = -.13;
  mesh(torso, new THREE.BoxGeometry(.16,.027,.022), mats.gold, [.125,.265,.185]).rotation.z = .14;
  // A raised half collar and a small original split-wheel emblem across the back.
  const collar = mesh(torso, new THREE.CylinderGeometry(.115,.19,.16,18,1,true,.55,TAU-1.1), mats.coat, [0,.455,-.015], [1,1,.9], true);
  const emblem = group(torso, [0,.24,-.21], 'split wheel emblem');
  for (const angle of [0, Math.PI]) {
    const arc = mesh(emblem, new THREE.TorusGeometry(.107,.011,5,20,Math.PI*.82), mats.gold); arc.rotation.z=angle+.12;
  }
  mesh(emblem,new THREE.BoxGeometry(.016,.22,.012),mats.red,[0,0,-.012]);
  // Original punk tailoring: asymmetrical silver studs, a draped shoulder chain,
  // and two short back seams. These join the existing per-joint detail batches.
  for (let stud = 0; stud < 3; stud++) {
    const pin = mesh(torso, new THREE.ConeGeometry(.018,.05,5), mats.silver, [-.19-stud*.035,.42-stud*.01,-.075]);
    pin.rotation.z = .35;
  }
  mesh(torso, tube([[-.23,.36,-.14],[-.2,.22,-.2],[-.1,.15,-.235],[.035,.2,-.225]],.009), mats.silver);
  for (const side of [-1,1]) mesh(torso, tube([[side*.18,.13,-.175],[side*.14,.02,-.175],[side*.135,-.06,-.16]],.007), mats.silver);
  // Belt and clasp read from both street camera and portrait view.
  const belt = mesh(rig, new THREE.CylinderGeometry(.208,.218,.055,20), mats.glove, [0,1.135,0], [1,1,.72]);
  mesh(rig,new THREE.BoxGeometry(.085,.065,.025),mats.gold,[0,1.135,.165]);
  mesh(rig,new THREE.BoxGeometry(.045,.033,.028),mats.suit,[0,1.135,.178]);
  // Two independently hinged coat tails. Curved volumetric panels make their side silhouette readable.
  const tails = [-1,1].map(side => {
    const hinge = group(rig,[side*.115,1.15,-.135],side<0?'left coat tail':'right coat tail');
    const rows=[[0,-.115,.15],[-.22,-.08,.23],[-.55,-.065,.24],[side<0?-.91:-.83,-.035,.17]].map(([y,a,b])=>[y,...[a*side,b*side].sort((a,b)=>a-b)]);
    const outer=mesh(hinge,drapedCloth(THREE,rows,{depth:.018,bend:-.055}),mats.coat,undefined,undefined,true);outer.rotation.y=side*.22;
    const lining=mesh(hinge,drapedCloth(THREE,rows,{depth:.006,bend:-.055}),mats.lining,[0,0,.008]);lining.rotation.y=side*.22;
    const stripe = mesh(hinge,new THREE.CylinderGeometry(.009,.009,side<0?.64:.53,5),mats.gold,[side*.145,side<0?-.36:-.3,.04]); stripe.rotation.z=side*-.1;
    return hinge;
  });
  // Ivory waist wrap and a tailored open coat carry the reference without armour plates.
  for(const side of [-1,1]) {
    const wrap=mesh(legs[side<0?0:1].thigh,drapedCloth(THREE,[[.065,-.08,.085],[-.12,-.075,.09],[-.31,-.055,.08],[side<0?-.49:-.44,-.025,.055]],{depth:.012,bend:.045,fold:.022}),mats.ivory,[0,0,.17],undefined,true);wrap.rotation.y=side*.12;
    const seam=mesh(torso,tube([[side*.15,.4,.14],[side*.23,.21,.15],[side*.19,-.07,.14]],.009),mats.gold);
  }
  // A scarf is cloth, not a light source; its two ends follow the same motion clock as the coat.
  const scarf=group(torso,[0,.47,-.04],'crimson scarf');
  mesh(scarf,new THREE.TorusGeometry(.137,.042,8,28),mats.scarf,[0,0,0],[1,1,.8],true).rotation.x=Math.PI/2;
  const scarfTail=group(scarf,[-.12,-.015,-.08],'scarf tail');
  const cloth=mesh(scarfTail,drapedCloth(THREE,[[0,-.07,.09],[-.16,-.23,.02],[-.4,-.3,-.04],[-.61,-.17,.025],[-.73,-.015,.05]],{depth:.012,bend:.025,fold:.024}),mats.scarf,undefined,undefined,true);cloth.rotation.x=.55;cloth.rotation.y=-.4;
  const arms = [-1,1].map(side => {
    const shoulder = group(torso,[side*.295,.38,0],side<0?'left shoulder':'right shoulder');
    segment(shoulder,.285,.092,.071,mats.coat,.95);
    mesh(shoulder,sphere(),mats.coat,[0,-.035,0],[.09,.075,.095],false);
    const elbow = group(shoulder,[0,-.285,0],'elbow');segment(elbow,.265,.075,.055,mats.suit,.95);
    mesh(elbow,new THREE.CylinderGeometry(.066,.066,.065,12),mats.glove,[0,-.235,0]);
    mesh(elbow,new THREE.CylinderGeometry(.067,.067,.016,12),mats.gold,[0,-.215,0]);
    const hand = group(elbow,[0,-.29,.005],'hand');
    mesh(hand,sculptedPalm(THREE),mats.skin,[0,0,0],[1,1,.64],true);
    mesh(hand,sphere(),mats.glove,[0,-.024,-.022],[.046,.052,.014]);
    const thumb=mesh(hand,taperedFinger(THREE,.067,.017),mats.skin,[-side*.038,-.015,.018]);thumb.rotation.set(-.45,0,-side*.65);
    const fingers=mesh(hand,articulatedFingers(THREE),mats.skin);fingers.name='articulated fingers';
    return {shoulder,elbow,hand,fingers,grip:0};
  });
  mesh(torso,new THREE.CylinderGeometry(.074,.083,.17,12),mats.skin,[0,.515,0],[1,1,.9],true);
  const head = group(torso,[0,.735,.008],'head');
  // Sculpted angular face: narrower jaw, cheekbones and brow rather than a sphere.
  const faceGeo=sculptedFace(THREE);
  mesh(head,faceGeo,mats.skin,[0,0,0],[1,1,.83],true);
  mesh(head,sculptedNose(THREE),mats.skin);
  const mouth=mesh(head,smallSphere(),mats.lip,[0,-.115,.105],[.045,.012,.015]);
  mesh(head,smallSphere(),mats.skin,[0,-.139,.089],[.046,.012,.014]);
  for(const side of [-1,1]) {
    const eye=panel(head,[[side*.026,.013],[side*.049,.028],[side*.081,.032],[side*.122,.019],[side*.091,.003],[side*.051,.002]],mats.eye,.002);eye.position.z=.136;eye.rotation.y=side*.22;
    mesh(head,smallSphere(),mats.black,[side*.073,.013,.15],[.013,.017,.004]);
    mesh(head,smallSphere(),mats.gold,[side*.073,.011,.155],[.008,.012,.003]);
    mesh(head,smallSphere(),mats.black,[side*.073,.012,.158],[.004,.009,.002]);
    mesh(head,smallSphere(),mats.eye,[side*.069,.018,.16],[.003,.004,.002]);
    const brow=panel(head,[[side*.027,.049],[side*.054,.062],[side*.085,.061],[side*.126,.049],[side*.12,.043],[side*.084,.052],[side*.052,.053]],mats.glove,.002);brow.position.z=.134;
    mesh(head,tube([[side*.029,.018,.15],[side*.052,.03,.151],[side*.083,.033,.149],[side*.122,.02,.137]],.0025,4),mats.black);
    mesh(head,sphere(),mats.skin,[side*.155,-.035,-.008],[.035,.059,.029]);
    const hoop=mesh(head,new THREE.TorusGeometry(.037,.007,6,16),mats.gold,[side*.163,-.095,.005]);hoop.rotation.y=side*.25;
  }
  // Silver moustache and a small open gold mark: Vision Kid, grown into a scholar.
  for(const side of [-1,1]) {
    mesh(head,tube([[0,-.091,.151],[side*.031,-.097,.151],[side*.054,-.094,.14],[side*.065,-.087,.133]],.0045,6),mats.hair);
  }
  const mark=mesh(head,new THREE.TorusGeometry(.027,.005,5,18,Math.PI*1.6),mats.gold,[0,.106,.135]);mark.rotation.z=.4;
  mesh(head,croppedHair(THREE),mats.hair,undefined,undefined,true);
  // Ben’s explicit correction: no locs or hanging locks. A close-cropped cap only.
  // Batch static face and garment details per joint. Their originals remain
  // hidden as transform sources for the silhouette capture, never as extra draws.
  const detailToon = createCelMaterial(THREE, { vertexColors: true, gradientMap: ramp, softBands: true });
  const detailBasic = new THREE.MeshBasicMaterial({ vertexColors: true });
  function batchDetails(parent) {
    const children = [...parent.children];
    for (const child of children) if (!child.isMesh) batchDetails(child);
    for (const kind of ['toon','basic']) {
      const selected = children.filter(m => m.isMesh && !m.children.length && !m.material.transparent && !m.geometry.morphAttributes.position?.length && (kind === 'toon' ? m.material.isMeshToonMaterial : m.material.isMeshBasicMaterial));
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
  batchDetails(rig);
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
  function update({ time=0, dt=0, speed=0, step=0, onGround=true, vy=0, dash=null, laserPose=0, lean=0, reduced=false, kata=null, kataWindow=0, travelBlocked=false, heading=null }={}) {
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
      arms[1].shoulder.rotation.set(.12,0,.42);arms[1].elbow.rotation.set(-.6,0,-.9);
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
    // Hands gather during travel and recoil, then the lead palm opens into
    // contact. Pose follows simulation time, so pause cannot keep curling them.
    for(const [i,arm] of arms.entries()){
      const leadPalm=kata?.stage===0&&i===0;
      const target=leadPalm ? .08 : (kata||holdGuard) ? .86 : stepping ? .65 : moving ? .42 : .16;
      arm.grip=reset||reduced?target:arm.grip+(target-arm.grip)*(1-Math.exp(-elapsed*(leadPalm?42:20)));
      arm.fingers.morphTargetInfluences[0]=arm.grip;
    }
    capturePose(renderedPose);renderedReady=true;
    const targetLag=dash ? .85 : groundTravel ? pace*.28+momentum.brake*.18+flight.landing*.20 : moving ? pace*.28 : Math.max(0,-vy)*.018;
    coatLag+=(targetLag-coatLag)*(1-Math.exp(-elapsed*7));
    const clothTurn=clothTurnFlow({time,yaw:root.rotation.y+torso.rotation.y,reduced:reduced||!flowingTravel||travelBlocked});
    scarfTail.rotation.y=-clothTurn*.12;
    scarfTail.rotation.x=reduced?0:coatLag*.6+Math.sin(phase*2.2)*.025;
    scarfTail.rotation.z=reduced?0:Math.sin(phase*1.8)*.035-turn*.09;
    tails.forEach((tail,i)=> {tail.rotation.y=-clothTurn*.18;tail.rotation.x=reduced?0:coatLag+Math.sin(phase*3.2+i*1.2)*(.015+pace*.02);tail.rotation.z=(i?1:-1)*(.035+(reduced?0:pace*.055))+clothTurn*.045;});

  }
  update();
  // Build a single-draw-call ghost from major surfaces, sharing the rig's geometries.
  // Call ghost.userData.capture() just before placing/reusing it to freeze the current pose.
  function silhouette(material) {
    const parts=mainMeshes.map(m=>({source:m,geometry:m.geometry.index?m.geometry.toNonIndexed():m.geometry}));
    const count=parts.reduce((n,p)=>n+p.geometry.attributes.position.count,0),positions=new Float32Array(count*3);
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));
    const g=new THREE.Group(),draw=new THREE.Mesh(geo,material);g.add(draw);
    const inv=new THREE.Matrix4(),mat=new THREE.Matrix4(),v=new THREE.Vector3();
    function capture() {
      root.updateWorldMatrix(true,true);inv.copy(root.matrixWorld).invert();let offset=0;
      for(const part of parts){mat.multiplyMatrices(inv,part.source.matrixWorld);const a=part.geometry.attributes.position;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(mat);positions[offset++]=v.x;positions[offset++]=v.y;positions[offset++]=v.z;}}
      geo.attributes.position.needsUpdate=true;geo.computeBoundingSphere();
    }
    g.userData.capture=capture;g.userData.dispose=()=>{geo.dispose();for(const p of parts)if(p.geometry!==p.source.geometry)p.geometry.dispose();};capture();return g;
  }
  return {root,update,silhouette,inspect:()=>{let visibleMeshes=0;root.traverseVisible(o=>{if(o.isMesh)visibleMeshes++;});return {name:root.name,height:2.15,articulatedJoints:legs.length*3+arms.length*3,outlineMeshes:inkMeshes.length,ghostSurfaces:mainMeshes.length,visibleMeshes};}};
}
