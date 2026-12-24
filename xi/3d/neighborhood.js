import {cuts,residentGeometry} from './city-wardrobe.js';
import {createResident,residentMaterial} from './residents.js';

const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));

// Keep identity and gait on the pedestrian, independent of which foreground
// slot is rendering them. The overhead street uses pixels and east-zero yaw.
export function createNeighborhood(T,scene,{coarse=false,reduced=false,streetScale=0,floor=()=>0}={}){
  const limit=coarse?4:6,radius=coarse?11:16;
  const actors=new WeakMap(),slots=[],wardrobe=[],near=new Set(),candidates=[];
  const material=residentMaterial(T),stamp=new T.Object3D();
  const contact=new T.InstancedMesh(new T.PlaneGeometry(.82,.95),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.001,.001,.005,.68*(1.-smoothstep(.03,1.,dot(p,p))));}'
  }),limit);
  contact.frustumCulled=false;contact.count=0;scene.add(contact);
  let serial=0,last,partner,until=0,again=0,glance=0;
  // Hold a single passing glance. A second pedestrian crossing the path
  // should never drag the head from one side to the other mid-look.
  function exchange(viewer,time,dt){
    if(reduced||!Number.isFinite(viewer.face)||Math.abs(viewer.y||0)>1){
      partner=null;glance=0;return;
    }
    if(partner&&(!near.has(partner.w)||time>=until))partner=null;
    if(!partner&&time>=again){
      for(const w of near){
        const other=actors.get(w);
        if(!other.meets)continue;
        partner=other;until=time+1.18;again=time+3.6;
        break;
      }
    }
    const aim=partner?.meets?partner.bearing:0;
    glance+=(aim-glance)*(1-Math.exp(-dt*10));
  }
  function update(walkers,viewer,time){
    const dt=Math.min(.1,Math.max(0,time-(last??time)));
    if(time<last){partner=null;glance=0;again=0;}
    last=time;candidates.length=0;
    for(const w of walkers){
      const x=streetScale?w.x*streetScale:w.x,z=streetScale?w.y*streetScale:w.z;
      const yaw=streetScale?Math.PI/2-w.a:w.a;
      let a=actors.get(w);
      if(!a){
        const id=serial++;
        a={w,id,x,z,yaw,distance:id*.137,look:0,dance:0};
        actors.set(w,a);
      }
      const travel=Math.hypot(x-a.x,z-a.z);
      const keep=near.has(w)&&travel<1;
      if(travel<1)a.distance+=travel;
      a.x=x;a.z=z;
      a.yaw=keep&&!reduced?a.yaw+angle(yaw-a.yaw)*(1-Math.exp(-16*dt)):yaw;
      const d=Math.hypot(viewer.x-x,viewer.z-z,viewer.y||0);
      // A margin at the boundary avoids swapping outfits twice at a corner.
      a.rank=d-(keep?1.75:0);
      if(a.rank>radius)continue;
      const gaze=angle(Math.atan2(viewer.x-x,viewer.z-z)-a.yaw);
      const passing=d>.65&&d<4.8&&Math.abs(gaze)<1.55;
      a.bearing=angle(Math.atan2(x-viewer.x,z-viewer.z)-(viewer.face??0));
      a.meets=passing&&Math.abs(a.bearing)<1.24;
      const focus=passing?gaze*.64:0;
      const ease=keep?1-Math.exp(-7*dt):1;
      a.look+=(focus-a.look)*ease;
      a.dance+=((w.dance>0?1:0)-a.dance)*ease;
      candidates.push(a);
    }
    candidates.sort((a,b)=>a.rank-b.rank);
    near.clear();
    const count=Math.min(limit,candidates.length);
    for(let i=0;i<count;i++){
      const a=candidates[i],index=a.id%cuts.length,cut=cuts[index];
      near.add(a.w);
      const g=wardrobe[index]??=residentGeometry(T,index);
      if(!slots[i]){
        slots[i]=createResident(T,index,g,material);
        scene.add(slots[i].mesh);
      }
      const {mesh,pose}=slots[i];
      mesh.visible=true;
      if(mesh.geometry!==g){
        mesh.geometry=g;mesh.scale.set(cut.width,cut.height,1);
        mesh.name='ÌLÚ · '+cut.name;
      }
      mesh.position.set(a.x,floor(a.w),a.z);mesh.rotation.y=a.yaw;
      pose({time,distance:a.distance,look:a.look,dance:a.dance,seed:a.id*.87,still:reduced});
      stamp.position.copy(mesh.position);stamp.position.y+=.009;
      stamp.rotation.set(-Math.PI/2,a.yaw,0,'YXZ');stamp.updateMatrix();
      contact.setMatrixAt(i,stamp.matrix);
    }
    for(let i=count;i<slots.length;i++)slots[i].mesh.visible=false;
    contact.count=count;contact.instanceMatrix.needsUpdate=true;
    exchange(viewer,time,dt);
    return near;
  }
  function dispose(){
    for(const {mesh} of slots){scene.remove(mesh);mesh.skeleton.dispose();}
    wardrobe.forEach(g=>g.dispose());
    material.gradientMap.dispose();material.dispose();
    scene.remove(contact);contact.geometry.dispose();contact.material.dispose();contact.dispose();
  }
  return {update,dispose,material,get glance(){return glance;},identity:w=>actors.get(w).id,get count(){return near.size;}};
}
