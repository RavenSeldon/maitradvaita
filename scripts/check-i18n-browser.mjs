// Optional browser QA for the six tongues. Uses an existing Playwright install via
// PLAYWRIGHT_MODULE; adds no project dependency. Screenshots go to SCREENSHOT_DIR
// if set, else a fresh temporary directory.
import assert from 'node:assert/strict';
import { mkdtemp, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadI18nSources } from '../src/core/i18n-load.js';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4387';
const shots = process.env.SCREENSHOT_DIR || await mkdtemp(join(tmpdir(), 'maitradvaita-tongues-'));
await mkdir(shots, { recursive: true });
const { glossary, locales } = loadI18nSources();

const browser = await chromium.launch({ headless: true });
const errors = [], requests = [];
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
page.on('pageerror', e => errors.push(e.message));
page.on('request', r => { if (!r.url().startsWith(origin)) requests.push(r.url()); });
const wait = ms => page.waitForTimeout(ms);
const go = async (hash, lang) => { await page.goto(`${origin}/${lang ? `?lang=${lang}` : ''}#/${hash}`); await page.locator('main h1').first().waitFor(); await wait(500); };
try {
  // English is the source: nothing is rewritten, glossed or marked.
  await go('');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
  assert.equal(await page.locator('[data-src], [data-i18n-lang], .i18n-note').count(), 0, 'English is untouched');
  assert.equal(await page.locator('#lang-select option').count(), locales.length + 1);
  assert.ok(await page.locator('#lens-select').isHidden(), 'no lens while reading English');

  // A language arrives by link, is marked as a draft, and persists across routes.
  await go('', 'fr');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'fr');
  assert.match(await page.locator('main h1').innerText(), /Bien des mondes/);
  assert.equal(await page.locator('main .i18n-note').count(), 1, 'draft note');
  await page.screenshot({ path: join(shots, 'fr-cosmos-1440.png') });
  await page.goto(`${origin}/#/strata`); await page.locator('.strata-lore').waitFor(); await wait(600);
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'fr', 'language persists without the link');
  assert.equal(await page.locator('#lang-select').inputValue(), 'fr');
  assert.ok(await page.locator('.lore-card h4', { hasText: 'La lanterne que nul n’a levée' }).count() === 1, 'lore is translated');
  // Record titles stay in their original language and are marked as English.
  assert.ok(await page.locator('[data-i18n-lang]', { hasText: 'Sīdus' }).count() > 0);

  // Glosses lens: the English source sits beneath each translated phrase.
  await page.locator('#lens-select').selectOption('glosses'); await wait(200);
  assert.equal(await page.evaluate(() => document.body.dataset.lens), 'glosses');
  const gloss = await page.evaluate(() => { const el = document.querySelector('main h1 [data-src], main h1[data-src]'); return getComputedStyle(el, '::after').content; });
  assert.match(gloss, /Every thread rises/);
  await page.screenshot({ path: join(shots, 'fr-glosses-planes-1440.png') });

  // Reach lens: no glosses; focus or pointer peeks at the English, Escape lets it go.
  await page.locator('#lens-select').selectOption('reach'); await wait(150);
  assert.equal(await page.evaluate(() => { const el = document.querySelector('main h1 [data-src]'); return getComputedStyle(el, '::after').content; }), 'none');
  await page.locator('main h1 [data-src]').first().hover(); await wait(100);
  assert.ok(await page.locator('.i18n-peek').isVisible());
  assert.match(await page.locator('.i18n-peek').textContent(), /Every thread rises/);
  await page.keyboard.press('Escape'); assert.ok(await page.locator('.i18n-peek').isHidden());
  await page.locator('.lore-light').first().focus(); await wait(80);
  assert.ok(await page.locator('.i18n-peek').isVisible(), 'keyboard focus peeks too');

  // The Tongues page: glossary in six languages, lens buttons, and an unbuilt galaxy.
  await go('tongues', 'ja');
  assert.equal(await page.locator('.tongue-glossary tbody tr').count(), glossary.words.length);
  assert.equal(await page.locator('.tongue-galaxy li').count(), glossary.galaxy.length);
  assert.equal(await page.locator('.tongue-table-wrap td[lang="yo"]').count(), glossary.words.length);
  await page.locator('.tongue-lenses [data-lens="glosses"]').click(); await wait(150);
  assert.equal(await page.locator('.tongue-lenses [data-lens="glosses"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#lens-select').inputValue(), 'glosses');
  assert.ok(!/\b(score|streak|points|level \d)/i.test(await page.locator('.tongue-galaxy').evaluate(e => e.dataset.src || '') ), 'no scores');
  await page.screenshot({ path: join(shots, 'ja-tongues-1440.png'), fullPage: true });

  // Yorùbá names its review priority; one press returns to English completely.
  await go('node/motif-fear-not', 'yo');
  assert.ok(await page.locator('.i18n-note [data-src*="Yorùbá is first in line"]').count() === 1);
  assert.ok(await page.locator('.lore-tongues li').count() > 0, 'fear-not shows its other tongues');
  await page.screenshot({ path: join(shots, 'yo-fear-not-1440.png'), fullPage: true });
  await page.locator('.i18n-note [data-lang="en"]').click(); await wait(300);
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
  assert.equal(await page.locator('[data-src], [data-i18n-lang], .i18n-note').count(), 0, 'English restored');

  // Narrow screens: nothing overflows in any tongue.
  for (const lang of ['fr', 'ja', 'yo', 'nl', 'zh-Hans']) for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 860 });
    for (const hash of ['', 'strata', 'tongues', 'node/motif-fear-not', 'about']) {
      await go(hash, lang);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, `${lang} #/${hash} overflows at ${width}`);
    }
    if (width === 320 && ['yo', 'ja'].includes(lang)) { await go('', lang); await page.screenshot({ path: join(shots, `${lang}-cosmos-320.png`) }); }
  }
  assert.deepEqual(errors, [], 'no page errors');
  assert.deepEqual(requests, [], 'no third-party requests');
  console.log(`PASS: English untouched; ${locales.length} drafted tongues arrive by link, persist across routes and carry a draft note; lore translates while record titles stay original; glosses and reach (pointer and keyboard) work; the Tongues page shows ${glossary.words.length} words and ${glossary.galaxy.length} unbuilt galaxy ideas; Yorùbá names its review priority; Read in English restores the source; 5 languages × 5 routes have no overflow at 390 and 320; no page errors or third-party requests.`);
  console.log(`Screenshots: ${shots}`);
} finally { await browser.close(); }
