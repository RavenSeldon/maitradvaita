// Presentation-only motion. The caller supplies bout time; pause never advances it.
export const smooth = n => { const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t); };
export const damp = (current,target,dt,rate=22) => current+(target-current)*(1-Math.exp(-rate*Math.max(0,dt)));
export function turnToward(current,target,dt){return current+Math.atan2(Math.sin(target-current),Math.cos(target-current))*(1-Math.exp(-20*Math.max(0,dt)));}

// Feet remain in world space during contact. A short lifted step catches the stance
// up with movement, including sideways and backward movement, rather than skating.
export function createFootwork(){
  let previous=null,feet=[],reachLimit=.48;
  return function update({time,x,z,heading,scale=1,reduced=false,dodge=false,toeAngles=[0,0]}){
    const c=Math.cos(heading),s=Math.sin(heading);
    const targets=[-1,1].map(side=>({x:x+(side*.18*c-side*.24*s)*scale,z:z+(-side*.18*s-side*.24*c)*scale,y:.075*scale,heading:heading+toeAngles[side<0?0:1]}));
    const dt=previous?Math.max(0,Math.min(.1,time-previous.time)):0;
    const reset=!previous||time<previous.time||Math.hypot(x-previous.x,z-previous.z)>1.8||reduced;
    if(reset){feet=targets.map(p=>({...p,from:{...p},to:{...p},progress:1}));reachLimit=dodge?.58:.48;}
    else if(dt>0){
      const vx=(x-previous.x)/dt,vz=(z-previous.z)/dt,speed=Math.hypot(vx,vz);
      for(const foot of feet){
        if(foot.progress<1){foot.progress=Math.min(1,foot.progress+dt/foot.duration);const t=smooth(foot.progress);foot.x=foot.from.x+(foot.to.x-foot.from.x)*t;foot.z=foot.from.z+(foot.to.z-foot.from.z)*t;foot.y=.075*scale+Math.sin(Math.PI*foot.progress)**2*foot.lift*scale;foot.heading=foot.fromHeading+Math.atan2(Math.sin(foot.toHeading-foot.fromHeading),Math.cos(foot.toHeading-foot.fromHeading))*t;}
      }
      const errors=feet.map((foot,i)=>Math.hypot(targets[i].x-foot.x,targets[i].z-foot.z));
      // Open with the foot on the travel side, then bring the trailing foot
      // underneath the hips. Error priority still catches a lagging support foot.
      const travelLead=feet.map(foot=>(foot.x-x)*vx+(foot.z-z)*vz);
      const first=Math.abs(errors[0]-errors[1])<.07*scale&&speed>.1
        ?(travelLead[0]>=travelLead[1]?0:1):(errors[0]>=errors[1]?0:1);
      const order=[first,1-first];
      for(const i of order){const foot=feet[i],other=feet[1-i];
        if(foot.progress===1&&errors[i]>(dodge?.14:speed>.1?.22:.12)*scale&&other.progress===1){
          foot.from={x:foot.x,y:foot.y,z:foot.z};foot.to={...targets[i],x:targets[i].x+Math.max(-.16,Math.min(.16,vx*.035)),z:targets[i].z+Math.max(-.16,Math.min(.16,vz*.035))};foot.fromHeading=foot.heading;foot.toHeading=targets[i].heading;foot.progress=0;foot.duration=dodge?.075:Math.max(.10,.17-speed*.012);foot.lift=dodge?.045:.105;
        }
      }
    }
    // The dash can outrun a full walking stride. A low supporting skid keeps the
    // ankle within anatomical reach instead of stretching the knee behind the body.
    // Let the widened dodge stance settle instead of snapping a planted ankle inward.
    if(!reset&&dt>0)reachLimit=dodge?.58:damp(reachLimit,.48,dt,10);
    if(!reset&&dt>0)for(const foot of feet){
      const dx=foot.x-x,dz=foot.z-z,distance=Math.hypot(dx,dz),reach=reachLimit*scale;
      if(distance>reach){foot.x=x+dx/distance*reach;foot.z=z+dz/distance*reach;}
    }
    previous={time,x,z};
    return feet.map(p=>({x:p.x,y:p.y,z:p.z,planted:p.progress===1,swing:p.progress===1?0:p.progress,heading:p.heading}));
  };
}

// Contact-hold rhythm adapted from Baracus / Claude's offered timing kit
// (660b1b5, 66c1e54). Codex keeps continuous transitions instead of stepped frames.
// Contact still coincides with the simulation boundary; only presentation changes.
export const STRIKE_CONTACT_HOLD = .09;
export function strikePose({elapsed:t,windup:w,active:a,recovery:r}) {
  if(t<0 || t>=w+a+r)return {coil:0,reach:0};
  const sendTime=Math.min(w,.08),hold=w-sendTime;
  if(t<w){
    const send=smooth((t-hold)/Math.max(.001,sendTime));
    return {coil:smooth(t/Math.max(.001,Math.min(.05,hold)))*(1-send)-.2*send,reach:send};
  }
  const contact=Math.min(STRIKE_CONTACT_HOLD,a*.75);
  if(t<w+contact)return {coil:-.2,reach:1};
  if(t<w+a){const follow=smooth((t-w-contact)/Math.max(.001,a-contact));return {coil:-.2+.08*follow,reach:1-.18*follow};}
  const settle=smooth((t-w-a)/r);return {coil:-.12*(1-settle),reach:.82*(1-settle)};
}

// Equal-length two-bone IK with a forward pole, including lateral foot movement.
export function solveKnee(hip,foot,length=.49,pole=[0,0,1]) {
  const delta=foot.map((n,i)=>n-hip[i]),distance=Math.max(.0001,Math.hypot(...delta));
  const axis=delta.map(n=>n/distance);
  // Follow the toe direction while keeping a stable bend plane near alignment.
  const alignment=pole.reduce((sum,n,i)=>sum+n*axis[i],0);
  if(Math.abs(alignment)>.98)pole=Math.abs(axis[0])<.9?[1,0,0]:[0,1,0];
  const dot=pole.reduce((sum,n,i)=>sum+n*axis[i],0),perpendicular=pole.map((n,i)=>n-dot*axis[i]);
  const size=Math.hypot(...perpendicular),bend=Math.sqrt(Math.max(0,length*length-distance*distance/4));
  return hip.map((n,i)=>(n+foot[i])/2+perpendicular[i]/size*bend);
}

// Shift the pelvis over the supporting leg; acceleration tilts the upper body, while
// braking settles it back over the stance. All values come from simulation time.
export function createWeightShift(){
  let previous=null,velocity={x:0,z:0},contacts=[],landedAt=-99,landingStrength=0,pose={x:0,z:0,drop:0,pitch:0,roll:0,twist:0};
  const clamp=(v,limit)=>Math.max(-limit,Math.min(limit,v));
  return ({time,x,z,heading,feet,reduced=false})=>{
    const reset=!previous||time<previous.time||Math.hypot(x-previous.x,z-previous.z)>1.8;
    const dt=reset?0:Math.max(0,Math.min(.1,time-previous.time));
    if(reset||reduced){velocity={x:0,z:0};contacts=feet.map(f=>f.planted);landedAt=-99;landingStrength=0;pose={x:0,z:0,drop:0,pitch:0,roll:0,twist:0};}
    else if(dt>0){
      const vx=clamp((x-previous.x)/dt,9),vz=clamp((z-previous.z)/dt,9);
      const ax=clamp((vx-velocity.x)/dt,28),az=clamp((vz-velocity.z)/dt,28);
      if(feet.some((foot,i)=>foot.planted&&contacts[i]===false)){
        landedAt=time;landingStrength=Math.min(1,.2+Math.hypot(velocity.x,velocity.z)/4);
      }
      contacts=feet.map(f=>f.planted);velocity={x:vx,z:vz};
      const landingAge=time-landedAt;
      const landingLoad=smooth(landingAge/.055)*(1-smooth((landingAge-.055)/.165))*landingStrength;
      const c=Math.cos(heading),s=Math.sin(heading),side=vx*c-vz*s,forward=vx*s+vz*c;
      const sideA=ax*c-az*s,forwardA=ax*s+az*c;
      // Transfer load through toe-off and heel contact instead of switching
      // the pelvis target abruptly when a planted boolean flips.
      const loads=feet.map(f=>f.planted?1:f.swing===undefined?0:1-smooth(Math.min(f.swing,1-f.swing)/.22));
      const total=Math.max(.001,loads.reduce((sum,n)=>sum+n,0));
      const support=feet.reduce((point,f,i)=>({x:point.x+f.x*loads[i]/total,z:point.z+f.z*loads[i]/total}),{x:0,z:0});
      const single=1-Math.min(...loads);
      const target={
        x:clamp(support.x*.34+side*.009,.10),
        z:clamp(support.z*.26+forward*.007,.09),
        drop:Math.min(.085,Math.hypot(vx,vz)*.009+single*.014+landingLoad*.035),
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

// Accept the stop through the knees before rising into the next stance. The
// envelope has no value or velocity jump at either end and owns no game time.
export function dodgeBrakeLoad(age){
  if(age<=0||age>=.36)return 0;
  const t=age/.07;
  return t*t*Math.exp(2-2*t)*(1-smooth((age-.22)/.14));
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
      return {amount,brake:reduced||wasDashing?0:dodgeBrakeLoad(time-landedAt),side:(direction.x*c-direction.z*s)*amount,forward:(direction.x*s+direction.z*c)*amount};
    }
  };
}

// Ribs finish unwinding just after the hand returns. Contact and the end of
// recovery stay exact; this adds no independent timer or change to hit windows.
export function strikeTorsoReach(kata){
  if(!kata)return 0;
  const reach=strikePose(kata).reach;
  if(!kata||kata.stage===2||!(kata.recovery>0))return reach;
  const phase=(kata.elapsed-kata.windup-kata.active)/kata.recovery;
  if(phase<=0||phase>=1)return reach;
  return .82*(1-smooth(Math.pow(phase,1.25)));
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
  let previous=null,pose={left:0,right:0,leftElbow:0,rightElbow:0,leftLift:0,rightLift:0,twist:0};
  const clamp=(n,limit)=>Math.max(-limit,Math.min(limit,n));
  return ({time,feet,moving=0,reduced=false})=>{
    const reset=previous===null||time<previous,dt=reset?0:Math.max(0,Math.min(.1,time-previous));
    if(reset||reduced)pose={left:0,right:0,leftElbow:0,rightElbow:0,leftLift:0,rightLift:0,twist:0};
    else if(dt>0){
      const amount=Math.max(0,Math.min(1,moving)),[left,right]=feet;
      const target={left:clamp((right.z+.24)*.6,.075)*amount,right:clamp((left.z-.24)*.6,.075)*amount,
        leftLift:Math.max(0,right.y-.075)*.25*amount,rightLift:Math.max(0,left.y-.075)*.25*amount,
        twist:clamp((left.z-.24)-(right.z+.24),.45)*.17*amount};
      target.leftElbow=target.left;target.rightElbow=target.right;
      for(const key of Object.keys(pose)){
        const rate=key.endsWith('Elbow')?22:key==='left'?10:key==='right'?12:14;
        pose[key]=damp(pose[key],target[key],dt,rate);
      }
    }
    previous=time;return {...pose};
  };
}


// Keep the lowest edge of a rolling boot at its existing contact height.
// Heel lift changes the ankle position, so both the shoe and leg IK agree.
export function bootRollLift(angle){
  return .055*(Math.cos(angle)-1)+(angle>=0?.215:-.13)*Math.sin(angle);
}

// Garment hems trail the body's turn and settle through recovery. Driven only by
// bout time: repainting a paused pose cannot move them, and Stillness removes sway.
export function createClothFlow(){
  let previous=null,pose={pitch:0,turn:0,roll:0};
  return ({time,pitch=0,turn=0,roll=0,reduced=false})=>{
    const reset=previous===null||time<previous,dt=reset?0:Math.max(0,Math.min(.1,time-previous));
    if(reset||reduced)pose={pitch:0,turn:0,roll:0};
    else if(dt>0){
      for(const [key,target] of Object.entries({pitch,turn,roll}))pose[key]=damp(pose[key],Math.max(-.24,Math.min(.24,target)),dt,10);
    }
    previous=time;return {...pose};
  };
}

// Hips begin committing before the hand's final extension. This affects only
// presentation: the authored wind-up boundary still owns the instant of impact.
export function strikeWeight(kata){
  if(!kata||kata.elapsed<0)return 0;
  if(kata.elapsed<kata.windup){
    const lead=Math.min(.12,kata.windup);
    return smooth((kata.elapsed-(kata.windup-lead))/Math.max(.001,lead));
  }
  return strikePose(kata).reach;
}

// Offset the ankle around a fixed toe (positive roll) or heel (negative roll).
// Use YXZ rotation on the shoe: pitch first, then yaw. The knee follows the same
// shifted ankle, so a planted rear-foot pivot cannot drag the toes across the mat.
export function bootPivotOffset(baseYaw,yaw,roll){
  const contactZ=roll>=0?.215:-.13;
  const turnedZ=-.055*Math.sin(roll)+contactZ*Math.cos(roll);
  return {x:Math.sin(baseYaw)*contactZ-Math.sin(yaw)*turnedZ,
    y:bootRollLift(roll),z:Math.cos(baseYaw)*contactZ-Math.cos(yaw)*turnedZ};
}

// Lift the knee before extension and fold it again on recovery. The added
// chamber is zero throughout contact, preserving the authored strike endpoint.
export function kickChamber(kata){
  if(!kata||kata.stage!==2||kata.elapsed<0)return 0;
  const {elapsed:t,windup:w,active:a,recovery:r}=kata;
  if(t<w){
    const start=Math.max(0,w-.28),send=Math.max(start,w-.08);
    return smooth((t-start)/Math.max(.001,send-start))*(1-smooth((t-send)/Math.max(.001,w-send)));
  }
  const phase=(t-w-a)/Math.max(.001,r);
  return phase>0&&phase<1?.65*Math.sin(Math.PI*smooth(phase)):0;
}

// A short compression followed by a longer release, evaluated on bout time.
// Zero at the contact boundary; never adds hit-stop, delay or gameplay knockback.
export function contactLoad(time,contact,reduced=false){
  if(!contact||reduced)return 0;
  const age=time-contact.at;
  if(age<=0||age>=.6)return 0;
  const t=age/.055;
  return Math.max(0,Math.min(1.1,contact.strength))*t*Math.exp(1-t)*(1-smooth((age-.4)/.2));
}


// Close the outer fingers slightly ahead of the index; all meet the same
// authored open/closed endpoints. Driven by the existing hand blend, not time.
export function fingerClosure(open,index){
  const spread=Math.max(0,Math.min(1,open)),closed=1-spread;
  const curl=smooth(closed+(index-1.5)*.18*closed*(1-closed));
  const distal=smooth(closed+(index-1.5)*.12*closed*(1-closed));
  return {base:.20+1.15*curl,tip:.10+.85*distal,spread:spread*(index-1.5)*-.045};
}


// Player outcomes arrive already committed. Bridge only those abrupt entries
// from the sampled pose; authored wind-ups and hit windows keep their own keys.
// This is a 50 ms visual arrival, not input delay or simulation hit-stop.
export function createStrikeArrival(){
  let previousTime=null,previousKata=null,started=-Infinity,from=null,amount=1;
  return ({time,kata=null,reduced=false,pose})=>{
    const reset=previousTime===null||time<previousTime;
    if(reset||reduced){started=-Infinity;from=null;amount=1;}
    else if(time===previousTime)return {amount,from};
    else{
      const fresh=kata&&(!previousKata||kata.hand!==previousKata.hand||kata.stage!==previousKata.stage||kata.elapsed<previousKata.elapsed-1e-6);
      if(fresh){
        const committed=kata.elapsed>=kata.windup&&kata.elapsed<kata.windup+kata.active;
        started=committed?time:-Infinity;from=committed?{...pose}:null;
      }
      if(!kata){started=-Infinity;from=null;}
      amount=smooth((time-started)/.05);
      if(amount===1)from=null;
    }
    previousTime=time;previousKata=kata?{hand:kata.hand,stage:kata.stage,elapsed:kata.elapsed}:null;
    return {amount,from};
  };
}

// The knees catch the impact after the upper-body recoil, then release more
// slowly. The same confirmed contact and bout clock own both phases.
export function contactSettle(time,contact,reduced=false){
  if(!contact||reduced)return 0;
  const age=time-contact.at;
  if(age<=0||age>=.52)return 0;
  return Math.max(0,Math.min(1.1,contact.strength))*smooth(age/.11)*(1-smooth((age-.11)/.41));
}

// A perfect guard redirects force outward instead of collapsing backward.
// Bounded on bout time, zero at contact/end and disabled under reduced motion.
export function parryDeflect(time,contact,reduced=false){
  if(!contact||reduced||contact.kind!=='guard'||!contact.perfect)return 0;
  const age=time-contact.at;
  if(age<=0||age>=.42)return 0;
  const t=age/.05;
  return t*Math.exp(1-t)*(1-smooth((age-.24)/.18));
}

// Stillpoint Release: a brief grounded gather followed by an open double-palm
// push, evaluated strictly from the bout's 0.5 s release countdown.
export function releaseWave(release,reduced=false){
  if(reduced||!(release>0)||release>=.5)return {gather:0,burst:0};
  const elapsed=.5-release;
  const gather=smooth(elapsed/.035)*(1-smooth((elapsed-.035)/.045));
  const burst=smooth((elapsed-.04)/.07)*(1-smooth((elapsed-.26)/.24));
  return {gather,burst};
}

// Presentation-only player strike cadence: chains lead palm, rear cross, close
// driving elbow and chambered kick within a live exchange, and elevates earned
// counters into decisive elbow/kick answers without altering combat timing.
const COMBO_SEQUENCE=[
  {stage:0,hand:-1},
  {stage:0,hand:1},
  {stage:1,hand:-1},
  {stage:2,hand:1},
];
export function createComboFlow(){
  let lastTime=0,lastRound=null,lastSlash=0,hadToken=false,attackAt=-99,beat=0,counterBeat=0,activePose=COMBO_SEQUENCE[0];
  return s=>{
    const reset=s.time<lastTime||(lastRound!==null&&s.round!==lastRound)||s.phase==='ready';
    if(reset){attackAt=-99;lastSlash=s.player.slash;beat=0;counterBeat=0;activePose=COMBO_SEQUENCE[0];hadToken=Boolean(s.player.token);}
    if(s.player.slash>lastSlash){
      const counter=hadToken&&!s.player.token;
      if(counter){
        activePose=counterBeat%2===0?{stage:1,hand:1}:{stage:2,hand:-1};
        counterBeat++;
        beat=1;
      }else{
        const chained=s.time-attackAt<=1.15;
        if(!chained)beat=0;
        activePose=COMBO_SEQUENCE[beat%COMBO_SEQUENCE.length];
        beat++;
      }
      attackAt=s.time-.12;
    }
    lastTime=s.time;lastRound=s.round;lastSlash=s.player.slash;hadToken=Boolean(s.player.token);
    if(s.time-attackAt>=.5)return null;
    return {stage:activePose.stage,hand:activePose.hand,elapsed:s.time-attackAt,windup:.12,active:.18,recovery:.2};
  };
}

// Cinematic Dune × Cyberwakanda lighting response on existing hall lights.
// Driven strictly by bout state (never wall-clock or strobing); quiet mode holds baseline.
export function dojoLightingMood(s,quiet=false){
  const base={key:3.2,rim:2.8,violetRim:1.5,fog:.025,lampGlow:0,counterGlow:false};
  if(!s)return base;
  const lit=s.phase==='won'?8:Math.max(0,Math.min(8,s.parries||0));
  const counterGlow=Boolean(s.phase==='playing'&&s.player?.token);
  if(quiet)return {...base,counterGlow};
  const warmth=lit/8;
  const burst=releaseWave(s.player?.release||0,false).burst;
  const lampGlow=warmth*(.85+.15*Math.sin((s.time||0)*1.4));
  return {
    key:base.key+warmth*.36+burst*.55,
    rim:base.rim+burst*.45+(counterGlow?.18:0),
    violetRim:base.violetRim+burst*.25,
    fog:base.fog-warmth*.0025,
    lampGlow,
    counterGlow,
  };
}
