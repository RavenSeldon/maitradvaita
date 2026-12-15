import * as THREE from '../../xi/vendor/three.min.js';

const point=new THREE.Vector3();
// Sample the existing sole in fighter-local coordinates. A soft height weighting
// shifts the contact patch toward the planted toe or heel without snapping.
export function bootContact(sole){
  sole.updateMatrix();
  const positions=sole.geometry.attributes.position;
  let lowest=Infinity;
  for(let i=0;i<positions.count;i++){
    point.fromBufferAttribute(positions,i).applyMatrix4(sole.matrix);
    lowest=Math.min(lowest,point.y);
  }
  let x=0,z=0,total=0;
  for(let i=0;i<positions.count;i++){
    point.fromBufferAttribute(positions,i).applyMatrix4(sole.matrix);
    const weight=Math.exp(-(point.y-lowest)/.014);
    x+=point.x*weight;z+=point.z*weight;total+=weight;
  }
  const clearance=Math.max(0,lowest-.02);
  return {x:x/total,z:z/total,yaw:sole.rotation.y,
    width:.26,length:.18+.31*Math.exp(-Math.abs(sole.rotation.x)*9),
    opacity:1-THREE.MathUtils.smoothstep(clearance,.012,.14)};
}
