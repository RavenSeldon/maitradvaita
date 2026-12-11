// Expansion XI, the city under the palace: the world is the same every visit, and nothing in it is out of reach.
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateCity, reachable, blocked, passable, districtAt, THREADS, DISTRICTS, TILE, N, T } from '../xi/world.js';
import { projectSigils } from '../src/app/project-sigils.js';
import { readFileSync, existsSync } from 'node:fs';

const city = generateCity();

test('the city is seeded: one city, every visit', () => {
  const again = generateCity();
  assert.deepEqual([...again.tiles], [...city.tiles]);
  assert.equal(again.buildings.length, city.buildings.length);
  assert.ok(city.buildings.length > 120, 'a city, not a village');
});

test('the adé tower stands at the heart, on the crown plaza', () => {
  const c = (N * TILE) / 2;
  assert.ok(Math.abs(city.tower.x - c) < TILE && Math.abs(city.tower.y - c) < TILE);
  assert.equal(districtAt(city.tower.x, city.tower.y), 'crown');
  assert.ok(blocked(city, city.tower.x, city.tower.y, 4));
});

test('you arrive on the Long Street, on your feet, with a ride nearby', () => {
  assert.equal(districtAt(city.spawn.x, city.spawn.y), 'street');
  assert.ok(!blocked(city, city.spawn.x, city.spawn.y, 7));
  assert.ok(city.parked.some(p => Math.hypot(p.x - city.spawn.x, p.y - city.spawn.y) < 80));
  for (const p of city.parked) assert.ok(!blocked(city, p.x, p.y, 8, p.type), `parked ${p.type} sits on open ground`);
});

test('every thread, job and stillpoint can be reached on foot from the street', () => {
  const ok = reachable(city, city.spawn.x, city.spawn.y);
  assert.equal(city.threads.length, 13);
  for (const t of city.threads) assert.ok(ok(t.x, t.y), t.id);
  for (const j of city.jobs) { assert.ok(ok(j.a.x, j.a.y), `${j.id} pickup`); assert.ok(ok(j.b.x, j.b.y), `${j.id} drop`); }
  for (const s of city.shrines) assert.ok(ok(s.x, s.y));
  assert.ok(ok(city.dojo.x, city.dojo.y), 'the stair to the Stillpoint Dojo');
});

test('each thread is a CANON work and wears that work’s own sigil', () => {
  assert.equal(new Set(THREADS.map(t => t.id)).size, 13);
  for (const t of THREADS) assert.ok(Object.hasOwn(projectSigils, t.id), `${t.id} has a sigil`);
});

test('only the hover-okada crosses the lagoon', () => {
  let water = null;
  for (let y = 0; y < N && !water; y++) for (let x = 0; x < N; x++) if (city.tiles[y * N + x] === T.WATER) { water = [x, y]; break; }
  assert.ok(water, 'there is water');
  assert.equal(passable(city, ...water, 'foot'), false);
  assert.equal(passable(city, ...water, 'cruiser'), false);
  assert.equal(passable(city, ...water, 'okada'), true);
});

test('district names are our own', () => {
  for (const d of Object.values(DISTRICTS)) assert.ok(!/night city|los santos|liberty|vice|watson|pacifica/i.test(d.name), d.name);
});

test('the city leads up to the Stillpoint Dojo roof, and only links to it', () => {
  assert.equal(city.dojo.route, '#/node/motif-stillpoint-dojo');
  assert.equal(districtAt(city.dojo.x, city.dojo.y), 'gardens');
  assert.ok(city.buildings.some(b => b.roof === 'dojo'));
});

test('the fourteenth thread is on the water: no feet, only a hover-okada', () => {
  const foot = reachable(city, city.spawn.x, city.spawn.y), hover = reachable(city, city.spawn.x, city.spawn.y, 'okada');
  assert.equal(foot(city.golden.x, city.golden.y), false);
  assert.equal(hover(city.golden.x, city.golden.y), true);
  assert.ok(!THREADS.some(t => t.id === city.golden.id), 'not one of the thirteen');
});

test('the quiet errand is a stealth job that ends at the foot of the Dojo stair', () => {
  const errand = city.jobs.find(j => j.id === 'errand');
  assert.ok(errand.stealth);
  assert.ok(Math.hypot(errand.b.x - city.dojo.x, errand.b.y - city.dojo.y) < TILE);
});

test('the street keeps the Dojo’s three vows, by id and name, and every vow names a cost', async () => {
  const { CITY_VOWS, TECHNIQUES } = await import('../xi/vows.js');
  const { VOWS } = await import('../src/core/dojo.js');
  for (const d of VOWS) { const c = CITY_VOWS.find(v => v.id === d.id); assert.ok(c, d.id); assert.equal(c.name, d.name); }
  for (const v of CITY_VOWS) { assert.ok(v.gainText && v.costText, v.id); }
  for (const v of CITY_VOWS.filter(v => v.id !== 'none')) assert.ok(v.gain < 1 || v.stepRange === 1 || v.heatMul > 1, `${v.id} pays for what it buys`);
  assert.deepEqual(Object.keys(TECHNIQUES).sort(), ['flare', 'swift', 'three']);
});

test('the 3D city: Persephone page, vendored three.js with its licence, and shared save key', () => {
  const root = new URL('../xi/', import.meta.url);
  const page = readFileSync(new URL('3d/index.html', root), 'utf8');
  const engine = readFileSync(new URL('3d/persephone.js', root), 'utf8');
  assert.match(page, /persephone\.js/);
  assert.match(page, /id="nogl"/, '2D fallback when WebGL is missing');
  assert.ok(existsSync(new URL('vendor/three.min.js', root)) && existsSync(new URL('vendor/LICENSE-three.txt', root)));
  assert.match(engine, /createProgress/, 'threads and Àṣẹ use the shared city wallet');
  assert.match(readFileSync(new URL('../src/app/expansions.js', root), 'utf8'), /\.\/xi\/3d\//, 'Room XI opens the 3D city too');
});

test('the Nen battle is light only: no guns, lasers on both sides, an original opponent', async () => {
  const root = new URL('../xi/', import.meta.url);
  const duel = readFileSync(new URL('3d/emperor.js', root), 'utf8'), engine = readFileSync(new URL('3d/persephone.js', root), 'utf8');
  assert.doesNotMatch(duel + engine, /\b(gun|guns|pistol|rifle|bullet|ammo)\b/i, '#NOGUNSALLOWED');
  assert.match(engine, /function fireLaser/); assert.match(duel, /eyeOfYears|sweep|prescience/);
  const { STRIKES, EMPEROR } = await import('../xi/3d/emperor.js');
  assert.equal(EMPEROR.name, 'ỌBA AYÉRAYÉ');
  assert.ok(STRIKES.red > STRIKES.laser && STRIKES.laser > 0, 'red light lands harder than a laser');
  assert.ok(Object.values(STRIKES).every(v => v > 0 && v < .2), 'no single move ends the fight');
});

test('one look for the whole city: the shared ink, sky, ribbon and post kit is importable without a browser', async () => {
  const kit = await import('../xi/3d/look.js');
  for (const name of ['createInk', 'createNightSky', 'createRibbon', 'createPost', 'createLook']) assert.equal(typeof kit[name], 'function', name);
  const doc = readFileSync(new URL('../docs/LOOK.md', import.meta.url), 'utf8');
  assert.match(doc, /createPost/); assert.match(doc, /onLinear/);
});

test('Raven Seldon, Ben’s own figure: robed, unarmed, kind, and wired into the rooftop city', async () => {
  const src = readFileSync(new URL('../xi/3d/seldon.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /\b(gun|pistol|rifle|bullet|firearm)s?\b/i);
  const { SELDON_LINES } = await import('../xi/3d/seldon.js');
  assert.ok(SELDON_LINES.length >= 3 && SELDON_LINES.every(l => l.length < 90));
  assert.match(readFileSync(new URL('../xi/3d/persephone.js', import.meta.url), 'utf8'), /createSeldon\(/);
});
