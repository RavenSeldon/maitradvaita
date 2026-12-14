// Presentation-only motion. The caller supplies bout time; pause never advances it.
export const smooth = n => { const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t); };
export const damp = (current,target,dt,rate=22) => current+(target-current)*(1-Math.exp(-rate*Math.max(0,dt)));
export function turnToward(current,target,dt){return current+Math.atan2(Math.sin(target-current),Math.cos(target-current))*(1-Math.exp(-20*Math.max(0,dt)));}

// Feet remain in world space during contact. A short lifted step catches the stance
// up with movement, including sideways and backward movement, rather than skating.
export function createFootwork(){
  let previous=null,feet=[];
  return function update({time,x,z,heading,scale=1,reduced=false,dodge=false}){
    const c=Math.cos(heading),s=Math.sin(heading);
    const targets=[-1,1].map(side=>({x:x+(side*.18*c-side*.24*s)*scale,z:z+(-side*.18*s-side*.24*c)*scale,y:.075*scale,heading}));
    const dt=previous?Math.max(0,Math.min(.1,time-previous.time)):0;
    const reset=!previous||time<previous.time||Math.hypot(x-previous.x,z-previous.z)>1.8||reduced;
    if(reset)feet=targets.map(p=>({...p,from:{...p},to:{...p},progress:1}));
    else if(dt>0){
      const vx=(x-previous.x)/dt,vz=(z-previous.z)/dt,speed=Math.hypot(vx,vz);
      for(const foot of feet){
        if(foot.progress<1){foot.progress=Math.min(1,foot.progress+dt/foot.duration);const t=smooth(foot.progress);foot.x=foot.from.x+(foot.to.x-foot.from.x)*t;foot.z=foot.from.z+(foot.to.z-foot.from.z)*t;foot.y=.075*scale+Math.sin(Math.PI*foot.progress)*foot.lift*scale;foot.heading=foot.fromHeading+Math.atan2(Math.sin(foot.toHeading-foot.fromHeading),Math.cos(foot.toHeading-foot.fromHeading))*t;}
      }
      const errors=feet.map((foot,i)=>Math.hypot(targets[i].x-foot.x,targets[i].z-foot.z));
      const order=errors[0]>=errors[1]?[0,1]:[1,0];
      for(const i of order){const foot=feet[i],other=feet[1-i];
        if(foot.progress===1&&errors[i]>(dodge?.14:speed>.1?.22:.12)*scale&&other.progress===1){
          foot.from={x:foot.x,y:foot.y,z:foot.z};foot.to={...targets[i],x:targets[i].x+Math.max(-.16,Math.min(.16,vx*.035)),z:targets[i].z+Math.max(-.16,Math.min(.16,vz*.035))};foot.fromHeading=foot.heading;foot.toHeading=heading;foot.progress=0;foot.duration=dodge?.075:Math.max(.10,.17-speed*.012);foot.lift=dodge?.045:.105;
        }
      }
    }
    // The dash can outrun a full walking stride. A low supporting skid keeps the
    // ankle within anatomical reach instead of stretching the knee behind the body.
    if(!reset&&dt>0)for(const foot of feet){
      const dx=foot.x-x,dz=foot.z-z,distance=Math.hypot(dx,dz),reach=(dodge?.58:.48)*scale;
      if(distance>reach){foot.x=x+dx/distance*reach;foot.z=z+dz/distance*reach;}
    }
    previous={time,x,z};
    return feet.map(p=>({x:p.x,y:p.y,z:p.z,planted:p.progress===1,swing:p.progress===1?0:p.progress,heading:p.heading}));
  };
}

// Contact is the wind-up boundary, matching the simulation's instant of impact.
// Follow-through keeps its weight into recovery instead of snapping to idle.
export function strikePose({elapsed:t,windup:w,active:a,recovery:r}) {
  if(t<0 || t>=w+a+r)return {coil:0,reach:0};
  if(t<w){const send=smooth((t-Math.max(0,w-.08))/Math.min(w,.08));return {coil:smooth(t/Math.max(.001,w-.08))*(1-send),reach:send};}
  if(t<w+a){const follow=smooth((t-w)/a);return {coil:-.12*follow,reach:1-.28*follow};}
  const settle=smooth((t-w-a)/r);return {coil:-.12*(1-settle),reach:.72*(1-settle)};
}

// Equal-length two-bone IK with a forward pole, including lateral foot movement.
export function solveKnee(hip,foot,length=.49) {
  const delta=foot.map((n,i)=>n-hip[i]),distance=Math.max(.0001,Math.hypot(...delta));
  const axis=delta.map(n=>n/distance);
  let pole=[0,0,1];if(Math.abs(axis[2])>.98)pole=[1,0,0];
  const dot=pole.reduce((sum,n,i)=>sum+n*axis[i],0),perpendicular=pole.map((n,i)=>n-dot*axis[i]);
  const size=Math.hypot(...perpendicular),bend=Math.sqrt(Math.max(0,length*length-distance*distance/4));
  return hip.map((n,i)=>(n+foot[i])/2+perpendicular[i]/size*bend);
}

// Shift the pelvis over the supporting leg; acceleration tilts the upper body, while
// braking settles it back over the stance. All values come from simulation time.
export function createWeightShift(){
  let previous=null,velocity={x:0,z:0},pose={x:0,z:0,drop:0,pitch:0,roll:0,twist:0};
  const clamp=(v,limit)=>Math.max(-limit,Math.min(limit,v));
  return ({time,x,z,heading,feet,reduced=false})=>{
    const reset=!previous||time<previous.time||Math.hypot(x-previous.x,z-previous.z)>1.8;
    const dt=reset?0:Math.max(0,Math.min(.1,time-previous.time));
    if(reset||reduced){velocity={x:0,z:0};pose={x:0,z:0,drop:0,pitch:0,roll:0,twist:0};}
    else if(dt>0){
      const vx=clamp((x-previous.x)/dt,9),vz=clamp((z-previous.z)/dt,9);
      const ax=clamp((vx-velocity.x)/dt,28),az=clamp((vz-velocity.z)/dt,28);
      velocity={x:vx,z:vz};
      const c=Math.cos(heading),s=Math.sin(heading),side=vx*c-vz*s,forward=vx*s+vz*c;
      const sideA=ax*c-az*s,forwardA=ax*s+az*c;
      const support=feet.filter(f=>f.planted),one=support.length===1?support[0]:null;
      const target={
        x:clamp((one?one.x*.34:0)+side*.009,.10),
        z:clamp((one?one.z*.26:0)+forward*.007,.09),
        drop:Math.min(.065,Math.hypot(vx,vz)*.009+(one?.014:0)),
        pitch:clamp(forward*.018+forwardA*.0025,.14),
        roll:clamp(-side*.025-sideA*.003,.16),
        twist:clamp(-side*.018,.09),
      };
      for(const key of Object.keys(pose))pose[key]=damp(pose[key],target[key],dt,key==='drop'?16:12);
    }
    previous={time,x,z};return {...pose};
  };
}

// Keep both arm segments their actual length. The preferred elbow plane follows
// the guard / strike; an unreachable hand target is brought back to full extension.
export function solveArm(shoulder,target,pole,upper=.31,fore=.30){
  const delta=target.map((n,i)=>n-shoulder[i]),raw=Math.hypot(...delta);
  const axis=raw>1e-8?delta.map(n=>n/raw):[0,0,1];
  const reach=Math.max(Math.abs(upper-fore)+.005,Math.min(upper+fore-.008,raw));
  const hand=shoulder.map((n,i)=>n+axis[i]*reach);
  const hint=pole.map((n,i)=>n-shoulder[i]);
  const dot=hint.reduce((sum,n,i)=>sum+n*axis[i],0);
  let normal=hint.map((n,i)=>n-axis[i]*dot),size=Math.hypot(...normal);
  if(size<1e-6){const fallback=Math.abs(axis[1])<.9?[0,-1,0]:[1,0,0];const d=fallback.reduce((sum,n,i)=>sum+n*axis[i],0);normal=fallback.map((n,i)=>n-axis[i]*d);size=Math.hypot(...normal);}
  const along=(upper*upper-fore*fore+reach*reach)/(2*reach),bend=Math.sqrt(Math.max(0,upper*upper-along*along));
  const elbow=shoulder.map((n,i)=>n+axis[i]*along+normal[i]/size*bend);
  return{elbow,hand};
}

// Quiet asymmetry rather than a static mannequin guard. No random motion or clock
// outside the bout; reduced motion removes the secondary breathing/hand adjustments.
export function readyPose(time,{guard=0,moving=0,reduced=false,rival=false}={}){
  if(reduced)return{shift:0,turn:0,lead:0,rear:0,shoulder:0};
  const t=time*1.7+(rival?1.8:0),quiet=(1-guard*.8)*(1-moving*.6);
  return{shift:Math.sin(t)*.015*quiet,turn:Math.sin(t*.7)*.035*quiet,lead:Math.sin(t+.8)*.025*quiet,rear:Math.sin(t+.8+Math.PI*.65)*.018*quiet,shoulder:Math.sin(t)*.012};
}

// Carry the direction and compression of an evade through its landing. Direction
// is stored in world space so turning toward the rival cannot flip the recovery.
export function createDodgeFlow(){
  let previous=null,wasDashing=false,landedAt=-99,direction={x:0,z:-1},amount=0;
  return ({time,dash=null,heading=0,reduced=false})=>{
    const reset=previous===null||time<previous;
    const dt=reset?0:Math.max(0,Math.min(.1,time-previous));
    if(reset){wasDashing=false;landedAt=-99;amount=0;direction={x:0,z:-1};}
    if(!reset&&dt===0&&!reduced)return pose();
    if(dash){
      const length=Math.hypot(dash.x??0,dash.z??0);
      if(length>1e-6)direction={x:dash.x/length,z:dash.z/length};
      else if(!wasDashing)direction={x:-Math.sin(heading),z:-Math.cos(heading)};
    }else if(wasDashing)landedAt=time;
    const landing=Math.max(0,time-landedAt);
    const target=dash?1-.35*smooth(((dash.t??0)-.10)/.14):.65*(1-smooth(landing/.18));
    amount=reduced?0:reset?target:damp(amount,target,dt,dash?42:24);
    previous=time;wasDashing=!!dash;
    return pose();
    function pose(){
      const c=Math.cos(heading),s=Math.sin(heading);
      return {amount,side:(direction.x*c-direction.z*s)*amount,forward:(direction.x*s+direction.z*c)*amount};
    }
  };
}

// A soft inward return to the cheek, rather than retracing the outbound punch.
// Zero at both recovery boundaries keeps contact and the next action unchanged.
export function strikeReturnArc(kata){
  if(!kata||kata.stage===2||!(kata.recovery>0))return 0;
  const phase=(kata.elapsed-kata.windup-kata.active)/kata.recovery;
  return phase<=0||phase>=1?0:Math.sin(Math.PI*smooth(phase));
}


// Upper-body travel follows the real stance rather than a looping walk animation.
// A trailing foot draws the opposite elbow back; lifted steps softly counter-turn
// the ribs. Guard, strike and evade poses can take over without discontinuities.
export function createStrideFlow(){
  let previous=null,pose={left:0,right:0,leftLift:0,rightLift:0,twist:0};
  const clamp=(n,limit)=>Math.max(-limit,Math.min(limit,n));
  return ({time,feet,moving=0,reduced=false})=>{
    const reset=previous===null||time<previous,dt=reset?0:Math.max(0,Math.min(.1,time-previous));
    if(reset||reduced)pose={left:0,right:0,leftLift:0,rightLift:0,twist:0};
    else if(dt>0){
      const amount=Math.max(0,Math.min(1,moving)),[left,right]=feet;
      const target={left:clamp((right.z+.24)*.6,.075)*amount,right:clamp((left.z-.24)*.6,.075)*amount,
        leftLift:Math.max(0,right.y-.075)*.25*amount,rightLift:Math.max(0,left.y-.075)*.25*amount,
        twist:clamp((left.z-.24)-(right.z+.24),.45)*.17*amount};
      for(const key of Object.keys(pose))pose[key]=damp(pose[key],target[key],dt,14);
    }
    previous=time;return {...pose};
  };
}


// Keep the lowest edge of a rolling boot at its existing contact height.
// Heel lift changes the ankle position, so both the shoe and leg IK agree.
export function bootRollLift(angle){
  return .055*(Math.cos(angle)-1)+(angle>=0?.215:-.13)*Math.sin(angle);
}
