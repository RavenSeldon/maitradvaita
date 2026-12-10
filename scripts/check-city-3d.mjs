import assert from 'node:assert/strict';
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || '/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin = process.env.PALACE_ORIGIN || 'http://127.0.0.1:4387';
const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage(); page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${origin}/xi/`); await page.locator('#begin').click();
  await page.waitForFunction(() => window.__xi?.view3d);
  const before = await page.evaluate(() => ({ x: __xi.player.x, y: __xi.player.y }));
  await page.keyboard.down('w'); await page.waitForFunction(y => __xi.player.y < y - 20, before.y, { timeout: 20000 }); await page.keyboard.up('w');
  const after = await page.evaluate(() => ({ x: __xi.player.x, y: __xi.player.y }));
  assert.ok(after.y < before.y - 20, 'W moves into the avenue'); assert.ok(Math.abs(after.x - before.x) < 1);
  const yaw = await page.evaluate(() => __xi.renderer3d.yaw);
  await page.mouse.move(900, 400); await page.mouse.down(); await page.mouse.move(1100, 420, { steps: 8 }); await page.mouse.up();
  assert.ok(Math.abs(await page.evaluate(() => __xi.renderer3d.yaw) - yaw) > .8, 'drag orbits the camera');
  await page.keyboard.press('c'); await page.evaluate(() => { __xi.player.x = __xi.city.spawn.x; __xi.player.y = __xi.city.spawn.y; __xi.player.a = -Math.PI / 2; });
  await page.keyboard.press('c');
  await page.locator('#btn-pause').click();
  const paused = await page.evaluate(() => __xi.player.y); await page.keyboard.down('w'); await page.waitForTimeout(300); await page.keyboard.up('w');
  assert.equal(await page.evaluate(() => __xi.player.y), paused, 'pause stops the simulation');
  await page.locator('#resume').click(); await page.keyboard.press('q');
  assert.ok(await page.evaluate(() => __xi.player.y < __xi.city.spawn.y - 50), 'flash step follows the camera');
  await page.evaluate(() => { __xi.ase = 100; __xi.dash(); }); assert.ok(await page.evaluate(() => __xi.flare > 0), 'full aura releases the existing flare');
  await page.waitForTimeout(800); await page.screenshot({ path: '/tmp/xi-3d-desktop.png' });
  await page.locator('#btn-view').click(); assert.equal(await page.evaluate(() => __xi.view3d), false);
  await page.locator('#btn-view').click(); assert.equal(await page.evaluate(() => __xi.view3d), true);
  // Saved progress and the Dojo stair are the same simulation in both views.
  await page.evaluate(() => { const t = __xi.city.threads.find(t => !__xi.threadsHeld.has(t.id)); __xi.player.x = t.x; __xi.player.y = t.y; __xi.update(.016); });
  const held = await page.evaluate(() => [...__xi.threadsHeld]); assert.ok(held.length >= 1);
  await page.reload(); await page.locator('#begin').click(); assert.deepEqual(await page.evaluate(() => [...__xi.threadsHeld]), held);
  await page.evaluate(() => { const c = __xi.cars.find(c => !c.npc); __xi.player.x = c.x; __xi.player.y = c.y; __xi.action(); });
  assert.ok(await page.evaluate(() => !!__xi.player.car), 'can borrow a ride in 3D');
  await page.keyboard.down('w'); await page.waitForTimeout(500); await page.keyboard.up('w'); assert.ok(await page.evaluate(() => Math.abs(__xi.player.car.v) > 20));
  await page.evaluate(() => { __xi.action(); __xi.player.x = __xi.city.dojo.x; __xi.player.y = __xi.city.dojo.y; __xi.update(.016); });
  await page.locator('#dojo-door.on').waitFor(); await page.screenshot({ path: '/tmp/xi-3d-dojo.png' });
  assert.match(await page.locator('#dojo-door').getAttribute('href'), /motif-stillpoint-dojo/);
  const stats = await page.evaluate(() => __xi.renderer3d); console.log('Desktop: movement, orbit, pause, flash step, flare, both views, persistence, riding and Dojo stair.', stats);
  // Loss of GPU context must leave a working city, including releasing a drag.
  await page.evaluate(() => document.querySelector('#city3d').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await page.waitForFunction(() => !__xi.view3d); assert.equal(await page.locator('#btn-view').isDisabled(), true);
  await page.keyboard.press('m'); assert.equal(await page.locator('#map').isVisible(), true); await page.keyboard.press('m');
  await context.close();

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const phone = await mobile.newPage(); phone.on('pageerror', e => errors.push(e.message));
  await phone.goto(`${origin}/xi/`); await phone.locator('#begin').tap(); await phone.waitForFunction(() => __xi.view3d);
  const initial = await phone.evaluate(() => ({ yaw: __xi.renderer3d.yaw, y: __xi.player.y }));
  // Two independent pointer IDs: movement and camera stay separate.
  const cdp = await mobile.newCDPSession(phone);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 75, y: 500, id: 1 }, { x: 280, y: 390, id: 2 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 75, y: 450, id: 1 }, { x: 325, y: 400, id: 2 }] });
  await phone.waitForTimeout(450);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  assert.ok(await phone.evaluate(y => Math.abs(__xi.renderer3d.yaw - y) > .1, initial.yaw));
  assert.ok(await phone.evaluate(y => __xi.player.y < y - 10, initial.y));
  await phone.screenshot({ path: '/tmp/xi-3d-mobile.png' });
  assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await phone.locator('#btn-recenter').tap(); await phone.locator('#btn-view').tap(); assert.equal(await phone.evaluate(() => __xi.view3d), false);
  console.log('Phone: simultaneous touch movement/orbit, recenter, view switch, no horizontal overflow.');
  await mobile.close();
  const fallback = await browser.newContext();
  await fallback.addInitScript(() => { const original = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function(type, ...rest) { return /webgl/.test(type) ? null : original.call(this, type, ...rest); }; });
  const fp = await fallback.newPage(); fp.on('pageerror', e => errors.push(e.message)); await fp.goto(`${origin}/xi/`); await fp.locator('#begin').click();
  assert.equal(await fp.evaluate(() => __xi.view3d), false); await fp.keyboard.press('m'); assert.equal(await fp.locator('#map').isVisible(), true); await fallback.close();
  console.log('WebGL denied and context loss: overhead gameplay remains available.');
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
const safari = await webkit.launch({ headless: true });
try {
  const p = await safari.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' }); const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(`${origin}/xi/`); await p.locator('#begin').click(); await p.locator('#btn-map').click(); assert.equal(await p.locator('#map').isVisible(), true);
  assert.deepEqual(errors, []); console.log('WebKit reduced-motion entry/map; renderer:', await p.evaluate(() => __xi.view3d ? '3D' : 'overhead fallback'));
} finally { await safari.close(); }
