// Optional integration check using the same existing Playwright as the atlas checks.
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4387';
const screenshots = await mkdtemp(join(tmpdir(), 'maitradvaita-journey-'));
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const errors = []; page.on('pageerror', e => errors.push(e.message));
const settle = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)))));
const route = async hash => { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForURL(`**/${hash}`); await settle(); };
const closeEnough = async y => assert.ok(Math.abs(await page.evaluate(() => scrollY) - y) < 4, `Reading position should return to ${y}; found ${await page.evaluate(() => scrollY)}`);
try {
  await page.goto(`${origin}/#/node/sidus-e1`); await page.locator('.place-actions').waitFor(); await settle();
  assert.equal(await page.locator('audio').count(), 0);
  await page.locator('[data-save-place="sidus-e1"]').focus(); await page.keyboard.press('Enter');
  assert.equal(await page.locator('[data-save-place="sidus-e1"]').getAttribute('aria-pressed'), 'true');
  await page.locator('.local-system > summary').click();
  await page.locator('[data-place="citation-sidus-e1"] > summary').click();
  await page.evaluate(() => scrollTo(0, 650)); await settle();
  const y = await page.evaluate(() => scrollY); assert.ok(y > 0);
  // Following a typed outgoing neighbour should not erase the reading place.
  const neighbour = await page.locator('#record-context .context-link[href^="#/node/"]').first().getAttribute('href');
  assert.ok(neighbour); await route(neighbour);
  await page.goBack(); await page.locator('[data-place="citation-sidus-e1"]').waitFor(); await settle();
  assert.equal(await page.locator('.local-system').getAttribute('open'), null);
  assert.equal(await page.locator('[data-place="citation-sidus-e1"]').getAttribute('open'), '');
  await closeEnough(y);
  await page.reload(); await page.locator('.place-actions').waitFor(); await settle();
  await closeEnough(y);
  assert.equal(await page.locator('[data-save-place="sidus-e1"]').getAttribute('aria-pressed'), 'true');
  await page.locator('[data-read-start]').click(); await closeEnough(0);
  assert.equal(await page.locator('h1').evaluate(el => el === document.activeElement), true);
  await route('#/reading');
  assert.equal(await page.locator('.saved-places a[href="#/node/sidus-e1"]').count(), 1);
  await route('#/node/motif-black-dialectics');
  await page.locator('.place-actions [data-save-place]').click();
  await route('#/reading');
  assert.equal(await page.locator('.saved-places li').count(), 2);
  await page.locator('#layers-open').click(); await page.locator('#layers-panel input[value="myth"]').uncheck();
  assert.equal(await page.locator('.saved-places a[href="#/node/motif-black-dialectics"]').count(), 0);
  await page.locator('#layers-panel input[value="myth"]').check();
  assert.equal(await page.locator('.saved-places li').count(), 2);
  await page.locator('#layers-close').click();
  await page.locator('.saved-places [data-save-place="motif-black-dialectics"]').click();
  assert.equal(await page.locator('.saved-places li').count(), 1);
  assert.equal(await page.locator('.saved-places [data-save-place="sidus-e1"]').evaluate(el => el === document.activeElement), true);
  await page.locator('[data-undo-places]').focus(); await page.keyboard.press('Enter');
  assert.equal(await page.locator('.saved-places li').count(), 2);
  assert.equal(await page.locator('.saved-places [data-save-place="motif-black-dialectics"]').evaluate(el => el === document.activeElement), true);
  await page.locator('[data-clear-places]').click();
  assert.equal(await page.locator('.saved-places li').count(), 0);
  assert.equal(await page.locator('[data-clear-places]').isDisabled(), true);
  assert.equal(await page.locator('[data-undo-places]').evaluate(el => el === document.activeElement), true);
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.saved-places li').count(), 2);
  await page.reload(); await page.locator('.saved-places').waitFor();
  assert.equal(await page.locator('.saved-places li').count(), 2);
  await page.locator('.saved-places [data-save-place="motif-black-dialectics"]').click();
  // Chamber disclosures and room routes participate in the same return journey.
  await route('#/chamber/sidus/e1');
  await page.locator('.chamber-words > summary').click();
  const chamberY = await page.evaluate(() => scrollY);
  await route('#/node/sidus-e1'); await page.goBack(); await settle();
  assert.equal(await page.locator('.chamber-words').getAttribute('open'), ''); await closeEnough(chamberY);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const hash of ['#/reading', '#/node/sidus-e1']) {
      await route(hash);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, `${hash} overflows at ${width}`);
      await page.screenshot({ path: join(screenshots, `${hash.includes('reading') ? 'saved' : 'record'}-${width}.png`), fullPage: true });
    }
  }
  // Language changes retain the source-language record and navigation controls.
  await page.locator('#lang-select').selectOption('fr'); await settle();
  assert.equal(await page.locator('.place-actions [data-save-place]').count(), 1);
  await page.locator('#lang-select').selectOption('en'); await settle();
  await route('#/reading'); await page.locator('[data-clear-places]').click();
  await page.reload(); await page.locator('.saved-places').waitFor();
  assert.equal(await page.locator('.saved-places li').count(), 0);
  // Denied local and session storage do not prevent reading or saving in memory.
  const denied = await browser.newPage({ reducedMotion: 'reduce' });
  denied.on('pageerror', e => errors.push(e.message));
  await denied.addInitScript(() => { Storage.prototype.getItem = Storage.prototype.setItem = () => { throw Error('Storage denied for QA'); }; });
  await denied.goto(`${origin}/#/node/sidus-e1`); await denied.locator('.place-actions [data-save-place]').click();
  await denied.locator('.place-actions a[href="#/reading"]').click(); await denied.locator('.saved-places').waitFor();
  assert.equal(await denied.locator('.saved-places li').count(), 1);
  assert.match(await denied.locator('.saved-places').textContent(), /storage is unavailable/);
  await denied.locator('[data-clear-places]').click();
  await denied.locator('[data-undo-places]').click();
  assert.equal(await denied.locator('.saved-places li').count(), 1);
  await denied.close();
  assert.deepEqual(errors, []);
  console.log(`Journey: keyboard save, typed-neighbour Back, scroll/disclosures, reload, start, chamber return, removal/clear, layer isolation, storage denial, language switch and 1440/390/320 layouts pass. Screenshots: ${screenshots}`);
} finally { await browser.close(); }
