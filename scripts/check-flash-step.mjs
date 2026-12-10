import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin = process.env.PALACE_ORIGIN || 'http://127.0.0.1:4387';
const b = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const p = await b.newPage(); const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(`${origin}/xi/`); await p.locator('#begin').click();
  const distance = await p.evaluate(() => { const x = __xi.player.x, y = __xi.player.y; __xi.player.a = -Math.PI / 2; __xi.dash(); return Math.hypot(__xi.player.x - x, __xi.player.y - y); });
  assert.ok(Math.abs(distance - 210) < .01, `street step: ${distance}`);
  const anchor = await p.evaluate(() => { __xi.update(.5); __xi.save.vow = 'anchor'; const x = __xi.player.x, y = __xi.player.y; __xi.dash(); return Math.hypot(__xi.player.x - x, __xi.player.y - y); });
  assert.equal(anchor, 0, 'Stand Your Ground still prevents the ordinary step');
  await p.goto(`${origin}/xi/3d/`); await p.locator('#begin').click();
  const z = await p.evaluate(() => { __p.me.yaw = Math.PI; const z = __p.me.z; __p.flashStep(); return z; });
  await p.waitForFunction(z => __p.me.z < z - 12.9, z, { timeout: 20000 });
  await p.waitForTimeout(200); const step = await p.evaluate(z => z - __p.me.z, z); assert.ok(Math.abs(step - 13) < .01, `roof step: ${step}`);
  const rz = await p.evaluate(() => { __p.ase = 100; const z = __p.me.z; __p.redLight(); return z; });
  assert.equal(await p.evaluate(() => __p.ase), 60);
  await p.waitForFunction(z => __p.me.z < z - 29.9, rz, { timeout: 20000 });
  await p.waitForTimeout(200); const red = await p.evaluate(z => z - __p.me.z, rz); assert.ok(Math.abs(red - 30) < .01, `red step: ${red}`);
  assert.deepEqual(errors, []); console.log('Street: 210-unit step, Anchor respected. Roof: exact 13m flash / 30m Red Light; 40 aura charged.');
} finally { await b.close(); }
