import * as THREE from '../../xi/vendor/three.min.js';

// Grounded, pose-aware framing. Joint envelopes travel with the actual rig rather
// than fitting a large world-aligned box around every possible pose at once.
export const DOJO_VIEW = new THREE.Vector3(.08,.20,1).normalize();
const right=new THREE.Vector3(1,0,-.08).normalize();
const up=new THREE.Vector3().crossVectors(DOJO_VIEW,right).normalize();
const relative=new THREE.Vector3();
export function dojoCameraDistance(envelopes,focus,aspect){
  // Reserve four percent on every edge, including the nearest side of each sphere.
  const tanV=Math.tan(THREE.MathUtils.degToRad(21))*.92,tanH=tanV*aspect;
  let distance=4.2;
  for(const {center,radius} of envelopes){
    relative.copy(center).sub(focus);
    const depth=relative.dot(DOJO_VIEW);
    distance=Math.max(distance,
      depth+Math.abs(relative.dot(right))/tanH+radius*Math.hypot(1,1/tanH),
      depth+Math.abs(relative.dot(up))/tanV+radius*Math.hypot(1,1/tanV));
  }
  return distance;
}

// A short outward-frame hold lets a strike finish before the lens comes back in.
// The bout clock owns the hold, so pausing cannot spend it. Expanding immediately
// still protects the exact pose envelopes, including a resize while paused.
export function createDojoFrameHold(){
  let previous=null,distance=0,holdUntil=0;
  return ({time,required,reduced=false,reset=false})=>{
    if(previous===null||time<previous||reset||reduced){
      distance=required;holdUntil=time;
    }else if(required>distance){
      distance=required;holdUntil=time+.18;
    }else if(time>previous){
      const releaseTime=Math.min(.1,time-previous,Math.max(0,time-holdUntil));
      distance+=(required-distance)*(1-Math.exp(-5*releaseTime));
    }
    previous=time;
    return distance;
  };
}
