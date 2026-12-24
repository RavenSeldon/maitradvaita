import * as T from '../vendor/three.min.js'
const {sin,cos,PI,hypot,acos,atan2,min,max,abs}=Math
const ease=T.MathUtils.smoothstep
const pulse=(x,a,b,c,d)=>ease(x,a,b)*(1-ease(x,c,d))
const bump=(x,w)=>Math.exp(-(x*x)/(w*w))
export const distance=1.18
export function beat(t){
 const out=t<4,sign=out?1:-1
 const u=t-(out?2.62:5.39)
 const x=distance*(ease(t,2.39,2.85)-ease(t,5.16,5.62))
 const load=pulse(u,-.635,-.209,-.198,-.043)
 const land=pulse(u,.057,.205,.221,.69)
 const fly=bump(u,.113),drive=bump(u+.078,.178)
 const offset=sign*(-.076*load+.081*land)
 const drop=.028+.161*load+.172*land+.082*bump(u,.221)-.071*fly+.009*bump(u-.63,.12)
 return {t,u,out,sign,load,land,fly,drive,x:x+offset,drop,
  wind:sign*(bump(u-.045,.203)-.26*bump(u-.39,.17)),gather:pulse(u,-.62,-.23,.24,.65)}
}
// Solve in the pelvis frame. Feet move in separate windows, leaving one
// in stance until push-off. A fixed boot orientation keeps the sole level.
export function targets(p,s){
 const lead=p.sign===s
 const begin=lead?-.185:-.11,end=lead?.11:.185
 const swing=ease(p.u,begin,end)
 const lift=sin(PI*swing)
 const station=p.out?swing:1-swing
 const x=station*distance+s*(.165+.051*lift)
 const z=.072*s+(lead?.094:-.061)*lift
 return {x,y:.165+(lead?.231:.149)*lift,z,lift}
}
export function placeLegs(p,rig,legs){
 rig.position.set(p.x,-p.drop,0)
 for(const [i,leg] of legs.entries()){
  const s=i?1:-1
  const {thigh,knee,ankle}=leg
  const foot=targets(p,s)
  const dx=foot.x-rig.position.x-thigh.position.x,dy=thigh.position.y+rig.position.y-foot.y
  const dz=foot.z
  const r=hypot(dx,dy,dz),bend=acos(min(1,r/.86))
  thigh.rotation.set(-atan2(dz,hypot(dx,dy))-bend,0,atan2(dx,dy),'ZXY')
  knee.rotation.set(bend*2,0,0)
  const toe=new T.Quaternion().setFromEuler(new T.Euler((s===p.sign?-.156:.32)*foot.lift,s*.137,0,'YXZ'))
  ankle.quaternion.copy(thigh.quaternion).multiply(knee.quaternion).invert().multiply(toe)
 }
}
export function rush(p,chest,head,arms,rig,legs){
 const k=p.step,{u,sign:s,gather:g,wind,load,drive,land,fly}=k
 placeLegs(k,rig,legs)
 const counter=s*(.33*load-.49*drive+.29*land)
 chest.rotation.x+=.29*load+.265*land+.243*drive
 chest.rotation.y+=counter
 chest.rotation.z+=s*(-.18*load-.32*drive-.106*fly+.142*land)
 // Pivot around the pelvis, leaving the belt near the hip joints.
 chest.position.set(0,.139,0).applyQuaternion(chest.quaternion)
 chest.position.y+=1.051
 head.rotation.x-=.198*load+.148*drive+.19*land
 head.rotation.y+=s*.46*pulse(u,-.67,-.305,.008,.39)-counter*.71
 head.rotation.z-=chest.rotation.z*.64
 for(const [i,arm] of arms.entries()){
  const side=i?1:-1,a=-side*s
  arm.shoulder.rotation.x+=(-.32*g+a*(.83*load-1.11*drive+.91*land))
  arm.shoulder.rotation.z+=side*(.14*g+.31*fly+.17*land)
  arm.elbow.rotation.x-=g*.91+.29*load-.37*fly
  arm.hand.rotation.y+=side*g*.56
 }
 // Hems follow the knee, then the decaying crosswind.
 for(const o of chest.children){
  if(o.userData.train)o.rotation.z-=.53*wind
  if(o.userData.apron){
   const thigh=legs[o.userData.apron<0?0:1].thigh
   fitApron(o,chest,thigh,wind)
  }
 }
 for(const o of chest.getObjectByName('scarf tail').children){
  if(o.userData.trail){o.rotation.z-=wind*.71;o.rotation.x+=.47*abs(wind)}
 }
}

// Blend the waist seam into a thigh-relative hanging panel. The solid
// surface and its piping use the same transform at every height.
function fitApron(o,chest,thigh,wind){
 const side=o.userData.apron
 if(!o.userData.rest){
  o.userData.rest=o.children.filter(m=>m.isMesh).map(m=>{
   const pos=m.geometry.attributes.position
   return {g:m.geometry,pos,base:pos.array.slice()}
  })
 }
 const inv=chest.quaternion.clone().invert()
 const turn=inv.clone().multiply(thigh.quaternion)
 const toLeg=turn.clone().invert(),v=V(),w=V(),offset=thigh.position.clone().sub(chest.position).applyQuaternion(inv).sub(o.position)
 const q=V()
 for(const {g,pos,base} of o.userData.rest){
  for(let j=0;j<pos.count;j++){
   v.fromArray(base,3*j)
   const length=-v.y
   const factor=ease(length,.009,.14)
   // Build the hem in leg space. Project the transition strip onto the
   // trouser capsule so its gold seams share the fabric's clearance.
   w.copy(v);w.y+=.058
   w.z+=.009+.011*abs(wind)
   const scale=max(1,.146/max(.03,hypot(w.x,w.z)))
   w.x*=scale;w.z*=scale
   w.applyQuaternion(turn).add(offset)
   v.lerp(w,factor)
   q.copy(v).sub(offset).applyQuaternion(toLeg)
   const dy=max(0,q.y),r=hypot(q.x,dy,q.z)
   const d=max(0,.149-r)*ease(length,.001,.045)/max(.025,r)
   q.x*=1+d;q.z*=1+d;q.y+=dy*d
   v.copy(q).applyQuaternion(turn).add(offset)
   pos.setXYZ(j,v.x,v.y,v.z)
  }
  pos.needsUpdate=true;g.computeVertexNormals()
 }
}
function V(){return new T.Vector3()}
