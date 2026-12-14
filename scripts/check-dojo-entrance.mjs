import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4392';
const shots = await mkdtemp(join(tmpdir(), 'dojo-entrance-'));
const browser = await chromium.launch();
const errors = [], remote = [];
try {
  for (const [width,height] of [[1440,1000],[390,844],[320,568]]) {
    const page = await browser.newPage({viewport:{width,height}});
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => { if (!r.url().startsWith(origin)) remote.push(r.url()); });
    await page.goto(origin);
    await page.locator('.threshold .author-neon').waitFor();
    await page.evaluate(async () => {
      for (const family of ['Dune Rise','Space Mono','Fraunces']) {
        const faces = await document.fonts.load(`20px "${family}"`);
        if (!faces.length || faces.some(face => face.status !== 'loaded')) throw Error(`Font missing: ${family}`);
      }
    });
    for (const selector of ['.threshold .author-neon','.cosmos-intro .author-neon']) {
      if (selector.startsWith('.cosmos')) { await page.keyboard.press('Escape'); await page.reload(); await page.locator(selector).waitFor(); }
      const root = page.locator(selector);
      assert(await page.locator('body').evaluate(el => el.classList.contains('still')));
      assert.equal(await root.locator('.author-dojo-still').getAttribute('aria-pressed'),'true');
      assert.equal(await root.locator('.author-dojo-personal').getAttribute('open'),null);
      assert.equal(await root.locator('.author-neon-symbols').isVisible(),false);
      assert.equal(await root.locator('.author-neon-statement').isVisible(),false);
      assert((await root.locator('.author-dojo-title').evaluate(el=>getComputedStyle(el).fontFamily)).includes('Dune Rise'));
      assert((await root.locator('.author-dojo-subtitle').evaluate(el=>getComputedStyle(el).fontFamily)).includes('Space Mono'));
      assert((await root.locator('.author-dojo-note').evaluate(el=>getComputedStyle(el).fontFamily)).includes('Fraunces'));
      const art=root.locator('.author-night-orca img'); await art.evaluate(img=>img.decode());
      const box=await art.boundingBox(); assert(box.width>width*.25 && box.x>=0 && box.x+box.width<=width+1 && box.y+box.height<=height,JSON.stringify({width,box}));
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await page.screenshot({path:join(shots,`${selector.startsWith('.threshold')?'entry':'home'}-${width}.png`)});
      await root.locator('summary').click();
      assert(await root.locator('.author-neon-statement').isVisible());
      for(const line of ['I love 420','I love FKA twigs','I love Esdeekid','I love Z3than','swerve...4raws','SDZ','Vancouver Redlight']) assert((await root.textContent()).includes(line));
      await root.locator('summary').click();
    }
    // An explicit later motion choice persists; reduced motion overrides it.
    await page.locator('.cosmos-intro [data-dojo-still]').click();
    await page.reload(); await page.locator('.cosmos-intro [data-dojo-still]').waitFor();
    assert.equal(await page.locator('.cosmos-intro [data-dojo-still]').getAttribute('aria-pressed'),'false');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>document.querySelector('.cosmos-intro [data-dojo-still]').getAttribute('aria-pressed')==='true');
    assert.equal(await page.locator('.cosmos-intro [data-dojo-still]').getAttribute('aria-pressed'),'true');
    await page.close();
  }
  assert.deepEqual(errors,[]); assert.deepEqual(remote,[]);
  console.log(`PASS: local fonts, calm default, optional signatures, Stillness persistence, reduced motion, full Orca, desktop/mobile; ${shots}`);
} finally { await browser.close(); }
