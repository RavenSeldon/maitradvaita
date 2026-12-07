// Optional browser QA for the upper planes (readings and lore). Uses an existing
// Playwright install via PLAYWRIGHT_MODULE; adds no project dependency.
// Screenshots go to SCREENSHOT_DIR if set, else a fresh temporary directory.
import assert from 'node:assert/strict';
import { mkdtemp, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadData } from '../src/core/load.js';
import { buildGraph, view } from '../src/core/graph.js';
import { loreModel } from '../src/app/lore-model.js';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4387';
const shots = process.env.SCREENSHOT_DIR || await mkdtemp(join(tmpdir(), 'maitradvaita-lore-'));
await mkdir(shots, { recursive: true });
const lore = loreModel(view(buildGraph(loadData())));
const stops = lore.motifs.filter(m => m.echoes.length);

const browser = await chromium.launch({ headless: true });
const errors = [], requests = [];
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference', deviceScaleFactor: 2 });
page.on('pageerror', e => errors.push(e.message));
page.on('request', r => { if (!r.url().startsWith(origin)) requests.push(r.url()); });
await page.addInitScript(() => {
  localStorage.setItem('palace-still', 'false');
  window.planeFrames = 0;
  const clear = CanvasRenderingContext2D.prototype.clearRect;
  CanvasRenderingContext2D.prototype.clearRect = function (...a) { if (this.canvas.id === 'strata-canvas') window.planeFrames++; return clear.apply(this, a); };
});
const settle = () => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
const frames = () => page.evaluate(() => window.planeFrames);
const wait = ms => page.waitForTimeout(ms);
const layer = async (name, on) => {
  await page.locator('#layers-open').click();
  const box = page.locator(`#layers-panel input[value="${name}"]`);
  on ? await box.check() : await box.uncheck();
  await page.locator('#layers-close').click(); await settle();
};
try {
  await page.goto(`${origin}/#/strata`); await page.locator('.strata-lore').waitFor(); await wait(1400); await settle();
  assert.equal(await page.locator('.lore-card').count(), lore.motifs.length);
  assert.equal(await page.locator('.lore-readings li').count(), lore.readings.length);
  assert.equal(await page.locator('.lore-readings .lore-caveat').count(), lore.readings.length, 'every reading shows its caveat');
  assert.equal(await page.locator('.lore-card .register-imagined').count(), lore.motifs.length);
  await page.screenshot({ path: join(shots, 'planes-1440.png') });

  // Keyboard: reach the wander control and step through the lore in order.
  const wander = page.locator('[data-wander]');
  await wander.focus(); await page.keyboard.press('Enter'); await settle();
  assert.equal(await page.locator('#strata-record').inputValue(), stops[0].node.id);
  assert.match(await page.locator('#strata-status').textContent(), new RegExp(`Echo 1 of ${stops.length}`));
  await page.keyboard.press('Enter'); await settle();
  assert.equal(await page.locator('#strata-record').inputValue(), stops[1].node.id);
  assert.match(page.url(), new RegExp(`#/strata/${stops[1].node.id}$`));

  // Light is finite: the pulse runs, then the canvas rests.
  const light = page.locator(`.lore-light[data-focus="${stops[2].node.id}"]`);
  const f0 = await frames(); await light.click(); await wait(500);
  const f1 = await frames(); assert.ok(f1 - f0 > 5, `pulse should animate (${f1 - f0} frames)`);
  await wait(1500); const f2 = await frames(); await wait(800);
  assert.equal(await frames(), f2, 'no drawing at rest after the pulse');
  await page.locator('.strata-stage').screenshot({ path: join(shots, 'planes-echo-lit.png') });

  // Still cancels a pulse already in flight, and starts none.
  await light.click(); await wait(150);
  await page.locator('#still').click(); await wait(60); const s0 = await frames(); await wait(700);
  assert.ok(await frames() - s0 <= 1, 'Still stopped the pulse');
  const s1 = await frames(); await wander.click(); await wait(900);
  assert.ok(await frames() - s1 <= 1, 'no pulse in Still mode');
  await page.locator('#still').click();

  // One filter: hiding Myth removes lore and the wander; hiding Interpretation removes readings.
  await layer('myth', false);
  assert.equal(await page.locator('.lore-card').count(), 0);
  assert.equal(await page.locator('[data-wander]').count(), 0);
  assert.equal(await page.locator('#strata-record option[value^="motif-"]').count(), 0);
  assert.ok(await page.locator('.lore-readings li').count() > 0);
  await layer('interpretation', false);
  assert.equal(await page.locator('.strata-lore').count(), 0, 'nothing left to read aloud');
  await layer('myth', true); await layer('interpretation', true);

  // Lore on a record page is labelled imagined; relation cards carry their register.
  await page.goto(`${origin}/#/node/motif-unlifted-lantern`); await page.locator('.lore-panel').waitFor();
  assert.ok(await page.locator('.lore-panel .register-imagined').count() === 1);
  assert.ok(await page.locator('.relation-card .register-imagined').count() > 0);
  await page.screenshot({ path: join(shots, 'lore-record-1440.png'), fullPage: true });
  await page.goto(`${origin}/#/node/seventh-seat`); await page.locator('.relation-card').first().waitFor();
  for (const key of ['inferred', 'imagined']) assert.ok(await page.locator(`.relation-card .register-${key}`).count() > 0, key);

  // Reading search reaches lore by its words and its character.
  await page.goto(`${origin}/#/reading`); await page.locator('#index-query').fill('燈'); await settle();
  assert.ok(await page.locator('.archive-record[data-node-id="motif-unlifted-lantern"]').count() === 1);

  for (const width of [768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${origin}/#/strata`); await page.locator('.strata-lore').waitFor(); await wait(1300);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, `overflow at ${width}`);
    if (width === 390) {
      await page.screenshot({ path: join(shots, 'planes-390.png') });
      await page.locator('.strata-lore').scrollIntoViewIfNeeded();
      await page.screenshot({ path: join(shots, 'lore-390.png') });
    }
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${origin}/#/strata`); await page.locator('.strata-lore').evaluate(e => e.scrollIntoView({ behavior: 'instant' })); await wait(300);
  await page.screenshot({ path: join(shots, 'lore-1440.png') });

  assert.deepEqual(errors, [], 'no page errors');
  assert.deepEqual(requests, [], 'no third-party requests');
  console.log(`PASS: ${lore.motifs.length} lore cards and ${lore.readings.length} caveated readings render; keyboard wander steps in order; the echo pulse is finite, rests afterwards and stops for Still; Myth/Interpretation filters hide lore, wander and readings; record pages and relation cards carry registers; reading search finds lore; 768/390/320 have no overflow; no page errors or third-party requests.`);
  console.log(`Screenshots: ${shots}`);
} finally { await browser.close(); }
