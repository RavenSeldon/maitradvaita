import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4387';
const screenshots = await mkdtemp(join(tmpdir(), 'maitradvaita-nirvana-'));
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
const errors = [], remote = [];
page.on('pageerror', error => errors.push(error.message));
page.on('request', request => { if (!request.url().startsWith(origin)) remote.push(request.url()); });
const settle = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)))));
try {
  await page.goto(`${origin}/#/node/motif-nirvana`); await page.locator('.encounter-notes > summary').click(); await page.locator('.lore-references').waitFor(); await settle();
  assert.equal(await page.locator('h1').textContent(), 'CyberWakanda Dojo');
  assert.equal(await page.locator('.reference-room').count(), 3);
  assert.equal(await page.locator('.reference-room li a').count(), 32);
  assert.equal(await page.locator('.reference-room[open]').count(), 1);
  assert.equal(await page.locator('audio').count(), 0);
  assert.match(await page.locator('.record-meta').first().textContent(), /unchecked/i);
  const theatre = page.locator('.reference-room').nth(1);
  await theatre.locator('summary').focus(); await page.keyboard.press('Enter');
  assert.equal(await theatre.getAttribute('open'), '');
  assert.match(await theatre.textContent(), /chapter 1201/);
  await page.locator('.sanctum-record > summary').click();
  await page.locator('.place-actions [data-save-place]').click();
  await page.locator('.place-actions a').click(); await page.locator('.saved-places').waitFor();
  await page.locator('.saved-places a[href="#/node/motif-nirvana"]').click(); await page.locator('.lore-references').waitFor(); await settle();
  assert.equal(await page.locator('.reference-room').nth(1).getAttribute('open'), '');
  // Hide every trace through the authoritative layer filter, then recover it.
  await page.locator('#layers-open').click(); await page.locator('#layers-panel input[value="myth"]').uncheck();
  assert.equal(await page.locator('.lore-references').count(), 0);
  assert.equal(await page.locator('.place-actions').count(), 0);
  await page.locator('#layers-panel input[value="myth"]').check(); await page.locator('#layers-close').click();
  await page.locator('.reference-room').nth(1).locator('summary').click();
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 }); await settle();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, `Overflow at ${width}`);
    await page.locator('.lore-references').screenshot({ path: join(screenshots, `nirvana-references-${width}.png`) });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.locator('.lore-panel').screenshot({ path: join(screenshots, 'nirvana-room.png') });
  for (const code of ['fr', 'zh-Hans', 'ja', 'nl', 'yo', 'en']) {
    await page.locator('#lang-select').selectOption(code); await settle();
    assert.equal(await page.locator('.reference-room li a').count(), 32);
    assert.equal(await page.locator('.lore-verse p').count(), 6);
    assert.ok(await page.locator('.reference-room li p[lang="en"]').count() > 0);
  }
  await page.locator('#search-open').click(); await page.locator('#search-input').fill('CyberWakanda Dojo');
  assert.equal(await page.locator('.search-result[href="#/node/motif-nirvana"]').count(), 1);
  await page.keyboard.press('Escape');
  assert.deepEqual(remote, []); assert.deepEqual(errors, []);
  console.log(`CyberWakanda Dojo: 32 attributed doors, keyboard disclosures, save/return, hidden-layer isolation, six languages, search, 1440/390/320 layouts, no remote requests or page errors. Screenshots: ${screenshots}`);
} finally { await browser.close(); }
