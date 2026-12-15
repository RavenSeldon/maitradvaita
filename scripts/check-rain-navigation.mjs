import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || '/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin = process.env.PALACE_ORIGIN || 'http://127.0.0.1:4393';
const out = process.env.RAIN_REVIEW_DIR || '/tmp/rain-navigation';
await mkdir(out, { recursive: true });
for (const [name, engine] of Object.entries({ chromium, webkit })) {
 const browser = await engine.launch({ headless: true, ...(name === 'chromium' ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {}) });
 try {
  const page = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true, reducedMotion: 'reduce' });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => {
   window.audioEvidence = { created: 0, stops: 0 };
   const Audio = window.AudioContext || window.webkitAudioContext;
   const create = Audio.prototype.createOscillator;
   Audio.prototype.createOscillator = function (...args) {
    audioEvidence.created++; const oscillator = create.apply(this, args), stop = oscillator.stop;
    oscillator.stop = function (...args) { audioEvidence.stops++; return stop.apply(this, args); };
    return oscillator;
   };
  });
  await page.goto(`${origin}/xi/rain/`); await page.waitForFunction(() => window.__rain);
  assert.equal(await page.locator('#previous').isDisabled(), true);
  const originals = [];
  for (const [width, height] of [[320,568],[390,844],[844,390],[1440,900]]) {
   await page.setViewportSize({ width, height });
   for (let i = 0; i < 7; i++) {
    assert.equal(await page.evaluate(() => __rain.beat), i);
    const line = await page.locator('#line').textContent();
    if (originals.length < 7) originals.push(line); else assert.equal(line, originals[i]);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    for (const selector of ['#previous', i === 6 ? '#replay' : '#next', '#pause']) {
     await page.locator(selector).scrollIntoViewIfNeeded(); const box = await page.locator(selector).boundingBox();
     assert.ok(box.width >= 44 && box.height >= 44, `${name} ${width} ${selector} target`);
     assert.ok(box.x >= 0 && box.x + box.width <= width + 1, `${selector} horizontal bounds`);
    }
    if (width === 320 && [0,3,6].includes(i)) await page.screenshot({ path: `${out}/${name}-${width}-beat-${i}.png`, fullPage: true });
    if (i < 6) await page.locator('#next').tap();
   }
   assert.equal(await page.evaluate(() => document.activeElement.id), 'replay');
   for (let i = 5; i >= 0; i--) {
    await page.locator('#previous').focus(); await page.keyboard.press(i % 2 ? 'Space' : 'Enter');
    assert.equal(await page.evaluate(() => __rain.beat), i);
    assert.equal(await page.locator('#line').textContent(), originals[i]);
    assert.equal(await page.locator('.stitch-hello').isVisible(), i <= 2);
    assert.equal(await page.locator('#hello-note').textContent(), '');
    assert.equal(await page.evaluate(() => __rain.moving || __rain.sound), false);
    assert.equal(await page.locator('#replay').isVisible(), false);
   }
   assert.equal(await page.locator('#previous').isDisabled(), true);
   assert.equal(await page.evaluate(() => document.activeElement.id), 'next');
  }
  await page.locator('#hello').click(); await page.locator('#next').click(); await page.locator('#previous').click();
  assert.equal(await page.locator('#hello-note').textContent(), '');
  await page.locator('#sound').click(); await page.waitForFunction(() => __rain.sound); assert.equal(await page.evaluate(() => __rain.sound), true);
  for (let i = 0; i < 4; i++) await page.locator('#next').click();
  const before = await page.evaluate(() => ({ ...audioEvidence }));
  await page.locator('#previous').click();
  const after = await page.evaluate(() => ({ ...audioEvidence }));
  assert.equal(after.created, before.created, 'rewind does not start a sound');
  assert.ok(after.stops > before.stops, 'rewind cancels the current cue');
  assert.equal(await page.evaluate(() => __rain.sound), true, 'sound preference survives rewind');
  await page.locator('#sound').click();
  await page.emulateMedia({ reducedMotion: 'no-preference' }); await page.locator('#pause').click();
  await page.locator('#previous').click();
  assert.equal(await page.evaluate(() => __rain.moving), false);
  assert.equal(await page.locator('#pause').getAttribute('aria-pressed'), 'true');
  assert.deepEqual(errors, []);
  await page.close();
  const fallback = await browser.newPage({ viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' });
  await fallback.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, ...args) { return kind.includes('webgl') ? null : get.call(this, kind, ...args); }; });
  await fallback.goto(`${origin}/xi/rain/?from=street`); await fallback.waitForFunction(() => window.__rain);
  assert.equal(await fallback.evaluate(() => __rain.three), false);
  for (let i = 0; i < 6; i++) await fallback.locator('#next').click();
  for (let i = 5; i >= 0; i--) { await fallback.locator('#previous').click(); assert.equal(await fallback.locator('#line').textContent(), originals[i]); }
  assert.equal(await fallback.locator('#back').getAttribute('href'), '../');
  console.log(`${name}: all seven moments forward/back, four viewport sizes, keyboard/touch, focus, greeting reset, sound cancellation, Stillness and fallback pass.`);
 } finally { await browser.close(); }
}
