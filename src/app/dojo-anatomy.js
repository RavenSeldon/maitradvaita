import * as THREE from '../../xi/vendor/three.min.js';

// Continuous limb surfaces with a bisecting bend bone. The joint keeps its
// cloth volume under deep flexion; existing IK still owns every contact point.
export function createLimb(parent,{name,upper,lower,rings,materials,split=1,outline=null,folds=[]}) {
  const radial=16,length=upper+lower,joint=upper/length;
  const positions=[],uv=[],indices=[],skinIndex=[],skinWeight=[];
  // Optional exponent flattens cloth panels without adding geometry.
  for(const [t,width,depth,exponent=2] of rings){
    const upperWeight=1-THREE.MathUtils.smoothstep(t,joint-.16,joint);
    const lowerWeight=THREE.MathUtils.smoothstep(t,joint,joint+.16);
    const bendWeight=1-upperWeight-lowerWeight;
    for(let i=0;i<=radial;i++){
      const angle=i/radial*Math.PI*2;
      const sin=Math.sin(angle),cos=Math.cos(angle);
      // Local cloth ridges sit in the garment surface, then deform with its bones.
      // Keep sockets and material boundaries sewn; exposed skin stays smooth.
      const envelope=Math.sin(Math.PI*Math.min(1,t/split))**2*(t<split?1:0);
      let relief=0;
      for(const fold of folds){
        const ridge=(t-fold.at-fold.slant*Math.sin(angle-fold.angle))/fold.spread;
        relief+=fold.amount*Math.exp(-ridge*ridge)*Math.exp((Math.cos(angle-fold.angle)-1)*2.5);
      }
      relief*=envelope;
      positions.push(Math.sign(sin)*Math.abs(sin)**(2/exponent)*width+sin*relief,t*length,Math.sign(cos)*Math.abs(cos)**(2/exponent)*depth+cos*relief);
      uv.push(i/radial,t);skinIndex.push(0,1,2,0);skinWeight.push(upperWeight,lowerWeight,bendWeight,0);
    }
  }
  const geometry=new THREE.BufferGeometry();
  let currentMaterial=-1,groupStart=0;
  for(let r=0;r<rings.length-1;r++){
    const material=(rings[r][0]+rings[r+1][0])/2<split?0:Math.min(1,materials.length-1);
    if(material!==currentMaterial){
      if(currentMaterial>=0)geometry.addGroup(groupStart,indices.length-groupStart,currentMaterial);
      currentMaterial=material;groupStart=indices.length;
    }
    for(let i=0;i<radial;i++){
      const a=r*(radial+1)+i,b=a+1,c=a+radial+1,d=c+1;
      indices.push(a,b,c,b,d,c);
    }
  }
  geometry.addGroup(groupStart,indices.length-groupStart,currentMaterial);
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(skinIndex,4));
  geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(skinWeight,4));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  // The UV seam duplicates one position. Share its normal so the toon light
  // and ink outline do not draw a false crease down the front of the limb.
  const normals=geometry.attributes.normal,seamNormal=new THREE.Vector3();
  for(let row=0;row<rings.length;row++){
    const first=row*(radial+1),last=first+radial;
    seamNormal.set(normals.getX(first)+normals.getX(last),normals.getY(first)+normals.getY(last),normals.getZ(first)+normals.getZ(last)).normalize();
    normals.setXYZ(first,...seamNormal.toArray());normals.setXYZ(last,...seamNormal.toArray());
  }
  const mesh=new THREE.SkinnedMesh(geometry,materials);mesh.name=name;
  // Bounds would otherwise describe the straight bind pose during a deep dodge.
  mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;
  const shoulder=new THREE.Bone(),elbow=new THREE.Bone(),bend=new THREE.Bone();
  shoulder.add(elbow,bend);elbow.position.y=bend.position.y=upper;
  bend.name='cloth bend support';
  mesh.add(shoulder);parent.add(mesh);mesh.bind(new THREE.Skeleton([shoulder,elbow,bend]));
  if(outline){
    const edge=new THREE.SkinnedMesh(geometry,outline);edge.name='continuous limb ink';edge.frustumCulled=false;
    // Share the bones and bind pose; the outline cannot lag or animate separately.
    edge.bind(mesh.skeleton,mesh.bindMatrix);parent.add(edge);
  }
  const axis=new THREE.Vector3(0,1,0),u=new THREE.Vector3(),v=new THREE.Vector3(),lowerRotation=new THREE.Quaternion();
  return {mesh,update(start,joint,end){
    shoulder.position.set(...start);
    u.set(joint[0]-start[0],joint[1]-start[1],joint[2]-start[2]).normalize();
    v.set(end[0]-joint[0],end[1]-joint[1],end[2]-joint[2]).normalize();
    shoulder.quaternion.setFromUnitVectors(axis,u);
    lowerRotation.setFromUnitVectors(axis,v);
    elbow.quaternion.copy(shoulder.quaternion).invert().multiply(lowerRotation);
    // A rigid cross-section on the angular bisector prevents the 50/50
    // linear-skinning collapse at the elbow/knee. Neighbouring rings blend
    // into it; wrists, ankles, and the shared ink remain on the same rig.
    bend.quaternion.identity().slerp(elbow.quaternion,.5);
  }};
}

// A heel, instep and low toe box with a flat sole, rather than an oval foot.
export function bootGeometry(sole=false){
  const positions=[],indices=[];
  const rings=[[-.13,.058,.075],[-.09,.071,.125],[.015,.076,.115],[.095,.084,.063],[.19,.07,.045],[.215,.035,.035]];
  const section=[[-1,0],[-1,.28],[-.72,.85],[0,1],[.72,.85],[1,.28],[1,0],[0,0]];
  for(const [z,w,h]of rings)for(const [x,y]of section)positions.push(x*w,(sole?y*.018:y*h)-.055,z);
  for(let r=0;r<rings.length-1;r++)for(let i=0;i<8;i++){
    const a=r*8+i,b=r*8+(i+1)%8,c=a+8,d=b+8;indices.push(a,d,b,a,c,d);
  }
  for(let i=1;i<7;i++){indices.push(0,i,i+1);const end=(rings.length-1)*8;indices.push(end,end+i+1,end+i);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g;
}

// A broad knuckle plane, tapered wrist and shallow palm replace the round mitten.
// Finger hinges live on the rig so the same hand can open in guard and close to strike.
export function palmGeometry(){
  const positions=[],indices=[],radial=16;
  // A rounded metacarpal fan: wrist, heel, palm pad, then a tapered knuckle line.
  // The two-joint fingers and opposed thumb retain their existing anchor points.
  const rings=[[-.042,.034,.022],[-.030,.040,.024],[-.014,.048,.026],
    [.006,.049,.025],[.028,.048,.023],[.038,.044,.021],[.045,.040,.020]];
  for(const [y,w,d] of rings)for(let i=0;i<radial;i++){
    const a=i/radial*Math.PI*2,s=Math.sin(a),c=Math.cos(a),power=2/2.8;
    const x=Math.sign(s)*Math.abs(s)**power*w;
    const knuckle=Math.exp(-(((y-.028)/.014)**2))*(.5+.5*Math.cos(x/.022*Math.PI*2));
    positions.push(x,y,Math.sign(c)*Math.abs(c)**power*d*(1+.10*knuckle));
  }
  for(let r=0;r<rings.length-1;r++)for(let i=0;i<radial;i++){
    const a=r*radial+i,b=r*radial+(i+1)%radial,c=a+radial,d=b+radial;indices.push(a,b,d,a,d,c);
  }
  for(let i=1;i<radial-1;i++){indices.push(0,i+1,i);const end=(rings.length-1)*radial;indices.push(end,end+i,end+i+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g;
}

// Tailored shoulder and chest planes, with a softer waist and a distinct trapezius.
// Three bones let the garment follow the arm sockets rather than remaining a
// rigid oval while the shoulders move. All deformation stays on the GPU.
const torsoRings=[[-.13,.185,.122,2],[-.05,.195,.130,2],[.12,.202,.138,2.35],
    [.26,.242,.142,2.5],[.35,.271,.136,2.6],[.40,.280,.126,2.65],
    [.435,.258,.116,2.6],[.47,.208,.103,2.4],[.51,.140,.087,2.2],
    [.54,.092,.075,2]];

// Sample the same superellipse as the jacket. Edge piping and seams travel
// with the shoulder weights instead of standing clear of the shoulder blades.
export function jacketDepth(x,y){
  let i=1;
  while(i<torsoRings.length-1&&torsoRings[i][0]<y)i++;
  const a=torsoRings[i-1],b=torsoRings[i],t=THREE.MathUtils.clamp((y-a[0])/(b[0]-a[0]),0,1);
  const value=k=>a[k]+(b[k]-a[k])*t;
  const p=value(3);
  return value(2)*Math.max(0,1-(Math.abs(x)/value(1))**p)**(1/p);
}

export function createTorso(parent,{material,outline}){
  // A shallow ribcage, rounded deltoid and sloping trapezius keep the jacket
  // athletic without a rectangular shoulder shelf. Socket positions stay fixed.
  const rings=torsoRings;
  const radial=24,positions=[],indices=[];
  for(const [y,w,d,p] of rings)for(let i=0;i<radial;i++){
    const angle=i/radial*Math.PI*2,s=Math.sin(angle),c=Math.cos(angle);
    positions.push(Math.sign(s)*Math.abs(s)**(2/p)*w,y,Math.sign(c)*Math.abs(c)**(2/p)*d);
  }
  for(let r=0;r<rings.length-1;r++)for(let i=0;i<radial;i++){
    const a=r*radial+i,b=r*radial+(i+1)%radial,c=a+radial,d=b+radial;
    indices.push(a,b,d,a,d,c);
  }
  for(let i=1;i<radial-1;i++){
    indices.push(0,i+1,i);const end=(rings.length-1)*radial;indices.push(end,end+i,end+i+1);
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();
  function weights(g){
    const p=g.attributes.position,indices=[],weights=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i);
      const amount=THREE.MathUtils.smoothstep(Math.abs(x),.15,.265)*THREE.MathUtils.smoothstep(y,.22,.37);
      indices.push(0,x<0?1:2,0,0);weights.push(1-amount,amount,0,0);
    }
    g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(indices,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
  }
  weights(geometry);
  const mesh=new THREE.SkinnedMesh(geometry,material);mesh.name='tailored moving torso';
  mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;
  const spine=new THREE.Bone(),left=new THREE.Bone(),right=new THREE.Bone();spine.add(left,right);mesh.add(spine);parent.add(mesh);
  mesh.bind(new THREE.Skeleton([spine,left,right]));
  function bindPanel(g,m,name){
    weights(g);const panel=new THREE.SkinnedMesh(g,m);panel.name=name;panel.frustumCulled=false;
    panel.bind(mesh.skeleton,mesh.bindMatrix);parent.add(panel);return panel;
  }
  if(outline)bindPanel(geometry,outline,'tailored torso ink');
  return {mesh,bindPanel,update(side,y,z){(side<0?left:right).position.set(0,y,z);}};
}


// Tapered phalanges keep the two-joint rig while softening the bead-like silhouette.
export function fingerSegmentGeometry(){
  const rings=[[-.90,.52],[-.65,.87],[-.20,1],[.08,.99],[.35,.94],[.65,.76],[.85,.48]],n=12;
  const p=[],ix=[];
  for(const [y,r]of rings)for(let i=0;i<n;i++){
    const a=i/n*Math.PI*2,c=Math.cos(a);
    // A shallow crease on the flexing side, leaving the dorsal knuckle full.
    const crease=y===.08?.14*Math.pow(Math.max(0,c),4):0;
    p.push(Math.sin(a)*r,y,c*r*(1-crease));
  }
  for(let row=0;row<rings.length-1;row++)for(let i=0;i<n;i++){
    const a=row*n+i,b=row*n+(i+1)%n,c=a+n,d=b+n;ix.push(a,b,d,a,d,c);
  }
  const bottom=p.length/3;p.push(0,-1,0);const top=p.length/3;p.push(0,1,0);
  for(let i=0;i<n;i++){const j=(i+1)%n,last=(rings.length-1)*n;ix.push(bottom,j,i,top,last+i,last+j);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
