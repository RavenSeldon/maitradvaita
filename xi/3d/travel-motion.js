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
    const absorb = age < .045 ? smooth(age / .045) : 1 - smooth((age - .045) / .135);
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
