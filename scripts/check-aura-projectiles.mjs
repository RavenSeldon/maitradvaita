import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin = process.env.PALACE_ORIGIN || 'http://127.0.0.1:4387';
const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } }); const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${origin}/xi/`); await page.locator('#begin').click();
  for (const [key, cost, id] of [['1', 12, 'spark'], ['2', 24, 'pulse'], ['3', 32, 'disc']]) {
    // Advance simulation time deterministically through cooldown, keeping rendering browser-driven.
    await page.evaluate(() => { __xi.update(1); __xi.ase = 100; __xi.player.x = __xi.city.spawn.x; __xi.player.y = __xi.city.spawn.y; __xi.player.a = -Math.PI / 2; });
    await page.keyboard.press(key); await page.locator('#btn-cast').click();
    const cast = await page.evaluate(() => ({ charge: __xi.ase, ids: __xi.projectiles.map(p => p.art.id), heat: __xi.heat }));
    assert.equal(cast.charge, 100 - cost); assert.ok(cast.ids.includes(id)); assert.ok(cast.heat > 0);
  }
  await page.locator('#btn-pause').click();
  const frozen = await page.evaluate(() => __xi.projectiles.map(p => [p.x, p.y])); await page.waitForTimeout(350);
  assert.deepEqual(await page.evaluate(() => __xi.projectiles.map(p => [p.x, p.y])), frozen);
  await page.locator('#resume').click(); await page.evaluate(() => { __xi.ase = 0; }); const count = await page.evaluate(() => __xi.projectiles.length);
  await page.keyboard.press('f'); assert.ok(await page.evaluate(n => __xi.projectiles.length <= n, count)); assert.equal(await page.evaluate(() => __xi.ase), 0);
  console.log('Street arts: all three cast with exact costs; heat, pause and insufficient-aura checks pass.');
  // Rooftop mode retains its own jump physics, with the same aura projectiles and practice lanterns.
  await page.goto(`${origin}/xi/3d/`); await page.locator('#begin').click(); await page.waitForFunction(() => !!window.__p);
  await page.evaluate(() => { __p.ase = 100; __p.me.yaw = Math.PI; });
  await page.keyboard.press('1'); await page.keyboard.press('f');
  assert.equal(await page.evaluate(() => __p.ase), 88);
  await page.waitForFunction(() => __p.lanterns[0].hits > 0, null, { timeout: 20000 });
  await page.keyboard.press(' '); await page.waitForFunction(() => __p.me.y > .5, null, { timeout: 15000 });
  await page.keyboard.press(' '); assert.equal(await page.evaluate(() => __p.me.airJumps), 0);
  await page.locator('#btn-pause').click(); const y = await page.evaluate(() => __p.me.y); await page.waitForTimeout(300); assert.equal(await page.evaluate(() => __p.me.y), y);
  await page.locator('#resume').click(); await page.screenshot({ path: '/tmp/xi-rooftops.png' });
  await page.evaluate(() => { __p.take(__p.threadObjs[0]); });
  const held = await page.evaluate(() => [...__p.held]); await page.goto(`${origin}/xi/`); await page.locator('#begin').click();
  assert.ok(await page.evaluate(ids => ids.every(id => __xi.threadsHeld.has(id)), held));
  assert.deepEqual(errors, []);
  console.log('Rooftops: a cast hits a practice lantern, double-jump and pause work, threads carry to the street.');
} finally { await browser.close(); }
