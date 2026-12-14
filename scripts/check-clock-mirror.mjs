import assert from 'node:assert/strict';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_URL||'http://127.0.0.1:4392';
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();const errors=[];
 try{
  const page=await browser.newPage({viewport:{width:390,height:650},hasTouch:true,isMobile:true});page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
  await page.goto(origin+'/#/');const root=page.locator('.cosmos-intro .author-neon'),mirrors=root.locator('[data-clock-mirror]'),mirror=root.locator('.crown-clock time'),clock=root.locator('[data-nenoclock]');
  await mirror.waitFor();assert(await mirror.isVisible());assert.equal(await mirrors.count(),2);
  const bounds=await clock.boundingBox();assert(bounds.y>=650,'full clock must be offscreen for this check');
  const before=await mirror.textContent();assert.match(before,/^\d{2}:\d{2}:\d{2}$/);
  await page.waitForFunction(previous=>document.querySelector('.cosmos-intro .crown-clock time').textContent!==previous,before);
  assert(await root.evaluate(e=>{const times=[...e.querySelectorAll('[data-clock-mirror]'),e.querySelector('[data-nenoclock] time')];return times.every(t=>t.textContent===times[0].textContent&&t.dateTime===times[0].dateTime)}));
  assert.equal(await root.locator('.author-wheel-live').getAttribute('aria-hidden'),'true');
  await root.locator('.author-dojo-personal').scrollIntoViewIfNeeded();await page.waitForTimeout(150);
  const frozen=await mirror.textContent();await page.waitForTimeout(1100);assert.equal(await mirror.textContent(),frozen,'offscreen clocks stop ticking');
  await mirror.scrollIntoViewIfNeeded();await page.waitForFunction(previous=>document.querySelector('.cosmos-intro .crown-clock time').textContent!==previous,frozen);
  await page.setViewportSize({width:1440,height:1000});await clock.scrollIntoViewIfNeeded();assert.equal(await root.locator('.author-wheel-live').isVisible(),false);assert(await mirror.isVisible());
  const desktop=await clock.locator('time').first().textContent();await page.waitForFunction(previous=>document.querySelector('.cosmos-intro [data-nenoclock] time').textContent!==previous,desktop);
  assert.deepEqual(errors,[]);console.log(`PASS ${name}: crown and orbit clocks synchronized, offscreen pause/resume, desktop clock`);
 }finally{await browser.close();}
}
