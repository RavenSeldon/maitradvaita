import test from 'node:test';
import assert from 'node:assert/strict';
import { newBattle, startBattle, pauseBattle, updateBattle, cast, parry, step, goldenPath, VOWS, artOf, CENTRE, RADIUS } from '../xi/battle/core.js';
const tick = (s, seconds, input = {}) => { for (let i = 0; i < Math.ceil(seconds * 60); i++) updateBattle(s, 1 / 60, input); };
const ready = id => { const s = newBattle(id); startBattle(s); tick(s, 1.1); return s; };
test('the trial starts explicitly and has no simulation while ready or paused', () => {
  const s = newBattle(); tick(s, 1); assert.equal(s.time, 0); startBattle(s); tick(s, 1); pauseBattle(s);
  const snapshot = JSON.stringify(s); tick(s, 3, { x: 1, charge: true }); assert.equal(JSON.stringify(s), snapshot);
  assert.equal(cast(s), false); assert.equal(step(s), false); assert.equal(parry(s), false); assert.equal(goldenPath(s), false);
});
test('casting pays the disclosed vow-adjusted cost, including a miss', () => {
  for (const v of VOWS) for (let i = 0; i < 3; i++) {
    const s = ready(v.id); s.selected = i; s.aura = 100; const cost = artOf(s).cost;
    assert.equal(cast(s), true); assert.equal(s.aura, 100 - cost); assert.equal(cast(s), false);
    s.aura = 0; s.castCd = 0; assert.equal(cast(s), false);
  }
});
test('recharging requires stillness and cannot run during cast recovery', () => {
  const s = ready(); s.aura = 20; tick(s, 1, { charge: true }); assert.ok(s.aura > 37);
  s.aura = 20; tick(s, 1, { charge: true, x: 1 }); assert.ok(s.aura < 23);
  s.aura = 100; s.selected = 1; cast(s); s.aura = 20; tick(s, .3, { charge: true }); assert.ok(s.aura < 21);
});
test('Anchor blocks a step; Feather pays its higher cost; all steps respect arena bounds', () => {
  const s = ready('anchor'); const y = s.player.y; assert.equal(step(s), false); assert.equal(s.player.y, y);
  const f = ready('feather'); f.aura = 100; assert.ok(step(f, { x: 1, y: 0 })); assert.equal(f.aura, 84);
  assert.ok(Math.hypot(f.player.x - CENTRE.x, f.player.y - CENTRE.y) <= RADIUS);
  f.dashCd = 0; f.player.x = CENTRE.x + RADIUS - 1; f.player.y = CENTRE.y; step(f, { x: 1, y: 0 }); assert.ok(f.player.x <= CENTRE.x + RADIUS);
});
test('a timed parry reflects a cast, earns Path and does not lose a shield', () => {
  for (const v of VOWS) {
    const s = ready(v.id), e = s.enemies[0]; e.cooldown = 10; s.enemies[1].cooldown = 10;
    s.shots.push({ x: s.player.x, y: s.player.y - 35, a: Math.PI / 2, speed: 330, radius: 5, type: 0, age: 0, alive: true, source: e });
    assert.ok(parry(s)); tick(s, .05); assert.equal(s.counters, 1); assert.equal(s.path, v.counter); assert.equal(s.shield, 4); assert.equal(e.hp, 2);
  }
});
test('Golden Path needs earned charge, spends it, clears casts and damages living constructs', () => {
  const s = ready(); assert.equal(goldenPath(s), false); s.path = 100; s.aura = 10;
  s.shots.push({}); assert.equal(goldenPath(s), true); assert.equal(s.path, 0); assert.equal(s.aura, 40); assert.equal(s.shots.length, 0); assert.ok(s.enemies.every(e => e.hp === 1));
});
test('doing nothing can lose; shield, beacon and time each terminate the trial', () => {
  const idle = ready(); tick(idle, 40); assert.equal(idle.phase, 'lost'); assert.equal(idle.shield, 0);
  const beacon = ready(); beacon.beacon = 1; beacon.player.x += 100;
  beacon.shots.push({ x: CENTRE.x, y: CENTRE.y - 30, a: Math.PI / 2, speed: 330, radius: 5, type: 0, age: 0, alive: true, source: beacon.enemies[0] });
  tick(beacon, .1); assert.equal(beacon.phase, 'lost'); assert.equal(beacon.beacon, 0);
  const timeout = ready(); timeout.time = 179.99; tick(timeout, .02); assert.equal(timeout.phase, 'lost');
});
for (const v of VOWS) test(`a full three-wave victory is achievable with ${v.name}`, () => {
  const s = newBattle(v.id); startBattle(s); s.selected = 1;
  for (let i = 0; i < 10800 && s.phase === 'playing'; i++) {
    if (s.shots.some(p => Math.hypot(p.x - s.player.x, p.y - s.player.y) < 75) && !s.guardCd) parry(s);
    if (s.path >= 100) goldenPath(s); if (s.aura > 45) cast(s);
    updateBattle(s, 1 / 60, { charge: true });
  }
  assert.equal(s.phase, 'won'); assert.equal(s.defeated, 9); assert.equal(s.wave, 3); assert.ok(s.counters > 0); assert.ok(s.beacon > 0 && s.shield > 0); assert.ok(s.time < 180);
  const fresh = newBattle(v.id); assert.equal(fresh.time, 0); assert.equal(fresh.path, 0); assert.equal(fresh.projectiles.length, 0);
});
