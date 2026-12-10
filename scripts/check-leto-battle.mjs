import assert from 'node:assert/strict';
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || '/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin = process.env.PALACE_ORIGIN || 'http://127.0.0.1:4387';
const b = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const context = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await context.newPage(), errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(`${origin}/xi/battle/`); await p.locator('#begin').click(); assert.equal(await p.evaluate(() => __leto.three), true);
  await p.locator('#pause-button').click(); const paused = await p.evaluate(() => __leto.state.time); await p.waitForTimeout(200); assert.equal(await p.evaluate(() => __leto.state.time), paused); await p.locator('#resume').click();
  await p.locator('#view-button').click(); assert.equal(await p.evaluate(() => __leto.three), false); await p.locator('#view-button').click();
  await p.keyboard.press('2'); await p.keyboard.down('r');
  let wave = 0; const deadline = Date.now() + 150000;
  while (Date.now() < deadline) {
    const s = await p.evaluate(() => { const s = __leto.state; return { phase: s.phase, wave: s.wave, time: s.time, aura: s.aura, castCd: s.castCd, guardCd: s.guardCd, path: s.path, danger: s.shots.some(p => Math.hypot(p.x - s.player.x, p.y - s.player.y) < 75) }; });
    if (s.phase !== 'playing') break;
    if (s.wave !== wave) { wave = s.wave; console.log(`Playing wave ${wave} through keyboard controls.`); }
    if (s.danger && s.guardCd <= 0) await p.keyboard.press('e');
    if (s.path >= 100) await p.keyboard.press('g');
    if (s.aura > 45 && s.castCd <= 0) await p.keyboard.press('f');
    await p.waitForTimeout(35);
  }
  await p.keyboard.up('r');
  const result = await p.evaluate(() => ({ phase: __leto.state.phase, defeated: __leto.state.defeated, counters: __leto.state.counters, wave: __leto.state.wave }));
  assert.equal(result.phase, 'won', JSON.stringify(result)); assert.equal(result.defeated, 9); assert.ok(result.counters > 0);
  await p.screenshot({ path: '/tmp/leto-victory.png' }); assert.ok(await p.locator('#result').isVisible());
  await p.locator('#retry').click(); await p.locator('#vow').selectOption('anchor'); await p.locator('#begin').click();
  const position = await p.evaluate(() => ({ x: __leto.state.player.x, y: __leto.state.player.y })); await p.keyboard.press('q');
  assert.deepEqual(await p.evaluate(() => ({ x: __leto.state.player.x, y: __leto.state.player.y })), position);
  await p.locator('#pause-button').click(); await p.screenshot({ path: '/tmp/leto-paused.png' });
  assert.deepEqual(errors, []); console.log('Full victory via keyboard, costs, counters, Golden Path, pause, view switch, restart and Anchor restriction pass.');
  await context.close();
  for (const width of [320, 390]) {
    const c = await b.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true }); const phone = await c.newPage();
    phone.on('pageerror', e => errors.push(e.message)); await phone.goto(`${origin}/xi/battle/`); await phone.locator('#begin').tap();
    assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    const old = await phone.evaluate(() => ({ x: __leto.state.player.x, y: __leto.state.player.y, yaw: __leto.renderer().yaw }));
    const cdp = await c.newCDPSession(phone);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 65, y: 440, id: 1 }, { x: width - 50, y: 360, id: 2 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 65, y: 395, id: 1 }, { x: width - 20, y: 370, id: 2 }] });
    await phone.waitForTimeout(350); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    assert.ok(await phone.evaluate(p => Math.hypot(__leto.state.player.x - p.x, __leto.state.player.y - p.y) > 5, old));
    assert.ok(await phone.evaluate(y => Math.abs(__leto.renderer().yaw - y) > .1, old.yaw));
    await phone.screenshot({ path: `/tmp/leto-phone-${width}.png` }); await c.close();
  }
  const f = await b.newContext(); await f.addInitScript(() => { const original = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function(type, ...args) { return /webgl/.test(type) ? null : original.call(this, type, ...args); }; });
  const fp = await f.newPage(); fp.on('pageerror', e => errors.push(e.message)); await fp.goto(`${origin}/xi/battle/`); await fp.locator('#begin').click(); assert.equal(await fp.evaluate(() => __leto.three), false);
  await fp.locator('#pause-button').click(); assert.ok(await fp.locator('#pause').isVisible()); await f.close();
  assert.deepEqual(errors, []); console.log('320/390px simultaneous touch movement/look and no-WebGL fallback pass.');
} finally { await b.close(); }
const safari = await webkit.launch({ headless: true });
try { const p = await safari.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' }); const errors = []; p.on('pageerror', e => errors.push(e.message)); await p.goto(`${origin}/xi/battle/`); await p.locator('#begin').click(); await p.locator('#pause-button').click(); assert.ok(await p.locator('#pause').isVisible()); assert.deepEqual(errors, []); console.log('WebKit reduced-motion entry/pause passes.'); } finally { await safari.close(); }
