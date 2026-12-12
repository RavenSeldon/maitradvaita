import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generateCity, TILE, N, T } from '../xi/world.js';
import { planLanternRow } from '../xi/3d/kabuki.js';

test('Aka Lantern Row: strings span the road between real building faces, from the start toward Baal', () => {
  const city = generateCity(), heightAt = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) if (city.tiles[i] === T.BUILD) heightAt[i] = 8;
  const spawnTile = [Math.floor(city.spawn.x / TILE), Math.floor(city.spawn.y / TILE)];
  const plan = planLanternRow({ tiles: city.tiles, heightAt, N, BUILD: T.BUILD, U: 4, spawnTile, endTz: 39 });
  assert.ok(plan.strings.length >= 8, `strings: ${plan.strings.length}`);
  assert.ok(plan.banners.length >= 4);
  for (const s of plan.strings) {
    assert.ok(s.x0 < city.spawn.x / TILE * 4 && s.x1 > city.spawn.x / TILE * 4, 'crosses the road you start on');
    assert.ok(s.y >= 5 && s.y <= 8, 'high enough for traffic, low enough to read');
    assert.equal(city.tiles[Math.floor(s.z / 4) * N + s.x0 / 4 - 1], T.BUILD); assert.equal(city.tiles[Math.floor(s.z / 4) * N + s.x1 / 4], T.BUILD);
  }
});

test('Aka Lantern Row stays family-friendly, original and still (no loop)', () => {
  const src = readFileSync(new URL('../xi/3d/kabuki.js', import.meta.url), 'utf8');
  assert.match(src, /not as anything for adults/);
  assert.doesNotMatch(src, /requestAnimationFrame|setInterval|update\s*\(/);
});
