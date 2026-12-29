import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const {chromium,webkit} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4387';
const dir = process.env.SHOTS || '../beacon';
await mkdir(dir, {recursive:true});
for (const engine of [chromium,webkit]) {
  const browser = await engine.launch();
  try {
    for (const [width,height] of [[390,844],[1366,850],[320,667],[844,390]]) {
      const p = await browser.newPage({viewport:{width,height},hasTouch:width<900,reducedMotion:'reduce'});
      const errors = [];
      p.on('pageerror', e=>errors.push(e.message));
      p.setDefaultTimeout(6500);
      const light = p.locator('#red-thread'), panel = p.locator('#thread-panel');
      const shot = async tag => p.screenshot({path:dir+'/'+engine.name()+'-'+width+'-'+tag+'.png'});
      const open = async () => {
        await light.click();
        await panel.waitFor();
        assert.equal(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
        assert.equal(await panel.locator('.star-doors a').count(),8);
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
      };
      await p.goto(origin+'/#/realm/research');
      await light.waitFor();
      await p.evaluate(()=>document.fonts.ready);
      await shot('gallery');
      await p.locator('a.realm-chamber-door[href="#/chamber/sidus"]').click();
      await p.locator('.chamber-rooms-nav a').first().click();
      await p.locator('#room-e0a a[rel=next]').click();
      await p.waitForURL('**/#/chamber/sidus/e0b');
      await p.locator('#room-e0b a[rel=next]').click();
      await p.waitForURL('**/#/chamber/sidus/e1');
      await p.reload();
      await open();
      await shot('trail');
      assert.match(await panel.locator('.footsteps div').innerText(),/One Budget/);
      const back = panel.locator('.footsteps a').first();
      assert.equal(await back.getAttribute('href'),'#/chamber/sidus/e0b');
      await panel.locator('summary').click();
      await panel.locator('.footsteps [href="#/chamber/sidus/e0a"]').click();
      await p.waitForURL('**/#/chamber/sidus/e0a');
      await open();
      assert.equal(await panel.locator('.footsteps a').count(),2);
      await p.keyboard.press('Escape');
      await panel.waitFor({state:'hidden'});
      assert.ok(await light.evaluate(el=>el===document.activeElement));
      await p.goto(origin+'/#/node/motif-manjushri');
      await p.locator('.echo-door').click();
      await p.locator('.echo-reading').waitFor();
      await open();
      await shot('echo');
      assert.match(await panel.locator('.footsteps div').innerText(),/honest mirror/);
      await panel.locator('a[href="#/realm/ariela"]').click();
      await p.locator('[data-gallery="ariela"]').waitFor();
      await p.locator('#layers-open').click();
      await p.locator('#layers-panel [value="myth"]').uncheck();
      await p.locator('#layers-close').click();
      await open();
      assert.doesNotMatch(await panel.innerHTML(),/motif-manjushri|honest mirror/i);
      await panel.locator('[data-clear]').click();
      assert.equal(await panel.locator('.footsteps a').count(),0);
      await panel.locator('a[href="#/"]').click();
      await p.locator('.cosmos-page').waitFor({state:'attached'});
      await p.locator('.threshold-mobile-entry').waitFor();
      assert.equal(await light.count(),0);
      assert.equal(await panel.count(),0);
      assert.deepEqual(errors,[]);
      console.log(engine.name(),width,'pass');
      await p.close();
    }
  } finally { await browser.close(); }
}
