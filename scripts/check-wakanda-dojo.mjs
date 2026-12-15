import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const { chromium }=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin=process.env.PALACE_URL || 'http://127.0.0.1:4392';
const shots=await mkdtemp(join(tmpdir(),'wakanda-dojo-'));
const browser=await chromium.launch();
const errors=[],remote=[];
try {
 const page=await browser.newPage({viewport:{width:390,height:844}});
 await page.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
 page.on('pageerror',e=>errors.push(e.message)); page.on('request',r=>{if(!r.url().startsWith(origin))remote.push(r.url())});
 await page.goto(origin);
 await page.locator('.author-hel-point').waitFor();
 const spark=page.locator('.author-wheel-sparks i').first();
 assert.equal(await spark.evaluate(e=>getComputedStyle(e).animationName),'none');
 await page.locator('.author-hel-point').click();
 const hero=page.locator('[data-wakanda-dojo]'), dash=page.locator('[data-gojokuna-dash]');
 await hero.waitFor();
 assert.equal(await page.locator('h1').textContent(),'CYBERHALLA');
 await hero.locator('.wakanda-mural img').evaluate(i=>i.decode());
 for(const title of ['Sifu','Wakanda','Hunter × Hunter','Witch Hat Atelier'])assert((await hero.textContent()).includes(title));
 for(const index of [1,2,0]) {await dash.click();assert.equal(await hero.getAttribute('data-fermi-point'),String(index));assert.equal(await hero.locator('.fermi-orb').evaluate(e=>e.getAnimations().length),0);}
 await page.locator('#still').click();
 await dash.click();
 assert.equal(await hero.getAttribute('data-dash-state'),'moving');
 await page.waitForFunction(()=>document.querySelector('[data-wakanda-dojo]').dataset.dashState==='ready');
 assert.equal(await hero.getAttribute('data-fermi-point'),'1');
 await dash.click(); await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForFunction(()=>document.querySelector('[data-wakanda-dojo]').dataset.dashState==='ready');
 assert.equal(await hero.locator('.fermi-orb').evaluate(e=>e.getAnimations().length),0);
 await page.locator('[data-enter-sanctum]').click();
 assert(await page.locator('.encounter-scene-title').evaluate(e=>document.activeElement===e));
 await page.locator('[data-choice]').first().click();
 const saved=await page.evaluate(()=>sessionStorage.getItem('palace-encounter-v1-motif-nirvana'));
 assert(saved);
 await page.goto(origin+'/#/reading'); await page.locator('.archive-page').waitFor();
 await page.goto(origin+'/#/node/motif-nirvana'); await hero.waitFor();
 assert.equal(await page.evaluate(()=>sessionStorage.getItem('palace-encounter-v1-motif-nirvana')),saved);
 assert.equal(await page.locator('[data-choice]').first().getAttribute('aria-pressed'),'true');
 await page.emulateMedia({reducedMotion:'no-preference'}); await page.locator('#still').click();
 await dash.click(); await page.goto(origin+'/#/reading'); await page.locator('.archive-page').waitFor();
 assert.equal(await page.locator('[data-wakanda-dojo]').count(),0);
 await page.goto(origin+'/#/node/motif-nirvana'); await hero.waitFor();
 for(const width of [1440,390,320]) {
  await page.setViewportSize({width,height:1000}); await hero.locator('.wakanda-mural img').evaluate(i=>i.decode());
  await page.evaluate(()=>scrollTo(0,0));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`overflow ${width}`);
  await page.screenshot({path:join(shots,`room-${width}.png`)});
 }
 await page.goto(origin+'/#/'); await page.locator('.author-hel-point').waitFor();
 await page.setViewportSize({width:390,height:844});
 await page.locator('.author-neon img').evaluateAll(images=>Promise.all(images.map(i=>{if(!i.getAttribute("src")&&i.dataset.portraitSrc)i.src=i.dataset.portraitSrc;i.loading="eager";return i.decode();})));
 await page.screenshot({path:join(shots,'neon-home-390.png')});
 // Home's established artwork freeze is independent of room motion.
 assert.equal(await page.locator('#still').isDisabled(),true);
 assert.equal(await spark.evaluate(e=>getComputedStyle(e).animationName),'none');
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await spark.evaluate(e=>getComputedStyle(e).animationName),'none');
 assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
 console.log(`PASS: HEL navigation, four mural influences, three dash points, animated/Stillness/reduced motion, mid-flight cleanup, original choices/save continuity, responsive room and neon controls; ${shots}`);
} finally {await browser.close();}
