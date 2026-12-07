// Optional Chromium checks for the language selection and responsive frame.
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4387';
const shots = await mkdtemp(join(tmpdir(), 'palace-language-review-'));
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
try {
  await page.goto(`${origin}/?lang=en#/tongues`);
  await page.locator('.tongue-languages button').first().waitFor();
  for (const code of ['fr', 'zh-Hans', 'ja', 'nl', 'yo', 'en']) {
    const button = page.locator(`[data-language="${code}"]`);
    await button.focus(); await page.keyboard.press('Enter');
    await page.waitForFunction(code => document.documentElement.lang === code, code);
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
    assert.ok(await button.evaluate(el => el === document.activeElement), 'selection preserves keyboard focus');
    assert.equal(await page.locator('#lang-select').inputValue(), code);
  }
  for (const code of ['en', 'fr', 'zh-Hans', 'ja', 'nl', 'yo']) {
    await page.locator('#lang-select').selectOption(code);
    for (const width of [1440, 1280, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.waitForTimeout(100);
      const frame = await page.evaluate(() => {
        const rect = s => { const r = document.querySelector(s).getBoundingClientRect(); return { left:r.left, right:r.right, top:r.top, bottom:r.bottom, height:r.height }; };
        return { width:document.documentElement.scrollWidth, nav:rect('.view-switch'), controls:rect('.display-controls'), dock:rect('.wayfinder'), reserve:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dock-height')) };
      });
      assert.equal(frame.width, width, `${code} overflow at ${width}`);
      assert.ok(frame.nav.right <= frame.controls.left + 1 || frame.nav.bottom <= frame.controls.top + 1, `${code}: dock tracks overlap at ${width}`);
      assert.ok(Math.abs(frame.reserve - frame.dock.height) <= 1, 'content reserves actual dock height');
      for (const selector of ['#lang-select', '#layers-open', '#still']) {
        const control = page.locator(selector), box = await control.boundingBox();
        assert.ok(box.x >= 0 && box.x + box.width <= width + 1 && box.height >= 44, `${selector} visible and usable at ${width}`);
        assert.ok(await control.innerText(), `${selector} has a visible label`);
      }
      if (width <= 390 && code !== 'en') {
        assert.equal(await page.locator('.tongue-table-wrap thead th:visible').count(), 2);
        assert.equal(await page.locator(`.tongue-table-wrap thead th[lang="${code}"]`).isVisible(), true);
      }
    }
  }
  await page.setViewportSize({ width:1440, height:1000 });
  await page.locator('#lang-select').selectOption('fr');
  await page.locator('#lens-select').selectOption('reach');
  await page.locator('.tongue-lenses [data-lens="glosses"]').focus();
  assert.ok(await page.locator('.i18n-peek').isVisible());
  assert.match(await page.locator('.tongue-lenses [data-lens="glosses"]').getAttribute('aria-describedby'), /language-peek/);
  await page.evaluate(async () => (await import('./src/app/i18n.js')).setLens('off'));
  assert.ok(await page.locator('.i18n-peek').isHidden(), 'live lens changes clear the tooltip');
  assert.equal(await page.locator('[aria-describedby~="language-peek"]').count(), 0);
  await page.screenshot({ path:join(shots,'french-desktop.png') });
  await page.setViewportSize({ width:390, height:844 });
  await page.locator('#lang-select').selectOption('yo');
  await page.evaluate(() => scrollTo(0,0));
  await page.screenshot({ path:join(shots,'yoruba-phone.png') });
  assert.deepEqual(errors, []);
  console.log('PASS: six keyboard-selectable languages, preserved focus, five dock widths, visible controls, paired phone glossary, measured footer clearance and tooltip cleanup. No page errors.');
  console.log(`Screenshots: ${shots}`);
} finally { await browser.close(); }
