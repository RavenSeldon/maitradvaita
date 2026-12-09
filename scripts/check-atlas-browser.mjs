// Optional browser QA, using an existing Playwright install. No new dependency.
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { loadData } from '../src/core/load.js';
import { buildGraph, view } from '../src/core/graph.js';
import { localSystem } from '../src/app/workspace-model.js';
import { foldSystem } from '../src/app/atlas-model.js';
// Expected counts come from the data, so adding a record never breaks the check.
const expected = (() => { const v = view(buildGraph(loadData())), sidus = localSystem(v, 'sidus'); return { nodes: v.nodes.length, relations: v.relations.length, sidus: foldSystem(sidus, 'sidus').nodes.length, sidusAll: sidus.nodes.length }; })();
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4387';
const screenshots = await mkdtemp(join(tmpdir(), 'maitradvaita-atlas-'));
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
const errors = []; page.on('pageerror', e => errors.push(e.message));
const settle = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const open = async route => { await page.goto(`${origin}/#/${route}`); await page.locator('main h1').waitFor(); await settle(); };
try {
  await open('systems/sidus');
  assert.equal(await page.locator('.system-description h2').textContent(), 'Sīdus');
  assert.equal(await page.locator('.system-focus-map .constellation-node').count(), expected.sidus);
  assert.equal(await page.locator('.system-word-map li').count(), expected.sidusAll);
  const star = page.locator('.system-focus-map [data-constellation-node="sidus-e1"]');
  await star.focus(); assert.ok(await page.locator('.system-focus-map .constellation-edge.is-lit').count() > 0);
  await page.keyboard.press('Enter'); await page.locator('.local-system').waitFor();
  assert.ok(page.url().endsWith('/node/sidus-e1'));
  await page.locator('.map-key a[href="#/systems/sidus"]').click(); await page.locator('.systems-page').waitFor();
  assert.equal(await page.locator('.system-description h2').textContent(), 'Sīdus');
  await page.locator('.realm-ribbon a[href="#/systems/ariela"]').click(); await page.locator('.system-vacancy').waitFor();
  assert.equal(await page.locator('.system-focus-map .constellation-node').count(), 0);
  assert.match(await page.locator('.system-vacancy').textContent(), /waiting for its first work/);
  await page.locator('.realm-ribbon a[href="#/systems/research"]').click(); await page.locator('.system-focus-map').waitFor();
  await page.locator('#layers-open').click(); await page.locator('#layers-panel input[value="relation"]').uncheck();
  assert.equal(await page.locator('.system-focus-map .constellation-edge.contains').count(), 0);
  await page.locator('#layers-panel input[value="record"]').uncheck();
  assert.equal(await page.locator('.constellation-node').count(), 0);
  await page.locator('#layers-panel input[value="record"]').check(); await page.locator('#layers-panel input[value="relation"]').check();
  await page.locator('#layers-close').click();
  console.log('Systems: project/child navigation, keyboard focus, typed paths, empty Ariela and layer isolation pass.');

  await page.locator('.view-switch a[href="#/reading"]').click(); await page.locator('.archive-page').waitFor();
  assert.equal(await page.locator('.archive-record').count(), expected.nodes);
  assert.match(await page.locator('#index-count').textContent(), new RegExp(`${expected.nodes} records · ${expected.relations} relationships`));
  const initialIds = await page.locator('.archive-record').evaluateAll(links => links.map(a => a.dataset.nodeId).sort());
  await page.locator('[data-arrangement="index"]').click();
  assert.deepEqual(await page.locator('.archive-record').evaluateAll(links => links.map(a => a.dataset.nodeId).sort()), initialIds);
  await page.locator('[data-arrangement="realms"]').click();
  await page.locator('#index-query').fill('finite budget'); await page.locator('#index-kind').selectOption('finding');
  assert.match(await page.locator('#index-count').textContent(), /^1 record ·/);
  assert.equal(await page.locator('.archive-record.is-context').count(), 1);
  assert.equal(await page.locator('.archive-record:not(.is-context)').count(), 1);
  await page.locator('.archive-record[data-node-id="sidus-e1"]').click(); await page.locator('.local-system').waitFor();
  await page.goBack(); await page.locator('.archive-page').waitFor();
  assert.equal(await page.locator('#index-query').inputValue(), 'finite budget');
  assert.equal(await page.locator('#index-kind').inputValue(), 'finding');
  await page.locator('#index-reset').click();
  await page.locator('#index-query').fill('no influence is shown');
  assert.equal(await page.locator('.archive-relations .relation-card').count(), 1);
  assert.equal(await page.locator('.archive-relations').getAttribute('open'), '');
  await page.locator('#index-query').fill('this phrase is absent 12345');
  assert.equal(await page.locator('.archive-record').count(), 0);
  assert.equal(await page.locator('.archive-no-results').count(), 1);
  await page.locator('#index-reset').click();
  await page.locator('#archive-jump').selectOption('archive-shared');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'archive-shared');
  assert.match(await page.locator('[data-node-id="baracus"]').textContent(), /AI.*Claude/);
  await page.locator('#layers-open').click(); await page.locator('#layers-panel input[value="myth"]').uncheck();
  assert.equal(await page.locator('[data-node-id="motif-still-point"]').count(), 0);
  await page.locator('#layers-panel input[value="record"]').uncheck();
  assert.equal(await page.locator('.archive-record').count(), 0);
  await page.locator('#layers-panel input[value="record"]').check(); await page.locator('#layers-panel input[value="myth"]').check();
  await page.locator('#layers-close').click();
  console.log('Reading: complete coverage, realm/index parity, query/kind filters, context, preserved search, caveat search, jump navigation and hidden layers pass.');

  for (const route of ['systems/sidus', 'reading']) for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 }); await open(route);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, `${route} overflow at ${width}`);
    // Each rendered link must remain inside the page; SVG graph titles have DOM alternatives.
    if (route === 'reading') assert.equal(await page.locator('.archive-record').count(), expected.nodes);
    await page.screenshot({ path: join(screenshots, `${route.split('/')[0]}-${width}.png`), fullPage: true });
  }
  await page.setViewportSize({ width: 1440, height: 1000 }); await open('systems');
  assert.equal(await page.locator('#music-toggle').getAttribute('aria-pressed'), 'false');
  await page.locator('#music-toggle').click();
  await page.waitForFunction(() => document.querySelector('audio')?.currentTime > 0);
  const before = await page.locator('audio').evaluate(a => a.currentTime);
  await page.locator('.view-switch a[href="#/reading"]').click(); await page.locator('.archive-page').waitFor();
  assert.equal(await page.locator('audio').count(), 1);
  assert.ok(await page.locator('audio').evaluate((a, t) => !a.paused && a.currentTime >= t, before));
  await page.locator('#music-toggle').click();
  assert.deepEqual(errors, []);
  console.log(`Responsive layouts 1440/768/390/320, audio continuity and zero page errors pass. Screenshots: ${screenshots}`);
} finally { await browser.close(); }
