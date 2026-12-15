// Rooftop locomotion helpers. Presentation never writes physics or spends Àṣẹ.
const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
const smooth = n => { const k = clamp(n); return k * k * (3 - 2 * k); };

// Preserve the current keyboard speed and the 17 m/s ceiling; remove the phone's
// discontinuity at 85% stick travel. Direction already carries stick magnitude.
export function cityTravelSpeed(magnitude, analog = false, sprint = false) {
  return analog && !sprint ? 10.5 + 6.5 * smooth((magnitude - .65) / .35)
    : sprint || magnitude > .85 ? 17 : 10.5;
}

export function followCityHeading({ face, yaw, lean, speed, dt }) {
  if (dt <= 0) return { face, lean };
  let turn = Math.atan2(Math.sin(yaw - face), Math.cos(yaw - face));
  // Pick a consistent side at a near-exact reversal, even with thumb noise.
  if (turn < -Math.PI + .04) turn += Math.PI * 2;
  const middle = turn * Math.exp(-8 * dt);
  const quietTurn = Math.sign(middle) * Math.max(0, Math.abs(middle) - .105);
  const bank = -Math.sin(quietTurn) * speed * .05;
  return {
    face: face + turn * (1 - Math.exp(-16 * dt)),
    lean: lean + (clamp(bank, -.35, .35) - lean) * (1 - Math.exp(-8 * dt)),
  };
}

export function createAirFlow() {
  let previous = null, grounded = true, airTime = 0, lastVy = 0;
  let landedAt = -Infinity, strength = 0;
  const pose = { air: 0, rise: 0, fall: 0, landing: 0 };
  return ({ time, onGround = true, vy = 0, reduced = false, blocked = false }) => {
    if (previous === null || time < previous || reduced || blocked) {
      previous = time; grounded = onGround; airTime = 0; lastVy = 0;
      landedAt = -Infinity; strength = 0;
      pose.air = pose.rise = pose.fall = pose.landing = 0;
      return pose;
    }
    const elapsed = time - previous;
    if (elapsed <= 0) return pose;
    const blend = 1 - Math.exp(-Math.min(.1, elapsed) * 14);
    if (!onGround) {
      airTime += elapsed; landedAt = -Infinity;
    } else {
      if (!grounded && lastVy < -6 && (airTime > .12 || lastVy < -10)) {
        landedAt = time; strength = clamp((-lastVy - 6) / 24);
      }
      airTime = 0;
    }
    const age = time - landedAt;
    const absorb = age < .06 ? smooth(age / .06) : 1 - smooth((age - .06) / .20);
    pose.landing = onGround ? strength * absorb : 0;
    // Small kerbs and low dance hops keep the existing pose.
    const airborne = !onGround && airTime > .06 && (Math.abs(vy) > 6 || pose.air > .01);
    pose.air += ((airborne ? 1 : 0) - pose.air) * blend;
    pose.rise += (clamp((vy - 2) / 10) - pose.rise) * blend;
    pose.fall += (clamp((-vy - 2) / 12) - pose.fall) * blend;
    grounded = onGround; lastVy = vy; previous = time;
    return pose;
  };
}

// Grounded momentum is presentation only. Sample actual speed, then let the
// running pose and braking load settle independently on the city's own clock.
export function createGroundFlow(){
  let previous=null,lastSpeed=0;
  const pose={run:0,drive:0,brake:0};
  return ({time,speed=0,onGround=true,reduced=false,blocked=false})=>{
    speed=Math.max(0,Number.isFinite(speed)?speed:0);
    if(previous===null||time<previous||!onGround||reduced||blocked){
      previous=time;lastSpeed=speed;pose.run=pose.drive=pose.brake=0;return pose;
    }
    const elapsed=time-previous;if(elapsed<=0)return pose;
    const dt=Math.min(.1,elapsed),acceleration=clamp((speed-lastSpeed)/elapsed,-70,70);
    const follow=(value,target,rate)=>value+(target-value)*(1-Math.exp(-dt*rate));
    pose.run=follow(pose.run,smooth(speed/4),speed>lastSpeed?18:10);
    pose.drive=follow(pose.drive,clamp(acceleration/55,-1,1),14);
    pose.brake=follow(pose.brake,clamp(-acceleration/45),acceleration<0?22:8);
    previous=time;lastSpeed=speed;return pose;
  };
}


// A strike turns the displayed body during its coil, not in a single input frame.
// Aim/hit tests still use the caller's yaw; alignment is exact before contact.
export function createCombatFacing(){
  let previous=null,from=0;
  return ({face,yaw,kata=null,reduced=false})=>{
    if(!kata||!Number.isFinite(kata.elapsed)||!Number.isFinite(kata.windup)||kata.windup<=0){previous=null;return face;}
    if(!previous||previous.stage!==kata.stage||kata.elapsed<previous.elapsed)from=face;
    previous={stage:kata.stage,elapsed:kata.elapsed};
    if(reduced)return yaw;
    const delta=Math.atan2(Math.sin(yaw-from),Math.cos(yaw-from));
    return from+delta*smooth(kata.elapsed/Math.min(.1,kata.windup*.65));
  };
}
