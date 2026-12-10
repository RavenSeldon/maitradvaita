// A slow module must not leave an apparently usable, unbound start control.
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin = process.env.PALACE_ORIGIN || 'http://127.0.0.1:4387';
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/xi/game.js', async route => { await gate; await route.continue(); });
  await page.goto(`${origin}/xi/`, { waitUntil: 'commit' });
  await page.locator('#begin').waitFor();
  assert.equal(await page.locator('#begin').isDisabled(), true);
  release();
  await page.waitForFunction(() => !document.querySelector('#begin').disabled);
  await page.locator('#begin').click();
  await page.locator('#btn-pause').click();
  assert.equal(await page.locator('#pause').isVisible(), true);
  console.log('Delayed city module: entry stays disabled until ready; first click starts play.');
} finally { await browser.close(); }
