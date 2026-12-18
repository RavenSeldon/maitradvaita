import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4387';
const out = process.env.INK_SHOTS;
if (out) await mkdir(out, {recursive:true});

for (const [engine, type] of Object.entries({chromium, webkit})) {
  const browser = await type.launch();
  try {
    const page = await browser.newPage({viewport:{width:390,height:844}, reducedMotion:'reduce', timezoneId:'Asia/Kathmandu'});
    await page.addInitScript(() => localStorage.setItem('palace-welcomed-v1','yes'));
    const errors = [], artwork = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', res => {
      if (res.url().includes('/artwork/interiors/')) {
        if (!res.ok()) errors.push(res.url());
        artwork.push(res.url());
      }
    });
    const visit = async route => {
      await page.goto(origin + '/#/' + route);
      await page.locator('main h1').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
    };
    await visit('');
    assert.equal(await page.locator('.guide-clock').count(),0);
    assert.equal(artwork.length,0);
    assert.equal(await page.locator('.fourth-sight').count(),0);
    const frontLink = page.locator('.cosmos-intro .author-fourth-sight-link');
    assert.equal(await frontLink.isVisible(), true);
    assert.equal(await frontLink.textContent(), 'FKA twigs');
    assert.equal(await frontLink.getAttribute('href'), '#/reading/fourth-sight');
    await frontLink.click();
    await page.locator('#fourth-sight').waitFor();
    const plate = page.locator('.fourth-sight');
    await plate.scrollIntoViewIfNeeded();
    assert.deepEqual(await plate.locator('img').evaluateAll(async images => {
      await Promise.all(images.map(image => image.decode()));
      return images.map(image => image.alt);
    }), ['Death D. Kidd','Tserri','Chrollo Lucifer']);
    assert(await page.evaluate(() => {
      const seconds = time => time.split(':').reduce((sum, n) => sum * 60 + Number(n), 0);
      const now = seconds(document.querySelector('.nenoclock-interior time').textContent);
      const ahead = seconds(document.querySelector('.fourth-sight [data-ahead]').textContent);
      return (ahead - now + 86400) % 86400 === 10;
    }));
    const dial = page.locator('.guide-clock');
    const checkZone = async (label, index) => {
      assert.equal(await dial.locator('span').textContent(), label);
      assert(await page.evaluate(i => {
        const t = document.querySelector('.guide-clock time');
        const full = document.querySelectorAll('.nenoclock-zone time')[i];
        return t.dateTime && t.dateTime === full.dateTime && t.textContent === full.textContent;
      },index));
    };
    await checkZone('Local',0);
    await dial.click();
    await checkZone('Lagos',1);
    await dial.focus();
    await page.keyboard.press('Enter');
    await checkZone('UTC',2);
    await page.locator('[data-archive-search]').click();
    assert.equal(await page.evaluate(()=>document.activeElement.id),'index-query');
    await visit('systems');
    assert.equal(await dial.locator('span').textContent(),'UTC');
    const first = await dial.locator('time').getAttribute('datetime');
    assert(first);
    await page.waitForFunction(before=>document.querySelector('.guide-clock time').dateTime!==before,first);
    await dial.click();
    assert.equal(await dial.locator('span').textContent(),'Local');
    await page.locator('.guide-details summary').click();
    await page.locator('.guide-feature').click();
    await page.locator('[data-node="seventh-seat"]').waitFor();
    assert.equal(await page.locator('.guide-feature').count(),0);
    assert.equal(await page.locator('.local-system').evaluate(el=>el.open),false);
    const views = [
      ['reading','.inner-heading','lagoon'], ['systems','.systems-page .atlas-heading','assembly'],
      ['strata','.strata-page .cosmos-intro','guardian'], ['node/seventh-seat','.chamber-heading','seventh-seat'],
      ['node/motif-stillpoint-dojo','.dojo-heading','gaze'], ['tongues','.tongues-page .page-heading','assembly'],
      ['expansions','#expansion-blank-space .realm-heading','lagoon']
    ];
    for (const [width,height] of [[320,568],[390,844],[844,390],[1366,860]]) {
      await page.setViewportSize({width,height});
      for (const [route,selector,asset] of views) {
        await visit(route);
        const el = page.locator(selector).first();
        const image = await el.evaluate(e=>getComputedStyle(e,e.matches('.dojo-heading')?null:'::before').backgroundImage);
        const file = asset+'-'+(width<=760?900:1920)+'.webp';
        assert(image.includes(file),route+' '+width+' '+image);
        await page.evaluate(async path=>{
          const img = new Image();
          img.src = './public/artwork/interiors/'+path;
          await img.decode();
        },file);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),engine+' '+width+' '+route+' overflow');
        assert.equal(await page.locator('.guide-bar').evaluate(e=>getComputedStyle(e,'::after').animationName),'none');
        assert.equal(await page.locator('main [data-nenoclock]').count(),1);
        if (out && (engine==='chromium'||width===390)) {
          await page.evaluate(()=>scrollTo(0,0));
          await page.screenshot({path:out+'/'+engine+'-'+width+'-'+asset+'-'+route.split('/').pop()+'.jpg',quality:89});
        }
      }
    }
    await page.emulateMedia({reducedMotion:'no-preference'});
    await visit('systems');
    const stroke = () => page.locator('.guide-bar').evaluate(e=>getComputedStyle(e,'::after').animationName);
    if (await page.locator('body.still').count()) await page.locator('#still').click();
    assert.equal(await stroke(),'killua-step');
    await page.locator('#still').click();
    assert.equal(await stroke(),'none');
    assert.deepEqual(errors,[]);
    console.log('PASS',engine,'clock cycle and sync, focus, Seventh Seat, motion preferences, seven rooms at four sizes');
  } finally { await browser.close(); }
}
