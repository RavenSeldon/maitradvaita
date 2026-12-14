import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4387';
const shots = await mkdtemp(join(tmpdir(), 'palace-portal-'));
const browser = await chromium.launch();
const errors=[], remote=[];
async function page(options={}) {
  const p=await browser.newPage({viewport:{width:1440,height:1000},...options});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(!r.url().startsWith(origin))remote.push(r.url());});
  await p.addInitScript(()=>{
    window.skyDraws=0;
    const clear=CanvasRenderingContext2D.prototype.clearRect;
    CanvasRenderingContext2D.prototype.clearRect=function(...args){if(this.canvas.id==='stars')window.skyDraws++;return clear.apply(this,args);};
  });
  return p;
}
async function reopen(p) { await p.evaluate(async()=>{const {openThreshold}=await import('./src/app/threshold.js');openThreshold({force:true});}); }
async function rested(p) { await p.waitForTimeout(150);const a=await p.evaluate(()=>skyDraws);await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>skyDraws),a); }
try {
  const p=await page();await p.goto(origin);await p.locator('.portal-art').waitFor();await p.waitForTimeout(1200);
  for(const [width,height] of [[1440,1000],[1280,720],[768,1024],[390,844],[320,667]]) {
    await p.setViewportSize({width,height});await p.waitForTimeout(150);
    assert.equal(await p.locator('.threshold').evaluate(e=>e.scrollWidth),width,`entrance overflow ${width}`);
    assert.ok(await p.locator('.threshold-kicker').first().evaluate(e=>e.getBoundingClientRect().top)>=0,'top is reachable');
    assert.equal(await p.locator('.portal-art').evaluate(e=>e.width>0),true);
    await p.locator('.threshold').evaluate(e=>e.scrollTop=0);
    await p.screenshot({path:join(shots,`entrance-${width}.png`)});
  }
  await rested(p); // Calm dojo arrival starts still.
  await p.locator('.threshold [data-dojo-still]').click();
  const a=await p.evaluate(()=>skyDraws);await p.waitForTimeout(300);assert.ok(await p.evaluate(()=>skyDraws)>a,'stars move at the entrance');
  assert.equal(await p.locator('body').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(0, 0, 0)');
  assert.equal(await p.locator('body').evaluate(e=>getComputedStyle(e,'::before').backgroundImage),'none');
  assert.equal(await p.locator('#main').evaluate(e=>!!e.closest('[inert]')),true);
  await p.locator('.threshold [data-wheel-step="-1"]').focus();await p.keyboard.press('Shift+Tab');
  assert.equal(await p.evaluate(()=>document.activeElement.className),'portal-mouth');
  await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('data-wheel-step')==='-1'),true);
  await p.locator('.threshold-primary[data-knock]').focus();
  // Closing during the crossing must cancel delayed focus/DOM work.
  await p.keyboard.press('Enter');await p.keyboard.press('Escape');await p.waitForTimeout(1700);
  assert.equal(await p.locator('.threshold').count(),0);assert.equal(await p.locator('#main').evaluate(e=>!!e.closest('[inert]')),false);
  await reopen(p);await p.locator('[data-threshold-wander]').click();
  await p.locator('.threshold-street a').focus();await p.keyboard.press('Tab');
  assert.equal(await p.evaluate(()=>document.activeElement.hasAttribute('data-threshold-strive')),true,'street link participates in focus order');
  await p.locator('.threshold [data-wheel-step="-1"]').focus();await p.keyboard.press('Shift+Tab');
  assert.equal(await p.evaluate(()=>document.activeElement.hasAttribute('data-threshold-drift')),true,'street focus stays contained');
  await p.locator('[data-threshold-turn]').click();await p.locator('.portal-mouth').click();
  await p.locator('.threshold-answer').waitFor({state:'visible'});await p.waitForTimeout(750);
  assert.equal(await p.locator('.threshold-doors button').count(),4);
  await p.screenshot({path:join(shots,'choices-320.png')});
  await p.locator('[data-threshold="2"]').click();await p.locator('.council').waitFor();
  assert.equal(await p.evaluate(()=>localStorage.getItem('palace-came-for-v1')),'play');
  await p.reload();assert.equal(await p.locator('.threshold').count(),0);
  // All four existing destinations remain usable, including the no-route wander.
  for(const [i,hash,selector] of [[0,'#/node/seventh-seat','.chamber-page'],[1,'#/chamber/schrodingers-civilization/tale','.chamber-deep'],[2,'#/node/motif-council-threshold','.council'],[3,null,'.cosmos-page']]) {
    await p.goto(origin+'/#/');await p.locator('.cosmos-page').waitFor();await reopen(p);
    await p.emulateMedia({reducedMotion:'reduce'});await p.locator('.threshold-primary[data-knock]').click();await p.locator(`[data-threshold="${i}"]`).click();
    await p.locator(selector).waitFor();if(hash)assert.equal(await p.evaluate(()=>location.hash),hash);
  }
  await p.setViewportSize({width:1440,height:1000});await p.screenshot({path:join(shots,'cosmos.png')});
  // Starfield stays independent of Myth content filtering; no hidden content is recovered.
  await p.locator('#layers-open').click();await p.locator('#layers-panel input[value="myth"]').uncheck();
  assert.equal(await p.locator('#stars').evaluate(e=>getComputedStyle(e).visibility),'visible');
  await p.locator('#layers-panel input[value="myth"]').check();await p.locator('#layers-close').click();
  await rested(p); // reduced motion
  await p.emulateMedia({reducedMotion:'no-preference'});await p.locator('#still').click();
  await reopen(p);await p.locator('.threshold-primary[data-knock]').click();await p.emulateMedia({reducedMotion:'reduce'});
  await p.locator('.threshold-answer').waitFor({state:'visible'});await rested(p);await p.keyboard.press('Escape');
  // No stale answer callback can steal focus after a route change.
  await p.emulateMedia({reducedMotion:'no-preference'});await p.locator('#still').click();await reopen(p);
  await p.locator('.threshold-primary[data-knock]').click();await p.evaluate(()=>location.hash='#/reading');await p.waitForTimeout(1700);
  assert.equal(await p.locator('.threshold').count(),0);assert.equal(await p.locator('#main').evaluate(e=>!!e.closest('[inert]')),false);
  const denied=await page({reducedMotion:'reduce'});
  await denied.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException('denied','SecurityError');};});
  await denied.goto(origin);await denied.locator('.cosmos-page').waitFor();await reopen(denied);
  await denied.locator('.threshold-primary[data-knock]').click();await denied.locator('[data-threshold="3"]').click();assert.equal(await denied.locator('.threshold').count(),0);
  assert.equal(await p.locator('audio').count(),0);assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
  console.log(`Portal: five viewport sizes, all destinations, street/return, keyboard containment, mid-crossing Escape and route changes, storage denial, reduced motion, persistent dark moving stars, no page errors or remote requests. Screenshots: ${shots}`);
} finally {await browser.close();}
