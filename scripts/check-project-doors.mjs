import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadData } from '../src/core/load.js';
import { projectDestination } from '../src/core/destinations.js';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4387';
const shots = await mkdtemp(join(tmpdir(), 'palace-project-doors-'));
const browser = await chromium.launch({ headless:true });
const page = await browser.newPage({ viewport:{ width:1440, height:1000 }, reducedMotion:'reduce' });
const errors = []; page.on('pageerror', e => errors.push(e.message));
const data = loadData();
try {
  for (const n of data.nodes.filter(n => n.kind === 'work' || n.parent)) {
    await page.goto(`${origin}/?lang=en#/node/${n.id}`);
    const door = page.locator('.chamber-page > .project-door .project-launch');
    await door.waitFor();
    const d = projectDestination(data, n.id);
    assert.equal(await door.getAttribute('href'), d.url, n.id);
    if (!d.local) {
      assert.equal(await door.getAttribute('target'), '_blank');
      assert.match(await door.getAttribute('rel'), /noopener/);
    }
  }
  await page.goto(`${origin}/?lang=fr#/node/schrodingers-civilization`);
  await page.locator('.project-resources').waitFor();
  assert.equal(await page.locator('.project-resources a').count(), 3);
  await page.screenshot({ path:join(shots,'project-desktop.png') });
  await page.locator('#search-open').click();
  assert.ok(await page.locator('#search-dialog').isVisible());
  await page.locator('#search-input').fill('Sīdus');
  assert.ok(await page.locator('#search-results a').count());
  await page.keyboard.press('Escape');
  await page.locator('#search-dialog').waitFor({ state:'hidden' });
  await page.locator('main').focus(); await page.keyboard.press('/');
  assert.ok(await page.locator('#search-dialog').isVisible());
  await page.keyboard.press('Escape');
  await page.locator('#search-dialog').waitFor({ state:'hidden' });
  assert.equal(await page.locator('#search-open kbd').count(), 0);
  await page.locator('#lang-select').focus(); await page.keyboard.press('/');
  assert.ok(await page.locator('#search-dialog').isHidden(), 'shortcut leaves select input alone');
  for (const route of ['systems/sidus','strata/sidus-e1','reading','node/schrociv-atlas']) {
    for (const width of [1440,390,320]) {
      await page.setViewportSize({width,height:1000});
      await page.goto(`${origin}/?lang=fr#/${route}`);
      await page.locator('.project-launch').first().waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, `${route} ${width}`);
      const box = await page.locator('#search-open').boundingBox();
      assert.ok(box.width >= 44 && box.height >= 44 && box.x+box.width <= width+1);
    }
  }
  await page.goto(`${origin}/?lang=en#/reading`);
  await page.locator('.archive-record').first().waitFor();
  assert.equal(await page.locator('.archive-tree .project-launch').count(), data.nodes.filter(n => n.kind === 'work').length);
  await page.locator('#layers-open').click();
  await page.locator('#layers-panel input[value="record"]').uncheck();
  assert.equal(await page.locator('main .project-launch').count(), 0, 'hidden works have no external doors');
  await page.locator('#layers-panel input[value="record"]').check();
  await page.locator('#layers-close').click();
  assert.deepEqual(errors, []);
  console.log('PASS: every work/child doorway, exact external URLs, local reserved shrine, related resources, four surfaces at three widths, layer isolation, search button and keyboard shortcut. No page errors.');
  console.log(`Screenshots: ${shots}`);
} finally { await browser.close(); }
