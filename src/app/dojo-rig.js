import * as THREE from '../../xi/vendor/three.min.js';
import { createLimb, bootGeometry } from './dojo-anatomy.js';
import { createFootwork, createWeightShift, damp, strikePose, solveKnee, solveArm, readyPose, createDodgeFlow, strikeReturnArc, createStrideFlow, bootRollLift } from './dojo-motion.js';

// Original dojo-only training rig. Shared city avatars and bout rules stay independent.
// Tailored, faceted training silhouettes with planted legs; animation uses bout time only.
export function createDojoFighter(scene, rival=false) {
  const root=new THREE.Group();root.name=rival?'Rival · training silhouette':'Raven Seldon · training silhouette';scene.add(root);
  const material=(color,roughness=.82,metalness=.05)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  // Four deliberate light bands give the original surfaces a graphic anime read.
  // Metal fittings keep physical highlights; skin and cloth use the same palette.
  const bands=new THREE.DataTexture(new Uint8Array([66,128,208,255]),4,1,THREE.RedFormat);
  bands.minFilter=bands.magFilter=THREE.NearestFilter;bands.generateMipmaps=false;bands.needsUpdate=true;
  const cel=color=>new THREE.MeshToonMaterial({color,gradientMap:bands});
  const cloth=cel(rival?'#542b49':'#233f59'),pants=cel('#182638'),skin=cel(rival?'#714e3b':'#5c382e'),hair=cel(rival?'#241b22':'#a5c4ce');
  const wrap=material(rival?'#bd9561':'#762a3c'),trim=material('#b5a06b',.5,.4),shoe=material('#161c24'),ink=material('#241c20'),lining=material(rival?'#ad8571':'#a5b5ab'),glove=material('#283338'),skinShade=material(rival?'#724130':'#583222'),eye=material('#c5c0aa');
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
  const up=new THREE.Vector3(0,1,0),direction=new THREE.Vector3();
  const body=group(root,'body'),chest=group(body,'chest');
  loft(chest,[[-.13,.205,.13],[-.05,.225,.145],[.12,.215,.138],[.32,.273,.155],[.43,.302,.13],[.49,.22,.105],[.54,.098,.08]],cloth);
  const lapel=panel(chest,[[-.11,.53],[-.19,.43],[-.07,.18],[.05,-.05],[.10,.01],[-.025,.30]],lining);lapel.position.z=.148;
  const overlap=panel(chest,[[.10,.52],[.18,.44],[.08,.25],[-.015,.15],[-.05,.22]],cloth);overlap.position.z=.165;
  for(const y of [.10,.19,.28]){const frog=panel(chest,[[.075,y],[.14,y],[.145,y+.009],[.075,y+.009]],trim);frog.position.z=.151;}
  const lightSeam=panel(chest,[[.19,.42],[.205,.40],[.13,.20],[.12,.205]],seam,.002);lightSeam.position.z=.15;
  const shoulderFold=panel(chest,[[-.24,.42],[-.12,.45],[-.08,.37],[-.25,.34]],cloth);shoulderFold.position.z=.12;
  // A sculpted open collar, asymmetric woven shoulder and split back mantle give
  // the original training clothes a readable silhouette at phone scale.
  const armor=material(rival?'#71465c':'#3e5968',.48,.32);
  const collar=loft(chest,[[.44,.14,.09],[.53,.12,.085],[.61,.095,.078]],cloth);
  collar.position.z=-.025;
  const mantle=loft(chest,[[.28,.20,.105],[.37,.28,.13],[.44,.30,.125],[.49,.23,.09]],armor);
  mantle.scale.x=.53;mantle.position.set(-.17,0,-.04);
  for(let i=0;i<3;i++){
    const stitch=panel(chest,[[-.31+i*.038,.43],[-.28+i*.038,.45],[-.25+i*.038,.34],[-.26+i*.038,.32]],trim,.002);
    stitch.position.z=.137;
  }
  const back=panel(chest,[[-.20,.40],[.20,.40],[.18,.02],[.05,-.10],[-.05,-.10],[-.18,.02]],armor,.006);
  back.position.z=-.152;
  for(const side of [-1,1]){
    const piping=panel(chest,[[side*.17,.37],[side*.178,.37],[side*.105,.10],[side*.098,.10]],seam,.002);
    piping.position.z=-.163;
  }
  // Tailored short split hems keep both knees visible in a low stance.
  const hems=[];for(const side of [-1,1]){const hem=panel(body,[[side*.03,-.035],[side*.20,-.045],[side*.235,-.23],[side*.06,-.27]],cloth);hem.position.z=.125;hems.push({hem,side});
    const tail=panel(body,[[side*.03,-.03],[side*.20,-.04],[side*.25,-.42],[side*.10,-.49]],cloth,.006);
    tail.position.z=-.14;hems.push({hem:tail,side});
    const edge=panel(tail,[[side*.10,-.49],[side*.25,-.42],[side*.249,-.408],[side*.10,-.478]],trim,.002);edge.position.z=-.012;
  }
  profile(body,[[-.055,.228],[.055,.228]],wrap,[0,0,0],[1,1,.72]);
  ellipsoid(body,trim,[.10,0,.165],[.04,.04,.018]);
  const sash=group(body,'sash');sash.position.set(-.14,0,.16);
  profile(sash,[[-.29,.032],[-.27,.045],[0,.046]],wrap,[0,0,0],[1,1,.26]);
  mesh(chest,cylinder,skin,[0,.54,0],[.078,.15,.078]);
  const head=group(chest,'head');head.position.set(0,.75,.005);
  loft(head,[[-.175,.045,.048,.025],[-.13,.095,.073,.012],[-.07,.125,.10],[.015,.138,.114],[.09,.133,.107],[.16,.105,.08],[.19,.03,.027]],skin);
  // Features follow the curved face rather than floating on flat front-facing plates.
  for(const side of [-1,1]){
    ellipsoid(head,skin,[side*.136,-.02,-.015],[.020,.039,.023]);
    const lid=ellipsoid(head,ink,[side*.064,.008,.101],[.037,.011,.006]);lid.rotation.y=side*.42;
    const sclera=ellipsoid(head,eye,[side*.064,.009,.106],[.027,.005,.003]);sclera.rotation.y=side*.42;
    ellipsoid(head,ink,[side*.060,.009,.110],[.006,.007,.003]);
    const brow=ellipsoid(head,ink,[side*.064,.039,.103],[.039,.009,.007]);brow.rotation.set(0,side*.42,side*.12);
  }
  const noseGeometry=new THREE.BufferGeometry();noseGeometry.setAttribute('position',new THREE.Float32BufferAttribute([-.015,.027,.110,.015,.027,.110,0,-.055,.150,-.024,-.057,.117,.024,-.057,.117],3));noseGeometry.setIndex([0,2,1,0,3,2,1,2,4,3,4,2]);noseGeometry.computeVertexNormals();mesh(head,noseGeometry,skin);
  ellipsoid(head,skinShade,[0,-.106,.100],[.037,.005,.004]);
  loft(head,[[-.176,.045,.049,.026],[-.14,.085,.070,.017],[-.115,.105,.081,.008]],ink);
  // One swept cropped crown avoids overlapping locks flickering at phone scale.
  loft(head,[[.075,.137,.105,-.015],[.15,.127,.108,-.025,.01],[.198,.082,.075,-.045,.025],[.225,.014,.018,-.055,.045]],hair);
  const temple=panel(head,[[-.136,.06],[-.129,.06],[-.126,-.01],[-.133,-.02]],trim,.003);temple.position.z=.038;
  const arms=[-1,1].map(side=>{
    const surface=createLimb(chest,{name:'continuous sleeve and forearm',upper:.31,lower:.30,materials:[cloth,skin],split:.43,
      rings:[[0,.078,.080],[.10,.091,.085],[.24,.087,.077],[.36,.072,.064],[.43,.062,.060],[.49,.055,.057],[.56,.059,.062],[.66,.066,.060],[.81,.054,.046],[1,.040,.038]]});
    const cuff=group(chest,'woven bracer'),fist=group(chest,'wrapped fist');
    profile(cuff,[[-.065,.049],[-.04,.055],[.04,.058],[.07,.052]],armor,[0,0,0]);
    profile(cuff,[[-.047,.057],[-.039,.057]],trim,[0,0,0]);
    profile(cuff,[[.035,.060],[.045,.060]],seam,[0,0,0]);
    ellipsoid(fist,glove,[0,0,0],[.051,.061,.048]);
    for(let i=0;i<4;i++)ellipsoid(fist,skin,[-.033+i*.021,.038,.025],[.012,.023,.022]);
    ellipsoid(fist,skin,[side*.043,-.006,.035],[.020,.034,.021]);
    return {side,surface,cuff,fist,reach:0,coil:0,returning:0,style:0};
  });
  profile(body,[[-.12,.19],[0,.21],[.06,.19]],pants,[0,-.065,0],[1,1,.8]);
  const boot=bootGeometry(),outsole=bootGeometry(true);
  const legs=[-1,1].map(side=>({side,
    surface:createLimb(root,{name:'continuous tailored trouser',upper:.49,lower:.49,materials:[pants],
      rings:[[0,.117,.119],[.12,.127,.115],[.27,.111,.102],[.39,.089,.084],[.49,.081,.085],[.56,.082,.085],[.66,.091,.090],[.80,.073,.068],[.91,.059,.057],[1,.054,.052]]}),
    foot:mesh(root,boot,shoe),sole:mesh(root,outsole,trim)
  }));
  legs.forEach(leg=>{leg.sole.name='contact-sole';});
  const footwork=createFootwork(),weightShift=createWeightShift(),dodgeFlow=createDodgeFlow(),strideFlow=createStrideFlow();
  let previousTime=null,guardBlend=0,evadeSideBlend=0,evadeForwardBlend=0,evadeUpperBlend=0,hurtBlend=0,movingBlend=0,extensionBlend=0,torsoBlend=0,returnBlend=0,coilBlend=0,kickBlend=0,sashTilt=.12,poseHand=-1,turnSign=1;
  function update({time=0,speed=0,reduced=false,kata=null,dash=null,guard=false,hurt=false}){
    const dt=previousTime===null?0:Math.max(0,Math.min(.1,time-previousTime));
    const reset=previousTime===null||time<previousTime;previousTime=time;
    const blend=(v,target,rate=24)=>reset||reduced?target:damp(v,target,dt,rate);
    guardBlend=blend(guardBlend,guard?1:0,38);
    const evade=dodgeFlow({time,dash,heading:root.rotation.y,reduced}),dodgeBlend=evade.amount;
    // Hips load first; shoulders follow and finish settling after the landing.
    const evadeRate=dash?28:19;
    evadeSideBlend=blend(evadeSideBlend,evade.side,evadeRate);
    evadeForwardBlend=blend(evadeForwardBlend,evade.forward,evadeRate);
    evadeUpperBlend=blend(evadeUpperBlend,dodgeBlend,evadeRate);
    hurtBlend=blend(hurtBlend,hurt?1:0,28);movingBlend=blend(movingBlend,Math.min(1,speed/3),15);
    const moving=movingBlend,cycle=time*9;
    const breath=reduced?0:Math.sin(time*2.2)*.008;
    const dodge=!!dash;
    const feet=footwork({time,x:root.position.x,z:root.position.z,heading:root.rotation.y,scale:root.scale.x,reduced,dodge});
    const c=Math.cos(root.rotation.y),s=Math.sin(root.rotation.y),scale=root.scale.x;
    const localFeet=feet.map(foot=>{const dx=(foot.x-root.position.x)/scale,dz=(foot.z-root.position.z)/scale;return{...foot,x:dx*c-dz*s,z:dx*s+dz*c};});
    const balance=weightShift({time,x:root.position.x,z:root.position.z,heading:root.rotation.y,feet:localFeet,reduced});
    const ready=readyPose(time,{guard:guardBlend,moving,reduced,rival});
    const stride=strideFlow({time,feet:localFeet.map(f=>({...f,y:f.y/scale})),moving,reduced});
    const hip=.91-dodgeBlend*.14+breath-balance.drop-guardBlend*.025;
    let extension=0,coil=0,kick=0;
    if(kata){const pose=strikePose(kata);coil=pose.coil;extension=pose.reach;
      if(kata.stage===2){kick=extension;extension*=.25;}
    }
    // A brief anatomical settle rounds the input edge without changing combat timing.
    extensionBlend=blend(extensionBlend,extension,extension>extensionBlend?65:23);
    // The hand leads; the ribs finish their turn a fraction later, then unwind.
    // Faster settling while moving prevents the planted strike pose dragging a step.
    torsoBlend=blend(torsoBlend,extension,extension>torsoBlend?42:18+moving*10);
    returnBlend=blend(returnBlend,reduced?0:strikeReturnArc(kata),32);
    const torso=torsoBlend*(1-dodgeBlend*.85)*(1-guardBlend*.35);
    const returning=returnBlend*(1-dodgeBlend)*(1-guardBlend);
    coilBlend=blend(coilBlend,coil,30);kickBlend=blend(kickBlend,kick,45);
    extension=extensionBlend*(1-dodgeBlend*.85);coil=coilBlend*(1-dodgeBlend*.85);kick=kickBlend*(1-dodgeBlend*.85);
    if(reset)poseHand=-1;if(kata)poseHand=kata.hand===1?1:-1;
    const striking=poseHand;turnSign=blend(turnSign,-striking,16);
    const sign=turnSign,travel=(1-extension)*(1-dodgeBlend)*(1-guardBlend*.85);
    body.position.set(balance.x+ready.shift-.045*torso*sign+kick*.045+evade.side*.065,hip-torso*.045,balance.z+torso*.12-coil*.045+evade.forward*.055);
    body.rotation.y=balance.twist+ready.turn+stride.twist*travel*.45+(coil*.17-torso*.21)*sign;
    chest.rotation.set(.07+balance.pitch+torso*.07+evadeUpperBlend*.10+evadeForwardBlend*.13-hurtBlend*.24-kick*.16,(coil*.30-torso*.38)*sign-balance.twist*.6-stride.twist*travel,balance.roll-evadeSideBlend*.19+ready.shift*.7);
    sashTilt=blend(sashTilt,.12+moving*Math.sin(cycle-.6)*.12+extension*.35+balance.pitch*.8,10);
    sash.rotation.x=reduced?.12:sashTilt;sash.rotation.z=reduced?0:-balance.roll*.6;
    for(const {hem,side} of hems){hem.rotation.x=reduced?0:balance.pitch*.45+Math.max(0,extension*.12+side*moving*Math.sin(cycle-.4)*.035);hem.rotation.z=reduced?0:-balance.roll*.3;}
    head.rotation.y=-chest.rotation.y*.65;head.rotation.x=-balance.pitch*.45-evadeForwardBlend*.045;head.rotation.z=-balance.roll*.35+evadeSideBlend*.065;
    for(const arm of arms){const side=arm.side,lead=side===-1,attacking=side===striking;
      // Each hand finishes its own recovery when the next punch changes sides.
      // Sharing one extension value made alternating punches swap arms abruptly.
      arm.reach=blend(arm.reach,attacking?extension:0,attacking?65:guardBlend>.5?38:23);
      arm.coil=blend(arm.coil,attacking?coil:0,30);
      arm.returning=blend(arm.returning,attacking?returning:4*arm.reach*(1-arm.reach)*.35,28);
      if(reset)arm.style=0;if(attacking&&kata)arm.style=kata.stage;
      const reach=arm.reach,wind=arm.coil,arc=arm.returning;
      const start=[side*.29,.40+ready.shoulder*(lead?1:.65)+extension*(attacking?.025:-.01),0];
      const e=[side*(lead?.32:.34),.13+guardBlend*.15,lead?.28:.16];
      const hand=[side*(.17-guardBlend*.045),(lead?.40:.37)+guardBlend*(lead?.19:.22)+(lead?ready.lead:ready.rear),(lead?.40:.28)-guardBlend*(lead?.13:.055)];
      e[0]-=.14*wind*side;e[2]-=.18*wind;hand[2]-=.22*wind;e[1]+=.18*reach;e[2]+=.24*reach;hand[0]*=1-reach;hand[1]+=.06*reach;hand[2]+=(lead?.32:.43)*reach;
      if(!attacking){hand[1]+=.14*extension*(1-reach);hand[2]-=.03*extension*(1-reach);e[0]-=side*.07*extension*(1-reach);}
      if(arm.style===1){hand[0]+=(-.03-hand[0])*reach;hand[2]-=.25*reach;e[0]-=.12*reach;e[2]+=.17*reach;}
      hand[0]-=side*arc*.035;hand[1]+=arc*.075;hand[2]-=arc*.045;e[0]-=side*arc*.035;e[1]-=arc*.035;
      hand[1]+=dodgeBlend*.12;hand[2]-=dodgeBlend*.07;e[0]-=side*dodgeBlend*.035;
      const strideReach=(lead?stride.left:stride.right)*travel;
      hand[2]+=strideReach;hand[1]+=(lead?stride.leftLift:stride.rightLift)*travel;
      e[2]+=strideReach*.65;start[2]-=strideReach*.22;
      const solved=solveArm(start,hand,e);e.splice(0,3,...solved.elbow);hand.splice(0,3,...solved.hand);
      arm.surface.update(start,e,hand);arm.fist.position.set(...hand);direction.set(hand[0]-e[0],hand[1]-e[1],hand[2]-e[2]).normalize();arm.fist.quaternion.setFromUnitVectors(up,direction);arm.cuff.quaternion.copy(arm.fist.quaternion);arm.cuff.position.set(e[0]*.15+hand[0]*.85,e[1]*.15+hand[1]*.85,e[2]*.15+hand[2]*.85);
    }
    for(const [index,leg] of legs.entries()){const side=leg.side,foot=feet[index];
      const dx=(foot.x-root.position.x)/scale,footZ=(foot.z-root.position.z)/scale;
      const pivot=side===1&&striking===1?extension:0;
      const roll=-kick*.45*(side<0?1:0)+pivot*.16+(foot.planted?0:Math.sin(foot.swing*Math.PI*2)*.14);
      const fx=dx*c-footZ*s,fz=dx*s+footZ*c+(side<0?kick*.72:0),fy=foot.y/scale+(side<0?kick*.48:0)+bootRollLift(roll);
      const hz=body.position.z-Math.sin(body.rotation.y)*side*.15+(side<0?kick*.05:0),hy=body.position.y-.04,hx=body.position.x+Math.cos(body.rotation.y)*side*.15;
      // Two equal limb lengths, knee bends toward the opponent; soles stay on the mat at rest.
      const knee=solveKnee([hx,hy,hz],[fx,fy,fz]);
      leg.surface.update([hx,hy,hz],knee,[fx,fy,fz]);
      leg.foot.position.set(fx,fy,fz+.02);leg.sole.position.set(fx,fy,fz+.02);leg.foot.rotation.x=roll;leg.sole.rotation.x=leg.foot.rotation.x;
      // A planted sole keeps its world heading while the hips turn above it.
      // The lifted foot catches up during its next step; the rear heel drives a cross.
      leg.foot.rotation.y=leg.sole.rotation.y=foot.heading-root.rotation.y-pivot*.25;
    }
  }
  return {root,update};
}
