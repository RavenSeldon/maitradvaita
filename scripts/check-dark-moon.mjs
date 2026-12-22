import assert from 'node:assert/strict';
const {chromium,webkit} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4387';
for (const engine of [chromium,webkit]) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({reducedMotion:'no-preference'});
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on('pageerror', e=>errors.push(e.message));
    await page.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
    await page.goto(origin+'/#/reading');
    const trigger = page.locator('.moon-trigger');
    const sky = page.locator('.moon-sky');
    const next = page.locator('.moon-controls button').last();
    const enter = page.locator('.moon-controls a');
    await trigger.click();
    await sky.waitFor();
    await page.evaluate(()=>document.fonts.ready);
    await page.waitForFunction(()=>document.querySelector('.moon-body').style.getPropertyValue('--moon-second')===Number(document.querySelector('.guide-clock time').textContent.slice(-2))*6+'deg');
    for (const width of [320,390,768,1366]) {
      await page.setViewportSize({width,height:844});
      const hrefs = new Set();
      const y = (await next.boundingBox()).y;
      for(let i=0;i<7;i++){
        hrefs.add(await enter.getAttribute('href'));
        assert.equal(await page.locator('.moon-pages h2 a:visible').getAttribute('href'),await enter.getAttribute('href'));
        assert.ok(Math.abs((await next.boundingBox()).y-y)<1);
        assert.ok(await page.locator('.moon-walk').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        if(i===3 && process.env.MOON_SHOTS) await page.screenshot({path:process.env.MOON_SHOTS+'/'+engine.name()+width+'.png'});
        await next.click();
      }
      assert.equal(hrefs.size,7);
    }
    const still = page.locator('#still');
    if (await still.getAttribute('aria-pressed')==='true') await still.click();
    await sky.click();
    assert.equal(await page.locator('.moon-body').evaluate(el=>getComputedStyle(el).animationName),'moon-release');
    await page.keyboard.press('Escape');
    assert.ok(await trigger.evaluate(el=>document.activeElement===el));
    await page.emulateMedia({reducedMotion:'reduce'});
    await trigger.click();
    await sky.click();
    assert.equal(await page.locator('.moon-body').evaluate(el=>getComputedStyle(el).animationName),'none');
    assert.equal(await enter.getAttribute('href'),'#/node/motif-manjushri');
    await enter.click();
    await page.locator('.interior-tone-blade').waitFor();
    if(!await sky.isVisible()) await trigger.click();
    assert.equal(await enter.getAttribute('href'),'#/node/motif-stillpoint-dojo');
    await page.locator('#layers-open').click();
    await page.locator('#layers-panel input[value="myth"]').uncheck();
    await trigger.waitFor({state:'detached'});
    assert.deepEqual(errors,[]);
    console.log('PASS',engine.name(),'moon walk, clock, four sizes, Escape, Stillness, route continuation and Myth');
  } finally { await browser.close(); }
}
