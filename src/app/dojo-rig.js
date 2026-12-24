import { handSurface,poseHand as poseDigits } from '../../xi/3d/hand-surface.js';
import { schools } from './dojo-roster.js';
import { RIVALS } from '../core/dojo.js';
import { createTurnFlow } from '../../xi/3d/motion-flow.js';
import * as THREE from '../../xi/vendor/three.min.js';
import { backWeave, jacketStitchGeometry, bootUpperDetailGeometry, createFoldedSashGeometry, createCoatFlex } from './dojo-tailoring.js';
import { createAnimeHead, poseDojoFace } from './dojo-character.js';
import { createDojoPalette, createDojoInk } from './dojo-materials.js';
import { createLimb, createTorso, bootGeometry, palmGeometry } from './dojo-anatomy.js';
import { createFootwork, createWeightShift, damp, smooth, strikePose, solveKnee, solveArm, readyPose, createDodgeFlow, strikeReturnArc, strikeTorsoReach, createStrideFlow, createClothFlow, strikeWeight, bootPivotOffset, kickChamber, contactLoad, fingerClosure, createStrikeArrival, contactSettle, parryDeflect, releaseWave } from './dojo-motion.js';

// Original dojo-only training rig. Shared city avatars and bout rules stay independent.
// Tailored anime training silhouettes with planted legs; animation uses bout time only.
export function createDojoFighter(scene, rival=false) {
  const root=new THREE.Group();root.name=rival?'Rival · training silhouette':'BEN.MD · Galactic Orca';scene.add(root);
  const material=(color,roughness=.82,metalness=.05)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  // Clothing receives the city edge light; skin keeps its own warmer values.
  const {cel}=createDojoPalette(),limbInk=createDojoInk();
  const clothColor=rival?'#592f4a':'#101d2b';
  const cloth=cel(clothColor,{edge:true,fabric:true}),pants=cel('#17212d',{edge:true,edgeStrength:.55,fabric:true}),skin=cel(rival?'#9c664c':'#80533e',{skin:true});
  const wrap=cel(rival?'#b79569':'#962f49'),trim=cel('#9d8e6b'),shoe=cel('#111923'),lining=cel(rival?'#8f5268':'#273a4b',{fabric:true}),glove=cel(rival?'#bda58a':'#cedcd5');
  const seam=material(rival?'#e267ae':'#80d6d4',.6,.2);seam.emissive.set(rival?'#8b245c':'#126a7a');seam.emissiveIntensity=.65;
  const contour=new THREE.MeshBasicMaterial({color:'#070d19',side:THREE.BackSide});
  function outline(o){const edge=new THREE.Mesh(o.geometry,contour);edge.scale.setScalar(1.022);edge.name='ink contour';o.add(edge);return o;}
  const sphere=new THREE.SphereGeometry(1,16,12),cylinder=new THREE.CylinderGeometry(1,1,1,12);
  function mesh(parent,g,m,at=[0,0,0],scale=[1,1,1]){const o=new THREE.Mesh(g,m);o.position.set(...at);o.scale.set(...scale);parent.add(o);return o;}
  function ellipsoid(parent,m,at,scale){return mesh(parent,sphere,m,at,scale);}
  function profile(parent,rings,m,at,scale=[1,1,1]){return mesh(parent,new THREE.LatheGeometry(rings.map(([y,r])=>new THREE.Vector2(r,y)),24),m,at,scale);}
  function group(parent,name){const g=new THREE.Group();g.name=name;parent.add(g);return g;}
  // Convex cloth and facial planes; original geometry, not imported character models.
  function panel(parent,points,m,depth=.008){
    const shape=new THREE.Shape();shape.moveTo(...points[0]);points.slice(1).forEach(p=>shape.lineTo(...p));shape.closePath();
    return mesh(parent,new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1,steps:1}),m);
  }
  function loft(parent,rings,m){
    const positions=[],indices=[],n=16;
    for(const [y,w,d,z=0,x=0] of rings)for(let i=0;i<n;i++){const t=i/n*Math.PI*2;positions.push(Math.sin(t)*w+x,y,Math.cos(t)*d+z);}
    for(let r=0;r<rings.length-1;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n,c=(r+1)*n+i,d=(r+1)*n+(i+1)%n;indices.push(a,b,d,a,d,c);}
    for(let i=1;i<n-1;i++){indices.push(0,i+1,i);const top=(rings.length-1)*n;indices.push(top,top+i,top+i+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return outline(mesh(parent,g,m));
  }
  const up=new THREE.Vector3(0,1,0),direction=new THREE.Vector3(),wristTurn=new THREE.Quaternion();
  const body=group(root,'body'),chest=group(body,'chest');
  const torsoSurface=createTorso(chest,{material:cloth,outline:limbInk});
  torsoSurface.bindPanel(jacketStitchGeometry(),cel(rival?'#a8807e':'#74888d'),'stitched jacket seams');
  const lapel=panel(chest,[[-.09,.53],[-.155,.43],[-.045,.18],[.045,-.035],[.074,.015],[-.014,.30]],lining);lapel.position.z=.148;
  const overlap=panel(chest,[[.10,.52],[.18,.44],[.08,.25],[-.015,.15],[-.05,.22]],cloth);overlap.position.z=.165;
  for(const y of [.10,.19,.28]){const frog=panel(chest,[[.075,y],[.14,y],[.145,y+.009],[.075,y+.009]],trim);frog.position.z=.151;}
  const lightSeam=panel(chest,[[.19,.42],[.205,.40],[.13,.20],[.12,.205]],seam,.002);lightSeam.position.z=.15;

  // One continuous asymmetric collar/shoulder sweep replaces the round armour
  // and projecting gold tabs. Graphic ivory is readable at gameplay scale.
  const armor=cel(rival?'#563b53':'#233340');
  const ivory=cel(rival?'#bd8e8d':'#cedcd5');
  const collar=loft(chest,[[.44,.137,.092],[.55,.122,.092],[.63,.108,.086]],cloth);
  collar.name='cutaway standing collar';collar.position.z=-.025;
  // Retain the high back while opening the throat below the jaw; ink shares this mesh.
  const collarVertices=collar.geometry.attributes.position;
  for(let i=0;i<collarVertices.count;i++)if(collarVertices.getY(i)>.62){
    const front=(collarVertices.getZ(i)/.086+1)/2;
    collarVertices.setY(i,collarVertices.getY(i)-.070*front);
  }
  collarVertices.needsUpdate=true;collar.geometry.computeVertexNormals();
  const mantlePoints=[
    [-.065,.58,.081],[-.12,.60,.081],[-.09,.47,.117],[-.145,.50,.117],
    [-.19,.40,.140],[-.25,.44,.116],[-.25,.375,.07],[-.30,.41,.065],
    [-.25,.375,-.04],[-.30,.41,-.04],[-.18,.42,-.12],[-.25,.46,-.10],
    [-.095,.48,-.104],[-.15,.52,-.096],[-.07,.57,-.085],[-.12,.60,-.08]
  ];
  const mantleGeometry=new THREE.BufferGeometry(),mantleIndices=[];
  for(let i=0;i<7;i++){const a=i*2;mantleIndices.push(a,a+1,a+2,a+1,a+3,a+2);}
  mantleGeometry.setAttribute('position',new THREE.Float32BufferAttribute(mantlePoints.flat(),3));mantleGeometry.setIndex(mantleIndices);mantleGeometry.computeVertexNormals();
  const mantle=cel(rival?'#bd8e8d':'#cedcd5',{side:THREE.DoubleSide});
  torsoSurface.bindPanel(mantleGeometry,mantle,'continuous ivory shoulder wrap');
  for(const side of [-1,1]){
    const dart=panel(chest,[[side*.21,.26],[side*.16,.20],[side*.14,.04],[side*.155,.10]],lining,.001);dart.position.z=.144;
  }
  torsoSurface.bindPanel(backWeave(),armor,'fitted back panel');
  torsoSurface.bindPanel(backWeave(true),seam,'shoulder piping');
  // The author's Orca is a garment constellation, not a rectangular image.
  // Its eye patch / dorsal fin stay recognizable when the fighter turns away.
  let authorComet=null;
  if(!rival){
    const crest=group(chest,'BEN.MD astral Orca crest');crest.position.set(0,.23,-.172);crest.rotation.y=Math.PI;
    const trace=[[-.18,.005],[-.12,.035],[-.06,.055],[-.025,.052],[.005,.115],[.035,.053],[.11,.035],[.16,.005],[.145,-.022],[.065,-.040],[.005,-.037],[-.032,-.080],[-.050,-.035],[-.115,-.016],[-.18,-.04],[-.15,0],[-.18,.005]];
    const ink=new THREE.LineBasicMaterial({color:'#a7eee0',transparent:true,opacity:.9});
    const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(trace.map(([x,y])=>new THREE.Vector3(x,y,0))),ink);crest.add(line);
    const eyePatch=mesh(crest,new THREE.SphereGeometry(1,8,6),ivory,[.078,.008,.004],[.025,.010,.005]);eyePatch.rotation.z=.25;
    const starPoints=trace.filter((_,i)=>[0,3,4,6,8,11,14].includes(i)).map(([x,y])=>new THREE.Vector3(x,y,.004));
    crest.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(starPoints),new THREE.PointsMaterial({color:'#ecfff7',size:.018,sizeAttenuation:true})));
    // A short red inlay recalls the front-page comet, away from attack markers.
    const cometPath=new THREE.CatmullRomCurve3([new THREE.Vector3(-.18,.45,-.15),new THREE.Vector3(-.07,.50,-.115),new THREE.Vector3(.08,.46,-.15),new THREE.Vector3(.19,.30,-.166)]);
    const cometLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints(cometPath.getPoints(20)),new THREE.LineBasicMaterial({color:'#9a354b'}));chest.add(cometLine);
    const cometLight=new THREE.MeshBasicMaterial({color:'#ff7186'});
    authorComet={path:cometPath,light:mesh(chest,new THREE.SphereGeometry(.012,8,6),cometLight)};
    authorComet.light.name='BEN.MD red comet inlay';
  }
  // Curved, folded fabric gives each coat a distinct silhouette instead of flat
  // rectangular flaps. The short rival jacket leaves more of the stance visible.
  // Lift the folded coat above the trouser value; no detached bright hem stripe.
  const fabric=cel(rival?'#663c55':'#243749',{edge:true,fabric:true,side:THREE.DoubleSide});
  function drape(side,length,back){
    const positions=[],indices=[],columns=7;
    const rows=[[0,.025,.205],[-length*.32,.035,.225],[-length*.73,.045,.25],[-length+.012,.065,.275],[-length,.065,.275]];
    for(let r=0;r<rows.length;r++){
      const [y,inner,outer]=rows[r],t=-y/length;
      for(let i=0;i<columns;i++){
        const u=i/(columns-1);
        // Two unequal folds fan from the belt instead of repeating a sine-wave
        // corrugation. The loose outer edge rolls inward at the cut hem.
        const fold=(Math.exp(-(((u-(.28+.08*t))/.17)**2))*.021
          -Math.exp(-(((u-.69)/.14)**2))*.012)*Math.sin(t*Math.PI);
        const cut=(back?.025:.05)*(u-.5)*t*t;
        const edgeRoll=.012*Math.pow(u,4)*t*t;
        positions.push(side*(inner+(outer-inner)*u-edgeRoll),y+cut,
          (back?-.14:.13)+(back?-1:1)*(.06*t+fold+.02*Math.sin(u*Math.PI)-edgeRoll));
      }
    }
    const g=new THREE.BufferGeometry();
    for(let r=0;r<rows.length-1;r++){
      for(let i=0;i<columns-1;i++){const a=r*columns+i,b=a+1,c=a+columns,d=c+1;indices.push(a,b,d,a,d,c);}
    }
    // Close the folded cloth with a six-millimetre lining and stitched edges.
    // Both surfaces share one material/draw; the hem is no longer paper thin.
    const count=positions.length/3,outer=back?-1:1;
    if(side===outer)for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
    const front=indices.slice();
    for(let i=0;i<count;i++)positions.push(positions[i*3],positions[i*3+1],positions[i*3+2]-outer*.006);
    for(let i=0;i<front.length;i+=3)indices.push(front[i]+count,front[i+2]+count,front[i+1]+count);
    const edges=new Map();
    for(let i=0;i<front.length;i+=3)for(const [a,b]of [[front[i],front[i+1]],[front[i+1],front[i+2]],[front[i+2],front[i]]]){
      const key=[Math.min(a,b),Math.max(a,b)].join(':');if(edges.has(key))edges.delete(key);else edges.set(key,[a,b]);
    }
    for(const [a,b]of edges.values())indices.push(b,a,a+count,b,a+count,b+count);
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
    // Hinge at the belt line, not the body's centre, so the top edge stays sewn
    // to the garment when the lower panel sweeps away from the bent legs.
    const beltZ=back?-.14:.13;g.translate(0,0,-beltZ);
    const hem=mesh(body,g,fabric,[0,0,beltZ]);hem.name=back?'trailing split hem':'front split hem';return {hem,cloth:createCoatFlex(g,length),bend:0,turn:0};
  }
  const hems=[];for(const side of [-1,1]){
    hems.push({...drape(side,rival?(side<0?.17:.13):(side<0?.30:.20),false),side,back:false});
    hems.push({...drape(side,rival?(side<0?.25:.22):(side<0?.44:.36),true),side,back:true});
  }
  profile(body,[[-.055,.228],[.055,.228]],wrap,[0,0,0],[1,1,.72]);
  const clasp=panel(body,[[.07,-.025],[.105,-.035],[.135,-.015],[.125,.028],[.085,.032]],trim,.008);clasp.position.z=.165;
  const sash=group(body,'sash');sash.position.set(-.14,0,.16);
  const sashCloth=createFoldedSashGeometry();
  mesh(sash,sashCloth.geometry,wrap).name='folded sash cloth';
  let sashBend=0,sashTurn=0;
  mesh(chest,cylinder,skin,[0,.565,0],[.068,.18,.068]);
  const head=createAnimeHead(chest,{cel,rival});head.position.set(0,.75,.008);head.scale.set(1.02,.97,1.00);

  const binding=cel(rival?'#c5ad89':'#657e8b',{edge:true,edgeStrength:.3});
  const bindingCurve=new THREE.CatmullRomCurve3(Array.from({length:65},(_,i)=>{
    const t=i/64,a=t*Math.PI*6;return new THREE.Vector3(Math.sin(a)*.053,-.033+t*.066,Math.cos(a)*.053);
  }));
  const bindingGeometry=new THREE.TubeGeometry(bindingCurve,48,.0028,5,false);
  const arms=[-1,1].map(side=>{
    const surface=createLimb(chest,{name:'continuous sleeve and forearm',upper:.31,lower:.30,outline:limbInk,materials:[cloth,skin],split:rival?.24:side<0?.43:.30,
      folds:[{at:.16,spread:.07,amount:.014,angle:side*.9,slant:.06},{at:.29,spread:.045,amount:-.008,angle:-side*.7,slant:-.04}],
      rings:[[0,.085,.080],[.10,.097,.083,2.4],[.24,.085,.072,2.4],[.30,.074,.065,2.5],[.36,.067,.059,2.2],[.43,.056,.052],[.49,.051,.052],[.56,.057,.057],[.66,.064,.052,2.2],[.81,.049,.041],[1,.037,.036]]});
    const cuff=group(chest,'woven bracer'),fist=group(chest,'wrapped fist');fist.scale.setScalar(.92);
    profile(cuff,[[-.055,.044],[-.035,.050],[.035,.052],[.055,.046]],armor,[0,0,0]);
    profile(cuff,[[-.042,.051],[-.034,.051]],trim,[0,0,0]);
    profile(cuff,[[.029,.054],[.038,.054]],seam,[0,0,0]);
    mesh(cuff,bindingGeometry,binding).name='raised bracer binding';
    mesh(fist,palmGeometry(),glove);
    const digits=mesh(fist,handSurface(THREE,side),skin);
    digits.name='articulated digits';
    const fingers=[];
    for(let i=0;i<4;i++){
      const finger=group(fist,'finger hinge'),length=[.061,.072,.067,.052][i];
      finger.position.set(side*[.033,.0105,-.0115,-.032][i],[.044,.046,.044,.04][i],-.002);
      const tip=group(finger,'distal finger hinge');tip.position.y=length*.54;
      fingers.push({base:finger,tip});
    }
    const thumb=group(fist,'opposed thumb hinge');thumb.position.set(side*.043,-.012,.025);
    const thumbTip=group(thumb,'distal thumb hinge');thumbTip.position.y=.029;
    return {side,surface,cuff,fist,digits,fingers,thumb,thumbTip,open:0,wristBrace:0,reach:0,coil:0,returning:0,tail:0,style:0};
  });
  profile(body,[[-.12,.19],[0,.21],[.06,.19]],pants,[0,-.065,0],[1,1,.8]);
  const boot=bootGeometry(),outsole=bootGeometry(true),bootDetail=bootUpperDetailGeometry();
  const bootThread=cel(rival?'#84757d':'#62717a');
  const legs=[-1,1].map(side=>({side,
    // Room through the thigh, then a fitted calf: a clothing silhouette rather
    // than a uniformly tight leg. Ivory ankle wraps reveal each planted step
    // against the floor at phone scale, using the existing skinned surface.
    surface:createLimb(root,{name:'continuous tailored trouser',upper:.49,lower:.49,outline:limbInk,materials:[pants,glove],split:.9,
      folds:[{at:.24,spread:.10,amount:.020,angle:side*.7,slant:.07},
        {at:.39,spread:.055,amount:-.012,angle:-side*.6,slant:-.045},
        {at:.57,spread:.055,amount:.015,angle:side*.9,slant:.045},
        {at:.72,spread:.07,amount:.010,angle:Math.PI-side*.5,slant:-.035}],
      rings:[[0,.125,.120],[.12,.158,.132,2.6],[.20,.154,.128,2.6],[.27,.143,.119,2.6],
        [.34,.130,.109,2.4],[.39,.117,.101,2.2],[.44,.103,.094],[.49,.092,.087],
        [.56,.091,.084],[.61,.091,.082,2.3],[.66,.088,.079,2.5],[.73,.077,.071,2.5],
        [.80,.063,.061,2.5],[.91,.056,.055,2.2],[1,.052,.050]]}),
    foot:mesh(root,boot,shoe),sole:mesh(root,outsole,lining)
  }));
  legs.forEach(leg=>{
    leg.foot.name='training boot';leg.sole.name='contact-sole';leg.foot.rotation.order=leg.sole.rotation.order='YXZ';
    mesh(leg.foot,bootDetail,bootThread).name='stitched and laced boot upper';
  });
  const strikeArrival=createStrikeArrival(),turnFlow=createTurnFlow(),footwork=createFootwork(),weightShift=createWeightShift(),dodgeFlow=createDodgeFlow(),strideFlow=createStrideFlow(),clothFlow=createClothFlow();
  const wristBendAxis=new THREE.Vector3(1,0,0);
  let smileBlend=0,dodgeSupport=0,guardTurn=0;
  const grin=head.getObjectByName('SDZ grin'),quietMouth=head.getObjectByName('quiet mouth'),lowerLip=head.getObjectByName('lower lip plane');
  let headYaw=0,headPitch=.10,headRoll=0,eyeImpact=0;
  let previousTime=null,hipLoad=0,counterBlend=0,counterReadyBlend=0,releaseGather=0,releaseBurst=0,guardBlend=0,evadeSideBlend=0,evadeForwardBlend=0,evadeUpperBlend=0,hurtBlend=0,movingBlend=0,extensionBlend=0,pelvisBlend=0,torsoBlend=0,returnBlend=0,coilBlend=0,kickBlend=0,chamberBlend=0,sashTilt=.12,poseHand=-1,turnSign=1;
  let opponent=0;
  function dress(round){
    const dyes=schools[round-1];
    opponent=round;root.name=RIVALS[round-1];
    head.userData.dress(round,dyes);
    for(const m of [cloth,fabric,armor])m.color.set(dyes.coat);
    for(const m of [mantle,ivory,binding,wrap])m.color.set(dyes.binding);
    lining.color.set(dyes.lining);skin.color.set(dyes.skin);pants.color.set(dyes.pants);
    seam.color.set(dyes.accent);seam.emissive.set(dyes.accent);
    framing[0].size=round===2?.38:.31;
  }
  function update({time=0,round=1,speed=0,reduced=false,quiet=reduced,kata=null,dash=null,contact=null,guard=false,hurt=false,laugh=false,counterReady=false,release=0}){
    if(rival&&round!==opponent)dress(round);
    const dt=previousTime===null?0:Math.max(0,Math.min(.1,time-previousTime));
    const reset=previousTime===null||time<previousTime;previousTime=time;
    const blend=(v,target,rate=24)=>reset||reduced?target:damp(v,target,dt,rate);
    guardBlend=blend(guardBlend,guard?1:0,38);
    smileBlend=blend(smileBlend,laugh?1:0,20);
    grin.visible=smileBlend>.05;grin.scale.y=Math.max(.05,smileBlend);
    quietMouth.visible=lowerLip.visible=!grin.visible;
    const turn=turnFlow({time,yaw:root.rotation.y,reduced})*(!kata&&!dash&&!hurt?1-guardBlend:0);
    const evade=dodgeFlow({time,dash,heading:root.rotation.y,reduced});
    // A legal counter takes over the landing progressively. Carry the stored evade
    // direction through the ribs while the new support/strike brings the hips home.
    // Uncoil during the wind-up, so a dodge feeds the next strike before contact.
    // The leg load still releases more slowly than the ribs and hands.
    const counterTarget=kata&&!dash?smooth(kata.elapsed/Math.max(.001,kata.windup)):0;
    counterBlend=blend(counterBlend,counterTarget,36);
    const carry=1-counterBlend*.85,hipCarry=1-counterBlend*.25,dodgeBlend=evade.amount*carry;
    // The stopping load holds the hips over the stance before they rise. The
    // counter progressively takes this load, preserving the handoff into a hit.
    const stoppingLoad=Math.min(1.1,evade.amount+evade.brake*.45);
    hipLoad=blend(hipLoad,stoppingLoad*hipCarry,dash?44:16);
    // Hips load first; shoulders follow and finish settling after the landing.
    const evadeRate=dash?28:19;
    evadeSideBlend=blend(evadeSideBlend,evade.side*carry,evadeRate);
    evadeForwardBlend=blend(evadeForwardBlend,evade.forward*carry,evadeRate);
    evadeUpperBlend=blend(evadeUpperBlend,dodgeBlend,evadeRate);
    hurtBlend=blend(hurtBlend,hurt?1:0,28);movingBlend=blend(movingBlend,Math.min(1,speed/3),15);
    const moving=movingBlend,cycle=time*9;
    const breath=quiet?0:Math.sin(time*2.2)*.008;
    const dodge=!!dash;
    const feet=footwork({time,x:root.position.x,z:root.position.z,heading:root.rotation.y,scale:root.scale.x,reduced,dodge,toeAngles:[-.08,rival?.48:.62]});
    const c=Math.cos(root.rotation.y),s=Math.sin(root.rotation.y),scale=root.scale.x;
    const localFeet=feet.map(foot=>{const dx=(foot.x-root.position.x)/scale,dz=(foot.z-root.position.z)/scale;return{...foot,x:dx*c-dz*s,z:dx*s+dz*c};});
    const balance=weightShift({time,x:root.position.x,z:root.position.z,heading:root.rotation.y,feet:localFeet,reduced});
    // Transfer the dodge load between real contacts. Flight unloads a foot;
    // when both are down, favour the foot on the evasion side. Smooth the
    // transfer so the pelvis never switches sides on a single contact frame.
    const contactLoads=localFeet.map(f=>f.planted?1:1-smooth(Math.min(f.swing,1-f.swing)/.22));
    const scores=localFeet.map((f,i)=>contactLoads[i]*(1+Math.max(-.65,Math.min(.65,(f.x*evade.side+f.z*evade.forward)*2))));
    const support=(scores[1]-scores[0])/Math.max(.001,scores[0]+scores[1]);
    dodgeSupport=blend(dodgeSupport,support*hipLoad,14);
    const ready=readyPose(time,{guard:guardBlend,moving,reduced:quiet,rival});
    const stride=strideFlow({time,feet:localFeet.map(f=>({...f,y:f.y/scale})),moving,reduced});
    // The counter releases the hands and ribs before it rises out of the legs.
    // Keeping the landing load in the pelvis avoids an upright snap into a punch.
    const hip=.885-hipLoad*.095+breath-balance.drop-guardBlend*.025;
    let extension=0,coil=0,kick=0;
    if(kata){const pose=strikePose(kata);coil=pose.coil;extension=pose.reach;
      if(kata.stage===2){kick=extension;extension*=.25;}
    }
    // Contact and recovery already ease between authored keys. Track them once
    // so contact does not smear. Blend the incoming wind-up and interruptions
    // to preserve continuity when punches change hands; pause freezes both.
    const committed=kata&&kata.elapsed>=kata.windup;
    const arrival=strikeArrival({time,kata,reduced,pose:{pelvis:pelvisBlend,extension:extensionBlend,
      torso:torsoBlend,coil:coilBlend,kick:kickBlend,
      left:arms[0].reach,right:arms[1].reach,leftCoil:arms[0].coil,rightCoil:arms[1].coil}});
    const keyframe=(value,target,rate,key)=>committed&&(reset||reduced||dt>0)
      ?arrival.from&&key?arrival.from[key]+(target-arrival.from[key])*arrival.amount:target
      :blend(value,target,rate);
    pelvisBlend=evade.amount>.01?blend(pelvisBlend,strikeWeight(kata),38):keyframe(pelvisBlend,strikeWeight(kata),55,'pelvis');
    extensionBlend=keyframe(extensionBlend,extension,extension>extensionBlend?65:23,'extension');
    // Pelvis drive begins first; the ribs and hand follow, then unwind.
    // Faster settling while moving prevents the planted strike pose dragging a step.
    const torsoTarget=reduced||kata?.stage===2?extension:strikeTorsoReach(kata);
    torsoBlend=keyframe(torsoBlend,torsoTarget,torsoTarget>torsoBlend?42:22+moving*10,'torso');
    returnBlend=blend(returnBlend,reduced?0:strikeReturnArc(kata),32);
    const torso=torsoBlend*(1-dodgeBlend*.85)*(1-guardBlend*.35);
    const drive=pelvisBlend*(1-dodgeBlend*.85)*(1-guardBlend*.35);
    const returning=returnBlend*(1-dodgeBlend)*(1-guardBlend);
    coilBlend=keyframe(coilBlend,coil,30,'coil');kickBlend=keyframe(kickBlend,kick,45,'kick');
    // Follow the continuous chamber keys exactly; an interrupted kick lands softly.
    chamberBlend=kata&&(reset||reduced||dt>0)?(reduced?0:kickChamber(kata)):blend(chamberBlend,0,16);
    const chamber=chamberBlend*(1-dodgeBlend)*(1-guardBlend);
    // Keep the soles planted while the knees and ribs accept contact. A counter
    // progressively takes ownership of the torso instead of stacking a recoil
    // on top of its forward drive. Cloth follows the same load with its own lag.
    const absorption=contactLoad(time,contact,reduced)*(1-counterBlend*.8)*(1-dodgeBlend*.7);
    const deflect=parryDeflect(time,contact,reduced)*(1-counterBlend*.85)*(1-dodgeBlend*.7);
    const brace=contact?.kind==='guard'&&!contact?.perfect?absorption:0;
    const recoil=contact?.perfect?absorption*.35:absorption;
    const settling=contactSettle(time,contact,reduced)*(1-counterBlend*.8)*(1-dodgeBlend*.7);
    counterReadyBlend=blend(counterReadyBlend,counterReady&&!kata&&!dash&&!hurt&&!(release>0)?1:0,26);
    const wave=releaseWave(release,reduced);
    releaseGather=blend(releaseGather,wave.gather,42);
    releaseBurst=blend(releaseBurst,wave.burst,38);
    const releaseScale=1-dodgeBlend*.8;
    const gather=releaseGather*releaseScale,burst=releaseBurst*releaseScale;

    extension=extensionBlend*(1-dodgeBlend*.85);coil=coilBlend*(1-dodgeBlend*.85);kick=kickBlend*(1-dodgeBlend*.85);
    if(reset)poseHand=-1;if(kata)poseHand=kata.hand===1?1:-1;
    const striking=poseHand;turnSign=blend(turnSign,-striking,6);
    const sign=turnSign,travel=(1-extension)*(1-dodgeBlend)*(1-guardBlend*.85)*(1-burst*.9);
    // Positive local yaw carries the left shoulder (+Z) into the target.
    // Keep the established hip turn for the roundhouse and its planted pivot.
    const punch=1-smooth(kick*2+chamber);
    const hipTurn=drive*(.40*punch-.27);
    const shoulderTurn=torso*(.49*punch-.38);
    body.position.set(balance.x+ready.shift-.05*drive*sign+kick*.045+evade.side*hipCarry*.08,hip-drive*.055*(1-hipLoad*.85)-chamber*.025-recoil*.042-settling*.028-deflect*.020-counterReadyBlend*.022-gather*.065-burst*.055,balance.z+drive*.16-coil*.055+evade.forward*hipCarry*.055-recoil*.055-settling*.012-gather*.04+burst*.10);
    body.rotation.y=(balance.twist+ready.turn+stride.twist*travel*.45+(coil*.20+hipTurn)*sign+deflect*.22+counterReadyBlend*.08)*(1-burst*.75);
    // The hips stay higher, move over the loaded leg, and hinge forward.
    body.position.x+=Math.cos(body.rotation.y)*dodgeSupport*.075;
    body.position.z-=Math.sin(body.rotation.y)*dodgeSupport*.075;
    chest.rotation.set(.10+balance.pitch+hipLoad*.32+torso*(.07+.08*punch)+evadeUpperBlend*.10+evadeForwardBlend*.08+Math.abs(evadeForwardBlend)*.08-hurtBlend*.24-kick*.16-chamber*.035-recoil*.085+settling*.025+gather*.10+burst*.11,((rival?.16:-.20)*(1-torso*.7)+(coil*.30+shoulderTurn)*sign-balance.twist*.6-stride.twist*travel+deflect*.32+counterReadyBlend*.12*(1-guardBlend*.6))*(1-burst*.85),balance.roll-evadeSideBlend*.24+ready.shift*.7);
    // Ribs trail a change of direction; the gaze counters below. The planted
    // feet and authored strike/guard/evade targets keep their existing ownership.
    guardTurn=blend(guardTurn,guard?.32:0,20);
    chest.rotation.y+=turn*.075+guardTurn;chest.rotation.z-=turn*.025;
    sashTilt=blend(sashTilt,.12+moving*Math.sin(cycle-.6)*.12+extension*.35+balance.pitch*.8+burst*.45,10);
    sash.rotation.x=reduced?.12:sashTilt;sash.rotation.z=reduced?0:-balance.roll*.6;
    const clothPose=clothFlow({time,pitch:balance.pitch*.45+extension*.12+evadeUpperBlend*.10+moving*.035+absorption*.08+burst*.18,turn:-chest.rotation.y*.22,roll:-balance.roll*.3,reduced});
    // The tail trails the existing cloth load, accepting impacts without
    // swinging the attachment point or adding a clock that continues on pause.
    sashBend=blend(sashBend,reduced?0:clothPose.pitch*1.4+absorption*.28+burst*.32,12);
    sashTurn=blend(sashTurn,reduced?0:clothPose.turn*1.8,10);
    sashCloth.pose(sashBend,sashTurn);
    for(const drape of hems){
      const {hem,cloth,side,back}=drape;
      const legFollow=(side<0?stride.right:stride.left)*travel;
      const pitch=clothPose.pitch+(reduced?0:side*moving*Math.sin(cycle-.65)*.018-legFollow*.45+(back?hipLoad*.60+burst*.38:0));
      // Short front panels clear the stepping knee first; longer rear panels
      // follow the hips and take a little longer to fall after a dodge. Lift
      // promptly for clearance, but ease the release instead of hinging every
      // piece as one rigid skirt. The belt anchor and simulation clock stay fixed.
      const previousPitch=hem.rotation.x,previousTurn=hem.rotation.y;
      const lift=back&&pitch>hem.rotation.x;
      hem.rotation.x=blend(hem.rotation.x,pitch,lift?42:back?12:24);
      hem.rotation.y=blend(hem.rotation.y,clothPose.turn,back?10:22);
      hem.rotation.z=blend(hem.rotation.z,clothPose.roll,back?13:25);
      // Sample the mean panel angle across this frame so slow displays do not
      // receive a larger cloth impulse simply because each update spans longer.
      const lagPitch=pitch-(previousPitch+hem.rotation.x)*.5;
      const lagTurn=clothPose.turn-(previousTurn+hem.rotation.y)*.5;
      drape.bend=blend(drape.bend,reduced||reset?0:lagPitch*2.5,back?12:20);
      drape.turn=blend(drape.turn,reduced||reset?0:lagTurn*3,back?10:18);
      cloth.pose(drape.bend,drape.turn);
    }
    if(authorComet)authorComet.path.getPointAt(quiet?.35:(time*.16)%1,authorComet.light.position);
    // A small, load-driven lift keeps the jaw clear of the raised collar without
    // changing the forward-balanced torso or adding a separate animation clock.
    head.position.y=.75+hipLoad*.020;
    // Gaze settles just behind the ribs; damage gives a small delayed neck
    // recoil while a guarded contact keeps the chin tucked. Pause uses dt=0.
    const neckLoad=contact?.kind==='hit'?contactLoad(time-.018,contact,reduced):0;
    headYaw=blend(headYaw,-chest.rotation.y*.7-body.rotation.y*.6,34);
    headPitch=blend(headPitch,.10-hipLoad*.20+torso*.045+Math.max(0,coil)*.035-balance.pitch*.45-evadeForwardBlend*.045-Math.abs(evadeForwardBlend)*.05+recoil*.055-neckLoad*.14-burst*.04,30);
    headRoll=blend(headRoll,-balance.roll*.35+evadeSideBlend*.065,32);
    head.rotation.set(headPitch,headYaw,headRoll);
    eyeImpact=blend(eyeImpact,contact?.kind==='hit'?absorption:0,42);
    poseDojoFace(head,{focus:Math.max(guardBlend,extensionBlend*.8,Math.max(0,coilBlend)*.6,counterReadyBlend*.75,deflect*.9,burst),hurt:hurtBlend,laugh:smileBlend,gaze:reduced?0:-headYaw*2,impact:reduced?0:eyeImpact});
    for(const arm of arms){const side=arm.side,lead=side===-1,attacking=side===striking;
      // Each hand finishes its own recovery when the next punch changes sides.
      // Sharing one extension value made alternating punches swap arms abruptly.
      arm.reach=attacking?keyframe(arm.reach,extension,23,lead?'left':'right'):blend(arm.reach,0,guardBlend>.5?38:23);
      arm.coil=attacking?keyframe(arm.coil,coil,30,lead?'leftCoil':'rightCoil'):blend(arm.coil,0,30);
      arm.returning=blend(arm.returning,attacking?returning:4*arm.reach*(1-arm.reach)*.35,28);
      if(reset)arm.style=0;if(attacking&&kata)arm.style=kata.stage;
      const reach=arm.reach,wind=arm.coil,arc=arm.returning;
      const scapula=reach*.048-wind*.016;
      const start=[side*(.274-reach*.018),(lead?.366:.397)+ready.shoulder*(lead?1:.65)+reach*.026,scapula];
      const e=[side*(lead?.28:.26),(lead?.15:.23)+guardBlend*.12,lead?.27:.12];
      const hand=[side*((lead?.16:.13)-guardBlend*.025),(lead?.425:.55)+guardBlend*(lead?.096:.07)+(lead?ready.lead:ready.rear),(lead?.46:.20)+guardBlend*(lead?.065:.018)];
      // Velvet measures the cut with a high lead. The Evening opens low
      // before the sweep. Fade to the shared IK targets during commitment.
      const stance=(1-Math.min(1,Math.abs(wind)+reach+kick+chamber))*(1-hurtBlend);
      if(opponent===2){hand[1]+=stance*(lead?.112:-.064);hand[2]+=stance*(lead?.055:.035);}
      if(opponent===3){hand[1]-=stance*(lead?.143:.056);hand[0]+=side*.10*stance;e[0]+=side*.065*stance;}
      e[0]-=.14*wind*side;e[2]-=.18*wind;hand[2]-=.22*wind;e[1]+=.18*reach;e[2]+=.24*reach;hand[0]*=1-reach;hand[1]+=.06*reach;hand[2]+=(lead?.32:.43)*reach;
      if(!attacking){hand[1]+=.14*extension*(1-reach);hand[2]-=.03*extension*(1-reach);e[0]-=side*.07*extension*(1-reach);}
      if(arm.style===1){hand[0]+=(-side*.03-hand[0])*reach;hand[2]-=.25*reach;e[0]-=side*.12*reach;e[2]+=.17*reach;}
      // Bring the raised wrist onto the opponent’s centreline before the
      // existing two-bone solver caps reach. The elbow still has room to bend.
      hand[0]+=side*(rival?.11:.065)*reach*punch;
      hand[1]+=(lead?.23:.055)*reach*punch;
      hand[2]+=(arm.style===1?.22:.035)*reach*punch;
      hand[0]-=side*arc*.035;hand[1]+=arc*.075;hand[2]-=arc*.045;e[0]-=side*arc*.035;e[1]-=arc*.035;
      // Carry the guard forward with the loaded ribs, rather than folding both
      // hands back above a seated pelvis. Existing evade/counter envelopes own
      // the transition so this releases into the strike without another timer.
      hand[1]+=dodgeBlend*.07;hand[2]+=dodgeBlend*(lead?.045:.02);
      e[2]+=dodgeBlend*.045;e[0]-=side*dodgeBlend*.035;
      // Early guard folds the elbows into the ribs; perfect guard sweeps the
      // lead forearm outward in a clean deflection while the rear hand chambers.
      hand[2]-=brace*.055;hand[1]+=brace*.022;e[2]-=brace*.035;
      if(lead){hand[0]-=deflect*.18;hand[1]+=deflect*.08;hand[2]+=deflect*.09;e[0]-=deflect*.08;}
      else{hand[2]-=deflect*.08;hand[1]-=deflect*.04;e[2]-=deflect*.06;}
      if(lead){hand[1]+=counterReadyBlend*.035;hand[2]+=counterReadyBlend*.045;}
      else{hand[2]-=counterReadyBlend*.035;}
      // Stillpoint Release: brief inward gather, then double-palm forward push.
      hand[2]-=gather*.14;e[2]-=gather*.12;
      hand[0]+=side*burst*.14;hand[1]+=burst*.07;hand[2]+=burst*.34;e[0]+=side*burst*.10;e[2]+=burst*.18;
      const strideReach=(lead?stride.left:stride.right)*travel;
      hand[2]+=strideReach;hand[1]+=(lead?stride.leftLift:stride.rightLift)*travel;
      const strideElbow=(lead?stride.leftElbow:stride.rightElbow)*travel;
      e[2]+=strideElbow*.65;start[2]-=strideElbow*.22;
      const openTarget=Math.min(1,Math.max((lead?(rival?.45:.95):.06)*(1-guardBlend*.75)*(1-reach)*(1-Math.max(0,wind))*(1-dodgeBlend*.55)*(1-brace*.65),lead?deflect*.95:0,burst*.95));
      arm.open=blend(arm.open,openTarget,34);
      poseDigits(arm.digits,1-arm.open);
      for(const [i,finger] of arm.fingers.entries()){
        const pose=fingerClosure(arm.open,i);
        finger.base.rotation.x=pose.base;finger.base.rotation.z=pose.spread;
        finger.tip.rotation.x=pose.tip;
      }
      arm.thumb.rotation.set(.45+(1-arm.open)*.35,0,side*(.85-arm.open*.65));
      arm.thumbTip.rotation.set(.35+(1-arm.open)*.35,0,side*.10);
      // Establish the existing contact target before articulating the shoulder.
      // The striking shoulder rolls through; the opposite side draws back.
      // Re-solving to the same hand keeps the contact point and timing intact.
      const target=solveArm(start,hand,e).hand;
      // The shoulder finishes settling just after the returning hand, using
      // the same authored recovery curve as the ribs, never another timer.
      arm.tail=attacking?Math.max(0,torso-extension):blend(arm.tail,0,28);
      const shoulderTail=arm.tail;
      start[1]-=reach*.04+shoulderTail*.014;
      start[2]+=reach*.042+shoulderTail*.09-(attacking?0:extension*(1-reach)*.028);
      torsoSurface.update(side,start[1]-(lead?.366:.397),start[2]);
      const solved=solveArm(start,target,e);e.splice(0,3,...solved.elbow);hand.splice(0,3,...solved.hand);
      arm.surface.update(start,e,hand);arm.fist.position.set(...hand);direction.set(hand[0]-e[0],hand[1]-e[1],hand[2]-e[2]).normalize();arm.fist.quaternion.setFromUnitVectors(up,direction);
      arm.wristBrace=blend(arm.wristBrace,reduced?0:brace,42);
      // Pronate into contact; unwind along the return arc while the elbow folds.
      wristTurn.setFromAxisAngle(up,side*(.18+reach*.85-arc*.16+arm.wristBrace*.10));arm.fist.quaternion.multiply(wristTurn);
      // Let the wrist unfold along the authored recoil arc. At contact arc=0,
      // so the striking plane and every authoritative target remain unchanged.
      wristTurn.setFromAxisAngle(wristBendAxis,arc*.20*arm.open);
      arm.fist.quaternion.multiply(wristTurn);arm.cuff.quaternion.copy(arm.fist.quaternion);arm.cuff.position.set(e[0]*.15+hand[0]*.85,e[1]*.15+hand[1]*.85,e[2]*.15+hand[2]*.85);
    }
    for(const [index,leg] of legs.entries()){const side=leg.side,foot=feet[index];
      const dx=(foot.x-root.position.x)/scale,footZ=(foot.z-root.position.z)/scale;
      const pivot=side===1?drive*(striking===1?1:.35):0;
      const roll=-kick*.45*(side<0?1:0)+pivot*.20+(foot.planted?0:Math.sin(foot.swing*Math.PI*2)*Math.sin(foot.swing*Math.PI)*.18);
      const baseYaw=foot.heading-root.rotation.y,yaw=baseYaw-pivot*.35;
      const offset=bootPivotOffset(baseYaw,yaw,roll),planted=foot.planted&&!(side<0&&Math.max(kick,chamber)>.01);
      const fx=dx*c-footZ*s+(planted?offset.x:0),fz=dx*s+footZ*c+(side<0?kick*.72-chamber*.08:0)+(planted?offset.z:0);
      const fy=foot.y/scale+(side<0?kick*.48+chamber*.26:0)+offset.y;
      const hz=body.position.z-Math.sin(body.rotation.y)*side*.15+(side<0?kick*.05:0),hy=body.position.y-.04+side*dodgeSupport*.018,hx=body.position.x+Math.cos(body.rotation.y)*side*.15;
      // The ankle and skin follow the boot pivot; its planted toe remains anchored.
      const kneeYaw=body.rotation.y+Math.atan2(Math.sin(yaw-body.rotation.y),Math.cos(yaw-body.rotation.y))*.75;
      const knee=solveKnee([hx,hy,hz],[fx,fy,fz],.49,[Math.sin(kneeYaw),0,Math.cos(kneeYaw)]);
      leg.surface.update([hx,hy,hz],knee,[fx,fy,fz]);
      leg.foot.position.set(fx,fy+.004,fz+.02);leg.sole.position.set(fx,fy,fz+.02);
      leg.foot.rotation.set(roll,yaw,0);leg.sole.rotation.copy(leg.foot.rotation);
    }
  }
  // Small reusable envelopes cover the moving anatomy and cloth. These are
  // camera inputs only: no visible helpers, extra geometry or GPU work.
  const framing=[
    {node:head,offset:new THREE.Vector3(0,.035,0),size:.31},
    {node:chest,offset:new THREE.Vector3(0,.30,0),size:.36},
    {node:body,offset:new THREE.Vector3(0,-.10,0),size:.46},
    ...arms.flatMap(arm=>[
      {node:arm.surface.mesh.skeleton.bones[0],size:.115},
      {node:arm.surface.mesh.skeleton.bones[1],size:.095},
      {node:arm.fist,size:.14}]),
    ...legs.flatMap(leg=>[
      {node:leg.surface.mesh.skeleton.bones[1],size:.12},
      {node:leg.foot,offset:new THREE.Vector3(0,.025,.04),size:.23}])
  ].map(p=>({...p,center:new THREE.Vector3(),radius:0}));
  const worldScale=new THREE.Vector3();
  function framingEnvelopes(){
    root.updateMatrixWorld(true);root.getWorldScale(worldScale);
    const scale=Math.max(worldScale.x,worldScale.y,worldScale.z);
    for(const p of framing){p.center.copy(p.offset??zero).applyMatrix4(p.node.matrixWorld);p.radius=p.size*scale;}
    return framing;
  }
  const zero=new THREE.Vector3();
  return {root,update,framingEnvelopes};
}
