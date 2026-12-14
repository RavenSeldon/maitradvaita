import assert from 'node:assert/strict';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_URL||'http://127.0.0.1:4392';
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();const errors=[];
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
  await page.goto(origin+'/#/');const root=page.locator('.cosmos-intro .author-neon'),wheel=root.locator('.author-wheel'),flight=wheel.locator('.author-comet-flight');
  await wheel.waitFor();await root.locator('img').evaluateAll(images=>Promise.all(images.map(i=>{i.loading='eager';return i.decode();})));await page.evaluate(()=>document.fonts.ready);
  assert.equal(await wheel.locator('.author-comet').getAttribute('aria-hidden'),'true');
  assert.equal(await wheel.locator('.author-comet').evaluate(e=>getComputedStyle(e).pointerEvents),'none');
  assert.equal(await flight.evaluate(e=>getComputedStyle(e).animationName),'none');
  assert(await page.evaluate(()=>{const ids=[...document.querySelectorAll('[id^="author-comet-"]')].map(e=>e.id);return ids.length===new Set(ids).size;}));
  const controls=await wheel.locator('.author-wheel-controls').boundingBox(),dock=await page.locator('.wayfinder').boundingBox();assert(controls.y+controls.height<=dock.y,'carousel controls must clear the mobile dock');
  assert(await wheel.locator(':scope > .author-comet').isVisible(),'comet is behind the whole top carousel');
  await root.locator('[data-dojo-still]').click();await wheel.scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>document.querySelector('.cosmos-intro .author-wheel').dataset.cometInView==='true');
  assert.equal(await flight.evaluate(e=>getComputedStyle(e).animationPlayState),'running');
  const before=await flight.evaluate(e=>getComputedStyle(e).transform);await page.waitForTimeout(200);assert.notEqual(await flight.evaluate(e=>getComputedStyle(e).transform),before,'enabled comet should glide');
  await root.locator('.author-dojo-personal').scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.querySelector('.cosmos-intro .author-wheel').dataset.cometInView==='false');
  assert.equal(await flight.evaluate(e=>getComputedStyle(e).animationPlayState),'paused');
  await wheel.scrollIntoViewIfNeeded();await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await flight.evaluate(e=>getComputedStyle(e).animationName),'none');
  // Verify a real tap still reaches the carousel through the decorative layer.
  await wheel.getByRole('button',{name:'Next constellation portrait'}).tap();assert.equal(await wheel.getAttribute('data-wheel-index'),'1');
  await page.setViewportSize({width:320,height:568});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await root.locator('[data-nenoclock]').scrollIntoViewIfNeeded();assert(await root.locator('time').evaluateAll(nodes=>nodes.every(e=>e.scrollWidth<=e.clientWidth)));
  assert.deepEqual(errors,[]);console.log(`PASS ${name}: decorative comet, unique gradients, Stillness, real motion, offscreen pause, reduced motion, touch-through, top carousel and narrow clock`);
 }finally{await browser.close();}
}
