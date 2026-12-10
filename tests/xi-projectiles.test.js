import test from 'node:test';
import assert from 'node:assert/strict';
import { ARTS, launchArt, advanceArts } from '../xi/projectiles.js';
const origin = { x: 0, y: 0 };
test('three aura arts have distinct speeds, finite costs and bounded lifetimes', () => {
  assert.equal(new Set(ARTS.map(a => a.speed)).size, 3);
  for (const a of ARTS) { assert.ok(a.cost > 0 && a.cost <= 100); assert.ok(a.range / a.speed < 5); assert.ok(a.cooldown > 0); }
});
test('casting spends the exact cost; insufficient aura and cooldown cannot cast', () => {
  for (const a of ARTS) {
    assert.equal(launchArt(a, origin, 0, a.cost - 1), null);
    assert.equal(launchArt(a, origin, 0, 100, .01), null);
    assert.equal(launchArt(a, origin, 0, a.cost).charge, 0);
    assert.equal(launchArt(a, origin, 0, 100).charge, 100 - a.cost);
  }
});
test('projectile travel follows the selected speed and heading', () => {
  for (const a of ARTS) {
    const ps = [launchArt(a, origin, Math.PI / 2, 100).projectile];
    advanceArts(ps, .1, [], () => false, () => {});
    assert.ok(Math.abs(ps[0].y - a.speed * .1) < 1e-8); assert.ok(Math.abs(ps[0].x) < 1e-8);
  }
});
test('a fast spark cannot tunnel through a thin wall or target', () => {
  let hits = 0;
  const targets = [{ x: 70, y: 0 }];
  const ps = [launchArt(ARTS[0], origin, 0, 100).projectile];
  advanceArts(ps, .2, targets, x => x >= 40 && x <= 44, () => hits++);
  assert.equal(ps.length, 0); assert.equal(hits, 0);
  const clear = [launchArt(ARTS[0], origin, 0, 100).projectile];
  advanceArts(clear, .2, targets, () => false, () => hits++);
  assert.equal(clear.length, 0); assert.equal(hits, 1);
});
test('pulse interrupts one Warden; disc passes through at most three distinct Wardens', () => {
  for (const a of ARTS.slice(1)) {
    const ps = [launchArt(a, origin, 0, 100).projectile], hits = [];
    const targets = [50, 110, 170, 230].map(x => ({ x, y: 0 }));
    for (let i = 0; i < 40; i++) advanceArts(ps, .05, targets, () => false, target => hits.push(target));
    assert.equal(hits.length, a.hits); assert.equal(new Set(hits).size, hits.length); assert.equal(ps.length, 0);
  }
});
test('misses expire without refund and paused time does not move a projectile', () => {
  for (const a of ARTS) {
    const cast = launchArt(a, origin, 0, 100), ps = [cast.projectile];
    advanceArts(ps, 0, [], () => false, () => {}); assert.equal(ps[0].x, 0);
    advanceArts(ps, 10, [], () => false, () => {}); assert.equal(ps.length, 0); assert.equal(cast.charge, 100 - a.cost);
  }
});
