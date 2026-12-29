// Optional Chromium presentation checks. Uses an existing Playwright installation.
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4387';
const shots = await mkdtemp(join(tmpdir(), 'palace-final-sweep-'));
const browser = await chromium.launch({ headless:true });
const page = await browser.newPage({ reducedMotion:'reduce' });
// These checks exercise the interior; first-visit behavior is covered by check-portal-browser.
await page.addInitScript(() => localStorage.setItem('palace-welcomed-v1', 'yes'));
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const routes = ['', 'systems/sidus', 'strata', 'reading', 'tongues', 'node/sidus-e1', 'about'];
try {
  for (const width of [1440, 1280, 768, 390, 320]) {
    await page.setViewportSize({ width, height:width < 500 ? 844 : 900 });
    for (const route of routes) {
      await page.goto(`${origin}/?lang=en#/${route}`);
      await page.locator('main h1').waitFor();
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, `${route || 'cosmos'} overflow at ${width}`);
      // The home sky has its own motion control. Stillness belongs to the interiors.
      if (!route) assert.equal(await page.locator('#still').isHidden(), true);
      for (const control of ['#search-open', '#lang-select', route ? '#still' : '.cosmos-intro [data-wheel-motion]']) {
        const box = await page.locator(control).boundingBox();
        assert.ok(box && box.x >= 0 && box.x + box.width <= width + 1, `${route}: ${control} fits at ${width}`);
      }
      if (width === 1280) {
        const nav = await page.locator('.view-switch').boundingBox();
        const controls = await page.locator('.display-controls').boundingBox();
        assert.ok(Math.abs(nav.y + nav.height / 2 - controls.y - controls.height / 2) < 2, 'English desktop dock uses one row');
      }
      if ([1440,390].includes(width)) await page.screenshot({ path:join(shots,`${width}-${route.replaceAll('/','-') || 'cosmos'}.png`) });
    }
  }
  // A long result list must scroll without losing the query or close control.
  for (const size of [{width:1280,height:720},{width:390,height:844},{width:320,height:480},{width:844,height:390}]) {
    await page.setViewportSize(size);
    await page.locator('#search-open').click();
    await page.locator('#search-results').evaluate(el => { el.scrollTop = el.scrollHeight; });
    const bounds = await page.evaluate(() => {
      const box = s => { const r = document.querySelector(s).getBoundingClientRect(); return { top:r.top,bottom:r.bottom }; };
      return { close:box('#search-close'), input:box('#search-input'), results:box('#search-results'), height:innerHeight };
    });
    assert.ok(bounds.close.top >= 0 && bounds.close.bottom < bounds.height, 'close remains on screen');
    assert.ok(bounds.input.top >= 0 && bounds.input.bottom <= bounds.results.top, 'query remains above results');
    assert.ok(bounds.results.bottom <= bounds.height && bounds.results.bottom - bounds.results.top >= 60, 'result region remains usable');
    await page.locator('#search-input').fill('zzzx-no-matching-thread');
    assert.equal(await page.locator('.search-result').count(), 0);
    await page.locator('#search-input').fill('Sīdus');
    assert.ok(await page.locator('.search-result').count() > 0);
    await page.screenshot({ path:join(shots,`search-${size.width}x${size.height}.png`) });
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#search-dialog').isVisible(), false);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'search-open');
  }
  assert.deepEqual(errors, []);
  console.log('PASS: seven routes at five widths; one-row desktop dock; bounded search at phone and landscape sizes; empty/results states, Escape and restored focus. No page errors.');
  console.log(`Screenshots: ${shots}`);
} finally { await browser.close(); }
