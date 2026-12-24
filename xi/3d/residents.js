import {portraitLight} from './portrait-light.js';
import {cuts,joints,residentGeometry} from './city-wardrobe.js';
import {createCelMaterial,createCelRamp} from './look.js';

const TAU=Math.PI*2;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
// At 0.52 metres per step the stance shoe travels backwards at the exact
// speed of the root. Swing clears the ground, then meets the next heel plant.
export function stepFoot(distance,side){
  const cycle=distance/1.04+(side<0 ? .5 : 0),t=cycle-Math.floor(cycle);
  if(t<.5)return {z:.26-1.04*t,y:0,pitch:0};
  const u=2*t-1,s=Math.sin(Math.PI*u);
  return {z:-.26+.52*(u-Math.sin(TAU*u)/Math.PI),y:.127*s*s,pitch:.52*s*s*Math.cos(Math.PI*u)};
}

export function residentMaterial(T){
  const mat=createCelMaterial(T,{vertexColors:true,gradientMap:createCelRamp(T),rim:true,softBands:true});
  mat.emissive.setRGB(.012,.006,.015);
  return portraitLight(mat,true);
}
export function createResident(T,index,geometry=residentGeometry(T,index),material=residentMaterial(T)){
  const mesh=new T.SkinnedMesh(geometry,material),bones=[],dye=cuts[index];
  mesh.name='ÌLÚ · '+dye.name;mesh.userData.ink=true;
  for(const [name,parent,x,y,z] of joints){
    const b=new T.Bone();b.position.set(x,y,z);b.name=name;
    (bones[parent]||mesh).add(b);bones.push(b);
  }
  mesh.bind(new T.Skeleton(bones));
  mesh.boundingSphere=geometry.boundingSphere.clone();
  mesh.scale.set(dye.width,dye.height,1);
  const [pelvis,chest,head,eyes]=bones;
  function pose({time=0,distance=0,look=0,dance=0,still=false,guard=0,reach=0,parry=0,seed=0}={}){
    if(still){seed=0;distance=0;reach=0;parry=0;}
    const t=still?0:time,phase=distance*TAU/1.04;
    const beat=t*6.6+seed,bounce=Math.sin(beat),nod=Math.sin(2*beat);
    const joy=still?0:dance;
    const walk=still||guard?0:1-joy,swing=Math.cos(phase)*walk;
    const hip=.892-.026*swing*swing-.09*guard-.055*joy*(1+nod);
    pelvis.position.set(joy*.042*bounce,hip,0);
    chest.rotation.set(.032+.015*walk+.08*guard+.08*reach-.045*parry,.105*swing+.34*joy*bounce+.19*guard+.135*reach+.068*parry,-.043*swing+.16*joy*nod);
    const focus=still?0:clamp(look,-.72,.72);
    head.rotation.set(-.032+.038*joy*nod+(still?0:.02*Math.sin(t*1.8+seed)),focus-chest.rotation.y*.68,.028*swing-.105*joy*nod);
    const blink=Math.max(0,1-Math.abs((t+seed)%4.11-2.83)/.089);
    eyes.scale.y=still?1:1-.95*blink*blink;
    // Adjust the lead arm for the difference in the partners' shoulder heights.
    const high=mesh.scale.y>1.05;
    const extension=reach*(high ? .75 : .86)+parry*(high ? .14 : .24);
    for(let k=0;k<2;k++){
      const side=k?1:-1,a=4+6*k,lead=side<0;
      const shoulder=bones[a],elbow=bones[a+1],wrist=bones[a+2];
      const thigh=bones[a+3],shin=bones[a+4],ankle=bones[a+5];
      const foot=stepFoot(distance,side);
      const step=foot.z*walk+(lead ? .248 : -.218)*guard+.07*side*joy*bounce;
      const rise=foot.y*walk+.119*joy*Math.max(0,side*bounce);
      const down=hip-.104-rise;
      const flex=Math.acos(clamp(Math.hypot(down,step)/.828,0,1));
      const upper=-Math.atan2(step,down)-flex;
      thigh.rotation.x=upper;shin.rotation.x=flex*2;ankle.rotation.x=foot.pitch*walk-upper-flex*2;
      const arm=swing*side;
      shoulder.rotation.set(.125+.40*arm-.85*joy-guard*(lead ? .92 : .69)-(lead?extension:0),0,
        side*(.11+.04*arm+joy*(1.24+side*.54*bounce)+.16*guard));
      elbow.rotation.set(-.32-.11*arm-.55*joy-guard*(lead?1.15:1.77)+(lead?1.24*reach+.38*parry:0),-side*.12,-side*(.105+.20*guard));
      wrist.rotation.set(-.09-.2*joy*nod,-side*(1.19-.48*guard),0);
    }
  }
  pose({still:true});
  return {mesh,pose};
}

// A partner intercepts just before extension, then both release into guard.
export function posePartner(body,student,i,time,still){
  const side=i?1:-1;
  body.position.set(side*.685,0,0);
  body.rotation.y=-side*Math.PI/2+.155;
  if(!student)return;
  const phase=time*2.55+i*Math.PI;
  const reach=Math.max(0,Math.sin(phase))**8;
  const parry=Math.max(0,-Math.sin(phase+.075))**4;
  student.pose({time,seed:i,guard:1,reach,parry,still});
}
