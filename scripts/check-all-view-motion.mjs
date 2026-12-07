import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4387';
const browser = await chromium.launch({headless:true});
const page = await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'no-preference'});
const shots=await mkdtemp(join(tmpdir(),'palace-all-view-motion-'));
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>{window.skyFrames=0;const clear=CanvasRenderingContext2D.prototype.clearRect;CanvasRenderingContext2D.prototype.clearRect=function(...args){if(this.canvas.id==='stars')window.skyFrames++;return clear.apply(this,args);};});
const settle=()=>page.waitForFunction(()=>!document.getAnimations().some(a=>a.id==='palace-arrival'));
const running=selector=>page.waitForFunction(s=>document.getAnimations().some(a=>a.id==='palace-ambient'&&a.effect.target.matches(s)&&a.playState==='running'),selector);
async function route(hash,selector) {
  await page.evaluate(hash=>location.hash=hash,hash); await page.locator(selector).waitFor(); await settle();
}
try {
  await page.goto(`${origin}/#/`); await page.locator('#palace-canvas').waitFor();await settle();
  await page.evaluate(()=>window.skyCanvas=document.querySelector('#stars'));
  const skyTime=await page.evaluate(()=>window.skyFrames);
  const door=await page.locator('.realm-star').first().boundingBox();
  await page.waitForTimeout(450);
  assert.notDeepEqual(await page.locator('.realm-star').first().boundingBox(),door,'Cosmos doors follow its actual orbit');
  await page.screenshot({path:join(shots,'cosmos.png')});
  await route('#/reading','.archive-page'); await running('.ambient-meridian i');
  assert.ok(await page.evaluate(()=>document.querySelector('#stars')===window.skyCanvas));
  assert.ok(await page.evaluate(t=>window.skyFrames>t,skyTime),'spatial sky continues across routes');
  const heading=await page.locator('#archive-title').boundingBox(); await page.waitForTimeout(350);
  assert.deepEqual(await page.locator('#archive-title').boundingBox(),heading,'reading copy remains steady');
  await page.locator('.archive-emblem').first().scrollIntoViewIfNeeded(); await running('.archive-emblem');
  await page.evaluate(()=>window.oldEmblems=document.getAnimations().filter(a=>a.effect.target.matches('.archive-emblem')));
  await page.locator('#index-query').fill('sidus');
  assert.ok(await page.evaluate(()=>window.oldEmblems.every(a=>a.playState==='idle')),'filter replacement releases old accents');
  await page.locator('#index-reset').click(); await page.locator('.archive-emblem').first().scrollIntoViewIfNeeded();await running('.archive-emblem');
  await page.locator('[data-arrangement="index"]').click();
  assert.equal(await page.evaluate(()=>document.getAnimations().filter(a=>a.effect.target.matches('.archive-emblem')).length),0);
  await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:join(shots,'reading.png')});
  await route('#/tongues','.tongues-page');await running('.tongue-coordinate > span');
  const languageBox=await page.locator('[data-language="fr"]').boundingBox();await page.waitForTimeout(350);
  assert.deepEqual(await page.locator('[data-language="fr"]').boundingBox(),languageBox,'language buttons remain steady');
  await page.locator('[data-language="fr"]').click();await page.waitForFunction(()=>document.documentElement.lang==='fr');await settle();
  assert.ok(await page.evaluate(()=>document.querySelector('#stars')===window.skyCanvas),'language changes retain sky');
  assert.equal(await page.locator('.ambient-meridian').count(),3,'no duplicate accents');
  await running('.tongue-coordinate > span');await page.screenshot({path:join(shots,'tongues.png')});
  await page.locator('#still').click();assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
  await page.locator('#still').click();await running('.tongue-coordinate > span');
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));await page.waitForTimeout(200);
  assert.ok(await page.evaluate(()=>document.getAnimations().filter(a=>a.effect.target.matches('.tongue-coordinate > span')).every(a=>a.playState==='paused')));
  for(const hash of ['#/systems/sidus','#/strata','#/node/sidus','#/about']) {
    await page.evaluate(hash=>location.hash=hash,hash);await page.waitForTimeout(250);
    const n=await page.evaluate(()=>window.skyFrames);await page.waitForTimeout(150);assert.ok(await page.evaluate(old=>window.skyFrames>old,n),hash+' shares one moving sky');
  }
  for(const hash of ['#/','#/reading','#/tongues']) {
    await page.evaluate(hash=>location.hash=hash,hash);await page.waitForTimeout(250);
    for(const width of [390,320]) {await page.setViewportSize({width,height:844});await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,hash+' moving mobile layout');}
  }
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(100);
  assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
  await page.locator('#still').click();assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
  assert.deepEqual(errors,[]);console.log('PASS: persistent sky across all views/languages, rotating Cosmos with projected targets, Reading filter cleanup, Tongues accents, Still/reduced motion, offscreen pause, 390/320 layouts.');console.log(`Screenshots: ${shots}`);
} finally {await browser.close();}
