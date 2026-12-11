// Original light-only melee. The game owns grounding, movement, damage targets and rendering.
const defineMove = (id, name, cost, windup, active, recovery, range, halfAngle) => Object.freeze({
  id, name, cost, windup, active, recovery, duration: windup + active + recovery, range, halfAngle,
});
export const KATA_MOVES = Object.freeze([
  defineMove('palm', 'Palm', 8, .14, .07, .22, 3, .7),
  defineMove('elbow', 'Elbow', 10, .18, .08, .26, 2.8, .8),
  defineMove('crescent', 'Crescent', 14, .24, .1, .34, 3.6, 1.05),
]);
export const KATA_GRACE = .55;
export function freshKata() { return { active: false, stage: 0, elapsed: 0, window: 0, contact: false }; }
export function currentKata(state) { return state.active ? KATA_MOVES[state.stage] || null : null; }

export function beginKata(state, charge) {
  if (state.active || !Number.isFinite(charge)) return null;
  const stage = state.window > 0 ? (state.stage + 1) % KATA_MOVES.length : 0;
  const move = KATA_MOVES[stage];
  if (charge < move.cost) return null;
  return { state: { ...state, active: true, stage, elapsed: 0, window: 0, contact: false }, charge: charge - move.cost, move };
}

export function advanceKata(state, dt) {
  const move = currentKata(state);
  if (!Number.isFinite(dt) || dt <= 0) return { state, strike: false, move, completed: false };
  if (!move) {
    const window = Math.max(0, state.window - dt);
    return { state: window === state.window ? state : { ...state, window }, strike: false, move: null, completed: false };
  }
  const elapsed = Math.min(move.duration, state.elapsed + dt);
  const strike = !state.contact && elapsed >= move.windup - 1e-12;
  const completed = elapsed >= move.duration - 1e-12;
  const window = completed ? Math.max(0, KATA_GRACE - Math.max(0, state.elapsed + dt - move.duration)) : 0;
  return {
    state: { ...state, active: !completed, elapsed, window, contact: state.contact || strike },
    strike, move, completed,
  };
}

export function kataHits(move, origin, target) {
  if (!move || !origin || !target || ![origin.x, origin.y, origin.z, origin.yaw, target.x, target.y, target.z].every(Number.isFinite)) return false;
  const radius = Number.isFinite(target.radius) ? Math.max(0, target.radius) : 0;
  const dx = target.x - origin.x, dz = target.z - origin.z, distance = Math.hypot(dx, dz);
  if (distance > move.range + radius + 1e-12 || Math.abs(target.y - origin.y) > 1.3 + radius + 1e-12) return false;
  if (distance < 1e-12) return true;
  const dot = (Math.sin(origin.yaw) * dx + Math.cos(origin.yaw) * dz) / distance;
  return dot >= Math.cos(move.halfAngle) - 1e-12;
}
