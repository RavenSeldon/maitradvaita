import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4392';
const shots = await mkdtemp(join(tmpdir(), 'dojo-entrance-'));
const browser = await (process.env.BROWSER_ENGINE === 'webkit' ? webkit : chromium).launch();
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
      const portraits=root.locator('.author-star img');
      assert.equal(await portraits.count(),22);
      // The full rotation is covered by check-portrait-loading. Do not force distant downloads here.
      const near = root.locator('.author-star:not([data-wheel-position="far"]) img');
      assert(await near.count()>0);
      await near.evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
      await page.waitForFunction(selector=>[...document.querySelectorAll(selector+' .author-star:not([data-wheel-position="far"])')].every(e=>e.dataset.portraitState==='ready'),selector);
      assert(await near.evaluateAll(images=>images.every(i=>i.naturalWidth>300)));
      const eager=root.locator('.author-cheshire img, .author-buddha-watermark img, .author-crown-portrait img');
      assert.equal(await eager.count(),4);
      assert(await eager.evaluateAll(images=>Promise.all(images.map(async i=>{
        await i.decode();
        return i.loading==='eager' && i.naturalWidth===+i.getAttribute('width') && i.naturalHeight===+i.getAttribute('height');
      })).then(results=>results.every(Boolean))));
      const banner=root.locator('.author-music-banner');
      assert(await banner.isVisible());
      for(const name of ['FKA twigs','Esdeekid','Z3than','420','4raws','SDZ!']) assert((await banner.textContent()).includes(name));
      assert.equal(await banner.locator('details').count(),0);
      const bannerBox=await banner.boundingBox();
      if (height===568) {
        // The Midnight Cheshire artwork puts the artist row at the fold on short screens.
        assert(bannerBox.y < height);
        await banner.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
        const shown=await banner.boundingBox();
        assert(shown.y>=0 && shown.y+shown.height<height);
      } else assert(bannerBox.y+bannerBox.height<height);
      assert((await root.locator('.author-star-central').textContent()).includes('Raven Seldon | DJ Ben.MD'));
      assert((await root.locator('.author-star-beyond-netero').textContent()).includes('Beyond Netero'));
      const clock=root.locator('[data-nenoclock]'); await clock.scrollIntoViewIfNeeded();
      const before=await clock.locator('time').first().textContent();
      await page.waitForFunction(({selector,before})=>document.querySelector(selector+' time').textContent!==before,{selector:selector+' [data-nenoclock]',before});
      assert.equal(await clock.locator('[role=timer]').getAttribute('aria-live'),'off');
      assert(await clock.locator('time').evaluateAll(nodes=>nodes.every(node=>node.scrollWidth<=node.clientWidth)), 'clock values must not overflow their cells');
      const eureka=root.locator('.author-eureka');
      assert((await eureka.textContent()).includes('AKUMA LIGHT DISTRICT'));
      assert.equal(await eureka.locator('strong').textContent(),'EUREKA');
      const sign=await eureka.boundingBox();assert(sign.x>=0 && sign.x+sign.width<=width+1);
      assert(await eureka.evaluate(e=>e.scrollWidth<=e.clientWidth));
      const door=root.getByRole('link',{name:'Enter Cyberwakanda Dojo — NIRVANA'});
      await door.scrollIntoViewIfNeeded();
      await door.locator('img[data-revealed]').waitFor();
      await door.locator('img').evaluate(img=>img.decode());
      assert.equal(await door.getAttribute('href'),'#/node/motif-nirvana');
      const doorBox=await door.boundingBox();
      assert(doorBox.width>=44 && doorBox.height>=44 && doorBox.x>=0 && doorBox.x+doorBox.width<=width+1);
      await page.screenshot({path:join(shots,`door-${selector.startsWith('.threshold')?'entry':'home'}-${width}.png`)});
      await root.scrollIntoViewIfNeeded();

      assert(await page.locator('body').evaluate(el => el.classList.contains('still')));
      assert.equal(await root.locator('.author-dojo-still').count(),0);
      assert.equal(await root.locator('.author-dojo-personal').getAttribute('open'),null);
      assert.equal(await root.locator('.author-neon-symbols').isVisible(),false);
      assert.equal(await root.locator('.author-neon-statement').isVisible(),false);
      assert((await root.locator('.author-dojo-title').evaluate(el=>getComputedStyle(el).fontFamily)).includes('Dune Rise'));
      assert((await root.locator('.author-dojo-subtitle').evaluate(el=>getComputedStyle(el).fontFamily)).includes('Space Mono'));
      assert((await root.locator('.author-dojo-note').evaluate(el=>getComputedStyle(el).fontFamily)).includes('Fraunces'));
      const art=root.locator('.author-night-orca img'); await art.evaluate(img=>img.decode());
      const box=await art.boundingBox(); assert(box.width>width*.25 && box.x>=0 && box.x+box.width<=width+1,JSON.stringify({width,box}));
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await page.evaluate(()=>{const t=document.querySelector('.threshold');if(t)t.scrollTop=0;window.scrollTo(0,0)});
      await page.screenshot({path:join(shots,`${selector.startsWith('.threshold')?'entry':'home'}-${width}.png`)});
      await root.locator('summary').click();
      assert(await root.locator('.author-neon-statement').isVisible());
      for(const line of ['I love 420','I love FKA twigs','I love Esdeekid','I love Z3than','swerve...4raws','SDZ','Vancouver Redlight']) assert((await root.textContent()).includes(line));
      await root.locator('summary').click();
    }
    // The frozen home hides Stillness. The live control remains available in interiors.
    assert(await page.locator('#still').isHidden());
    await page.goto(origin+'/#/systems');await page.locator('.systems-page').waitFor();
    await page.locator('#still').click();
    await page.reload();await page.locator('.systems-page').waitFor();
    assert.equal(await page.locator('#still').getAttribute('aria-pressed'),'false');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>document.querySelector('#still').getAttribute('aria-pressed')==='true');
    await page.goto(origin+'/#/');await page.locator('.cosmos-intro').waitFor();
    await page.locator('.cosmos-intro .author-dojo-door').click();
    const hall=page.locator('[data-wakanda-dojo]'); await hall.waitFor();
    assert.equal(await hall.locator('h1').textContent(),'CYBERHALLA');
    assert((await hall.locator('.nirvana-room-label').textContent()).includes('CYBERWAKANDA DOJO'));
    await hall.locator('.wakanda-mural img').evaluate(img=>img.decode());
    await page.screenshot({path:join(shots,`hall-${width}.png`)});
    await hall.locator('.wakanda-spar-link').click();
    await page.locator('.dojo-stage canvas:visible').waitFor();
    assert(await page.locator('.dojo-vows').isVisible());
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.close();
  }
  assert.deepEqual(errors,[]); assert.deepEqual(remote.filter(url=>url!=='https://ravenseldon.github.io/Resonance/library.json'), [], 'only the soundtrack catalog may be requested externally');
  console.log(`PASS: local fonts, calm default, optional signatures, Stillness persistence, reduced motion, twenty-two portraits with visible artwork loaded, visible artist banner, ticking clock, full Orca, visible dojo door and working hall-to-sparring route, desktop/mobile; ${shots}`);
} finally { await browser.close(); }
