// Leto's trial: an original, deterministic palace scenario. No CANON acceptance or city save writes.
import { ARTS, launchArt, advanceArts } from '../projectiles.js';
export const CENTRE = Object.freeze({ x: 1660, y: 1660 });
export const RADIUS = 360;
export const VOWS = Object.freeze([
  { id: 'none', name: 'No vow', description: 'Step: 10 aura. Parry: 18. Ordinary casting costs.', step: 1, stepCost: 10, guardCost: 18, guardTime: .28, cast: 1, counter: 25 },
  { id: 'feather', name: 'Travel light', description: 'Step 30% farther; each step costs 16 aura instead of 10.', step: 1.3, stepCost: 16, guardCost: 18, guardTime: .28, cast: 1, counter: 25 },
  { id: 'anchor', name: 'Stand your ground', description: 'Parry lasts 0.42s and costs 12 aura; flash step is unavailable.', step: 0, stepCost: 0, guardCost: 12, guardTime: .42, cast: 1, counter: 25 },
  { id: 'echo', name: 'Answer, don’t chase', description: 'A parry adds 40 Path instead of 25; casts cost 25% more aura.', step: 1, stepCost: 10, guardCost: 18, guardTime: .28, cast: 1.25, counter: 40 },
]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const inside = p => Math.hypot(p.x - CENTRE.x, p.y - CENTRE.y) <= RADIUS;
export function newBattle(vow = 'none') {
  return { phase: 'ready', vow: VOWS.find(v => v.id === vow) || VOWS[0], time: 0, wave: 0, nextWave: 1,
    player: { x: CENTRE.x, y: CENTRE.y - 40, a: -Math.PI / 2, step: 0, r: 8, car: null },
    aura: 100, shield: 4, beacon: 6, path: 0, casts: 0, counters: 0, defeated: 0, selected: 0, target: 0,
    castCd: 0, dashCd: 0, guardCd: 0, guard: 0, invulnerable: 0, ultimate: 0, charging: false,
    enemies: [], shots: [], projectiles: [], ghosts: [], waves: [], message: 'Stand with Leto. Keep the beacon lit.', messageUntil: 0 };
}
export function startBattle(s) { if (s.phase === 'ready') { s.phase = 'playing'; announce(s, 'Leto: Hold the centre. I will hold the horizon.'); } }
export function pauseBattle(s) { if (s.phase === 'playing') s.phase = 'paused'; else if (s.phase === 'paused') s.phase = 'playing'; }
function announce(s, text) { s.message = text; s.messageUntil = s.time + 3; }
export function targetOf(s) { return s.enemies.filter(e => e.hp > 0)[s.target % Math.max(1, s.enemies.filter(e => e.hp > 0).length)] || null; }
export function artOf(s) { const art = ARTS[s.selected]; return { ...art, cost: Math.ceil(art.cost * s.vow.cast) }; }
export function cast(s) {
  if (s.phase !== 'playing') return false;
  const target = targetOf(s); if (!target) { announce(s, 'Hold your aura. The next wave is coming.'); return false; }
  const art = artOf(s), a = Math.atan2(target.y - s.player.y, target.x - s.player.x);
  const result = launchArt(art, s.player, a, s.aura, s.castCd);
  if (!result) { if (s.aura < art.cost) announce(s, `Need ${art.cost} aura. Hold R / RECHARGE; you must stand still.`); return false; }
  s.player.a = a; s.aura = result.charge; s.castCd = result.cooldown; s.projectiles.push(result.projectile); s.casts++; return true;
}
export function step(s, direction) {
  if (s.phase !== 'playing' || s.dashCd > 0) return false;
  if (!s.vow.step) { announce(s, 'Your vow holds: stand your ground. Parry or walk.'); return false; }
  if (s.aura < s.vow.stepCost) { announce(s, `Step costs ${s.vow.stepCost} aura.`); return false; }
  s.aura -= s.vow.stepCost; s.dashCd = .48; s.invulnerable = .2;
  const a = direction && Math.hypot(direction.x, direction.y) > .01 ? Math.atan2(direction.y, direction.x) : s.player.a;
  const distance = 190 * s.vow.step, origin = { ...s.player };
  for (let i = 1; i <= 48; i++) {
    const p = { x: origin.x + Math.cos(a) * distance * i / 48, y: origin.y + Math.sin(a) * distance * i / 48 };
    if (!inside(p)) break;
    s.player.x = p.x; s.player.y = p.y;
    if (i % 6 === 0) s.ghosts.push({ ...p, a, t: s.time - (48 - i) * .002 });
  }
  s.player.a = a; return true;
}
export function parry(s) {
  if (s.phase !== 'playing' || s.guardCd > 0) return false;
  if (s.aura < s.vow.guardCost) { announce(s, `Parry costs ${s.vow.guardCost} aura.`); return false; }
  s.aura -= s.vow.guardCost; s.guard = s.vow.guardTime; s.guardCd = .65; return true;
}
export function goldenPath(s) {
  if (s.phase !== 'playing' || s.path < 100) return false;
  s.path = 0; s.ultimate = 1.1; s.shots.length = 0; s.aura = Math.min(100, s.aura + 30);
  for (const e of s.enemies) if (e.hp > 0) damage(s, e, 2);
  s.waves.push({ x: CENTRE.x, y: CENTRE.y, r: 720, t: s.time });
  announce(s, 'Leto: Now. The Golden Path.'); return true;
}
function damage(s, e, amount) {
  if (e.hp <= 0) return;
  e.hp = Math.max(0, e.hp - amount); e.hit = .2;
  if (!e.hp) { s.defeated++; s.path = Math.min(100, s.path + 16); s.aura = Math.min(100, s.aura + 8); }
}
function spawnWave(s) {
  s.wave++; s.enemies = []; s.shots = []; s.projectiles = []; s.target = 0;
  for (let i = 0; i < s.wave + 1; i++) {
    const a = -Math.PI / 2 + (i - s.wave / 2) * .7;
    s.enemies.push({ id: `${s.wave}-${i}`, x: CENTRE.x + Math.cos(a) * 275, y: CENTRE.y + Math.sin(a) * 275,
      radius: 18, hp: s.wave === 3 ? 4 : 3, maxHp: s.wave === 3 ? 4 : 3, type: (i + s.wave - 1) % 3, cooldown: .6 + i * .4, windup: 0, attack: 0, aim: null, hit: 0 });
  }
  s.aura = Math.min(100, s.aura + 30); announce(s, `Wave ${s.wave} of 3 · ${s.wave + 1} constructs. Their light shows where the next cast will go.`);
}
function fire(s, e) {
  const speed = [330, 210, 125][e.type], radius = [5, 9, 13][e.type];
  const base = Math.atan2(e.aim.y - e.y, e.aim.x - e.x), spread = e.type === 2 ? [-.18, 0, .18] : [0];
  for (const offset of spread) s.shots.push({ x: e.x, y: e.y, a: base + offset, speed, radius, type: e.type, age: 0, alive: true, source: e });
  e.cooldown = [3.8, 4.5, 5.2][e.type]; e.aim = null;
}
export function updateBattle(s, dt, input = {}) {
  if (s.phase !== 'playing' || !(dt > 0)) return;
  // Bound caller-provided time; rendering pauses never create a huge catch-up step.
  dt = Math.min(.05, dt); s.time += dt;
  for (const k of ['castCd', 'dashCd', 'guardCd', 'guard', 'invulnerable', 'ultimate']) s[k] = Math.max(0, s[k] - dt);
  const dx = input.x || 0, dy = input.y || 0, magnitude = Math.hypot(dx, dy);
  s.charging = !!input.charge && magnitude < .1 && s.castCd <= 0 && s.guard <= 0;
  if (s.charging) s.aura = Math.min(100, s.aura + dt * 18);
  else s.aura = Math.min(100, s.aura + dt * 2);
  if (magnitude > .05) {
    const distance = 150 * dt / Math.max(1, magnitude), p = { x: s.player.x + dx * distance, y: s.player.y + dy * distance };
    if (inside(p)) { s.player.x = p.x; s.player.y = p.y; s.player.step += dt * 9; s.player.a = Math.atan2(dy, dx); }
  }
  if (!s.enemies.some(e => e.hp > 0)) {
    if (s.wave === 3) { s.phase = 'won'; s.shots = []; announce(s, 'Leto: The beacon stands. This victory was yours to earn.'); return; }
    s.nextWave -= dt; if (s.nextWave <= 0) { spawnWave(s); s.nextWave = 2.5; }
  }
  for (const e of s.enemies) {
    e.hit = Math.max(0, e.hit - dt); if (!e.hp) continue;
    if (e.windup > 0) { e.windup -= dt; if (e.windup <= 0) fire(s, e); }
    else {
      e.cooldown -= dt;
      if (e.cooldown <= 0) { e.windup = .95 + e.type * .18; e.attack++; e.aim = e.attack % 3 === 0 ? { ...CENTRE } : { x: s.player.x, y: s.player.y }; }
    }
  }
  const targets = [...s.enemies.filter(e => e.hp > 0), ...s.shots.map(p => { p.isShot = true; return p; })];
  advanceArts(s.projectiles, dt, targets, (x, y) => Math.hypot(x - CENTRE.x, y - CENTRE.y) > RADIUS + 100, (target, p) => {
    if (target.isShot) { if (target.alive) { target.alive = false; s.path = Math.min(100, s.path + 8); } }
    else damage(s, target, p.art.id === 'pulse' ? 2 : 1);
  });
  for (const p of s.shots) {
    if (!p.alive) continue; p.age += dt;
    const count = Math.ceil(p.speed * dt / 3);
    for (let i = 0; i < count && p.alive; i++) {
      p.x += Math.cos(p.a) * p.speed * dt / count; p.y += Math.sin(p.a) * p.speed * dt / count;
      const d = Math.hypot(p.x - s.player.x, p.y - s.player.y);
      if (d < p.radius + (s.guard > 0 ? 34 : 9)) {
        p.alive = false;
        if (s.guard > 0) { s.counters++; s.path = Math.min(100, s.path + s.vow.counter); s.aura = Math.min(100, s.aura + 8); damage(s, p.source, 1); announce(s, 'COUNTER · The cast returns to its source.'); }
        else if (s.invulnerable <= 0) { s.shield--; s.invulnerable = .8; announce(s, 'Shield cracked. Move off the marked line, or parry as it arrives.'); }
      } else if (Math.hypot(p.x - CENTRE.x, p.y - CENTRE.y) < p.radius + 16) { p.alive = false; s.beacon--; announce(s, 'The beacon took a hit. Intercept the next cast.'); }
      if (p.age > 6 || Math.hypot(p.x - CENTRE.x, p.y - CENTRE.y) > RADIUS + 80) p.alive = false;
    }
  }
  s.shots = s.shots.filter(p => p.alive);
  s.ghosts = s.ghosts.filter(p => s.time - p.t < .45); s.waves = s.waves.filter(p => s.time - p.t < .6);
  if (s.shield <= 0 || s.beacon <= 0 || s.time >= 180) { s.phase = 'lost'; s.shots = []; announce(s, s.time >= 180 ? 'Time ran out. Rest, revise your vow, and try again.' : 'The trial ends. No city progress is lost. Try a different rhythm.'); }
}
