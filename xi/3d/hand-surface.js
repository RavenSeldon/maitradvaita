// Local palm space. +Y follows the forearm into the middle finger, +Z faces
// the palm. Each digit has continuous skin across the phalanges. Shape keys
// are baked at construction so a held pose never rebuilds vertices.
function loft(T,points,widths,positions,indices,fine){
  const slices=fine?12:8;
  const start=positions.length/3,n=points.length;
  let across=new T.Vector3(1,0,0);
  for(let i=0;i<n;i++){
    const center=points[i],axis=points[Math.min(n-1,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize();
    // Parallel transport avoids a sudden twist at the last joint.
    across.addScaledVector(axis,-across.dot(axis)).normalize();
    const pad=new T.Vector3().crossVectors(across,axis);
    for(let j=0;j<slices;j++){
      const a=j*2*Math.PI/slices,c=Math.cos(a),s=Math.sin(a);
      const p=center.clone().addScaledVector(across,s*widths[i])
        .addScaledVector(pad,c*widths[i]*(c<0?.88:1.03));
      positions.push(p.x,p.y,p.z);
      if(i&&indices){
        const x=start+(i-1)*slices+j,y=start+(i-1)*slices+(j+1)%slices;
        indices.push(x,y,x+slices,y,y+slices,x+slices);
      }
    }
  }
  if(indices)for(let j=1;j<slices-1;j++){
    const end=start+(n-1)*slices;
    indices.push(start,start+j+1,start+j,end,end+j,end+j+1);
  }
}
function fingers(T,side,grip,positions,indices,fine){
  for(let i=0;i<4;i++){
    const len=[.076,.083,.077,.062][i],width=[.0112,.0116,.0106,.0094][i];
    const curl=T.MathUtils.smoothstep(grip+(i-1.5)*.15*grip*(1-grip),0,1);
    const spread=side*(1.5-i)*(fine?.133:.066)*(1-curl);
    const x=side*[.033,.0105,-.0115,-.032][i],y=[.044,.046,.044,.040][i];
    const base=new T.Vector3(x,y,-.002);
    const points=[new T.Vector3(x*.93,y-.014,-.002),base];
    // The index leads the punching plane. Flexion increases towards the little finger.
    const bend=(fine?.065+i*.071:.11+i*.06)+(1.23-i*.042)*curl;
    const angles=[bend,bend+.12+curl*1.18,bend+.21+curl*2.01];
    const direction=a=>new T.Vector3(spread,Math.cos(a),Math.sin(a)).normalize();
    let joint=base;
    for(let k=0;k<3;k++){
      const delta=direction(angles[k]).multiplyScalar(len*[.47,.30,.23][k]);
      for(const t of (k===2?[.37,.72,.93,1]:[.26,.67,1]))points.push(joint.clone().addScaledVector(delta,t));
      joint=points.at(-1);
    }
    const radii=[.85,1.04,1,.92,1.01,.89,.85,.87,.78,.75,.53,.22];
    loft(T,points,radii.map(v=>v*width),positions,indices,fine);
  }
}
function thumb(T,side,grip,positions,indices,fine){
  // Broad thenar pad, saddle joint, a single interphalangeal flexion and a
  // tapering pad. Opposition brings the thumb across the folded fingers.
  const open=[[.026,-.026,.009],[.033,-.014,.015],[.044,.001,.020],[.055,.012,.024],
    [.066,.021,.028],[.072,.027,.033],[.078,.035,.038],[.081,.040,.040],[.082,.042,.041]];
  const closed=[[.026,-.026,.009],[.034,-.014,.018],[.043,-.002,.032],[.041,.008,.047],
    [.031,.016,.059],[.021,.021,.065],[.009,.025,.067],[.003,.026,.066],[0,.027,.065]];
  const t=T.MathUtils.smoothstep(grip,0,1);
  const points=open.map(([x,y,z],i)=>{
    const p=new T.Vector3(x,y,z).lerp(new T.Vector3(...closed[i]),t);
    p.x=side*(p.x+.013*Math.sin(t*Math.PI)*i/8);
    return p;
  });
  loft(T,points,[.012,.018,.017,.0135,.014,.0118,.0113,.008,.0035],positions,indices,fine);
}
export function handSurface(T,side,part='all',fine=false){
  const indices=[],poses=[];
  for(const grip of [0,1,.25,.5,.75]){
    const p=[],ix=grip===0?indices:null;
    if(part!=='thumb')fingers(T,side,grip,p,ix,fine);
    if(part!=='fingers')thumb(T,side,grip,p,ix,fine);
    const g=new T.BufferGeometry();g.setIndex(indices);
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
    poses.push(g);
  }
  // Preserve the primary open/closed control; three corrective shapes keep the
  // knuckles round and the pad outside the palm through intermediate grips.
  const g=poses[0];
  for(const key of ['position','normal']){
    const start=g.attributes[key].array,end=poses[1].attributes[key].array;
    g.morphAttributes[key]=poses.slice(1).map((pose,i)=>{
      const a=pose.attributes[key];
      if(i)for(let j=0;j<a.array.length;j++)a.array[j]-=(end[j]-start[j])*i/4;
      return a;
    });
  }
  g.boundingSphere=new T.Sphere(new T.Vector3(0,.04,.02),.125);
  return g;
}
export function poseHand(mesh,grip){
  const w=mesh.morphTargetInfluences;
  w[0]=grip;
  for(let i=1;i<4;i++)w[i]=Math.max(0,1-Math.abs(grip*4-i));
}
