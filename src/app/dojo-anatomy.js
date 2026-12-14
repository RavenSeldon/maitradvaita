import * as THREE from '../../xi/vendor/three.min.js';

// Original continuous two-bone surfaces. Joint skinning replaces intersecting
// cylinders and ball joints; the existing IK still owns every joint position.
export function createLimb(parent,{name,upper,lower,rings,materials,split=1,outline=null}) {
  const radial=16,length=upper+lower,joint=upper/length;
  const positions=[],uv=[],indices=[],skinIndex=[],skinWeight=[];
  for(const [t,width,depth] of rings){
    const blend=THREE.MathUtils.smoothstep(t,joint-.085,joint+.085);
    for(let i=0;i<=radial;i++){
      const angle=i/radial*Math.PI*2;
      positions.push(Math.sin(angle)*width,t*length,Math.cos(angle)*depth);
      uv.push(i/radial,t);skinIndex.push(0,1,0,0);skinWeight.push(1-blend,blend,0,0);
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
  const mesh=new THREE.SkinnedMesh(geometry,materials);mesh.name=name;
  // Bounds would otherwise describe the straight bind pose during a deep dodge.
  mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;
  const shoulder=new THREE.Bone(),elbow=new THREE.Bone();shoulder.add(elbow);elbow.position.y=upper;
  mesh.add(shoulder);parent.add(mesh);mesh.bind(new THREE.Skeleton([shoulder,elbow]));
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
  const positions=[],indices=[],section=[[-1,-.6],[-.72,-1],[.72,-1],[1,-.6],[1,.6],[.72,1],[-.72,1],[-1,.6]];
  const rings=[[-.042,.034,.022],[-.014,.048,.026],[.028,.048,.023],[.045,.040,.020]];
  for(const [y,w,d] of rings)for(const [x,z] of section)positions.push(x*w,y,z*d);
  for(let r=0;r<rings.length-1;r++)for(let i=0;i<8;i++){
    const a=r*8+i,b=r*8+(i+1)%8,c=a+8,d=b+8;indices.push(a,d,b,a,c,d);
  }
  for(let i=1;i<7;i++){indices.push(0,i,i+1);const end=(rings.length-1)*8;indices.push(end,end+i+1,end+i);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
