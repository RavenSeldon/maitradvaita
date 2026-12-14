import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin=process.env.PALACE_URL || 'http://127.0.0.1:4392';
const shots=await mkdtemp(join(tmpdir(),'cyberwakanda-song-'));
const browser=await chromium.launch();
const errors=[], external=[];
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 // A deterministic provider response checks consent/lifecycle, not YouTube availability.
 await page.route('https://www.youtube-nocookie.com/**',route=>{external.push(route.request().url());return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Provider test fixture</title><button>Play</button>'})});
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin+'/#/node/motif-nirvana');
 const song=page.locator('[data-dojo-song]'); await song.waitFor();
 assert.equal(await page.locator('h1').textContent(),'NIRVANA');
 assert.equal(await song.locator('iframe').count(),0); assert.equal(external.length,0);
 assert.equal(await song.getByRole('link',{name:'Open on YouTube'}).getAttribute('href'),'https://www.youtube.com/watch?v=PtvlmOsNV4E');
 const load=song.locator('[data-load-dojo-song]'),close=song.locator('[data-close-dojo-song]');
 await page.locator('#music-toggle').click();
 await page.waitForFunction(()=>document.querySelector('#music-toggle').getAttribute('aria-pressed')==='true');
 await load.click();
 await page.waitForFunction(()=>document.querySelector('[data-dojo-song] iframe')?.contentDocument?.readyState==='complete' || !!document.querySelector('[data-dojo-song] iframe'));
 assert.equal(await song.locator('iframe').count(),1);
 assert.match(await song.locator('iframe').getAttribute('src'),/PtvlmOsNV4E\?autoplay=0&playsinline=1/);
 assert.equal(await page.locator('#music-toggle').getAttribute('aria-pressed'),'false','loading YouTube pauses native audio');
 assert.equal(await song.locator('iframe').getAttribute('referrerpolicy'),'strict-origin-when-cross-origin');
 await close.click(); assert.equal(await song.locator('iframe').count(),0); assert(await load.evaluate(e=>document.activeElement===e));
 await load.click(); await page.locator('#music-toggle').click();
 await page.waitForFunction(()=>document.querySelector('#music-toggle').getAttribute('aria-pressed')==='true');
 assert.equal(await song.locator('iframe').count(),0,'native playback unloads YouTube');
 await page.locator('#music-toggle').click();
 await load.click(); await page.goto(origin+'/#/reading'); await page.locator('.archive-page').waitFor();
 assert.equal(await page.locator('iframe').count(),0);
 await page.goto(origin+'/#/node/motif-nirvana'); await song.waitFor();
 assert.equal(await song.locator('iframe').count(),0,'route re-entry never restores external playback');
 for(const width of [1440,390,320]) {
  await page.setViewportSize({width,height:1000}); await page.locator('.wakanda-mural img').evaluate(i=>i.decode());
  await page.evaluate(()=>scrollTo(0,0)); assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(width<=390) assert(await page.locator('h1').evaluate(e=>{const r=document.createRange();r.selectNodeContents(e);return r.getClientRects().length===1&&r.getBoundingClientRect().width<=e.clientWidth;}),'NIRVANA title fits on one line');
  await page.screenshot({path:join(shots,`dojo-${width}.png`)});
  await song.scrollIntoViewIfNeeded(); await load.click();
  const box=await song.locator('iframe').boundingBox();assert(box.width>200 && box.x>=0 && box.x+box.width<=width+1);
  await page.screenshot({path:join(shots,`song-${width}.png`)});await close.click();
 }
 await page.locator('#music-open').click();
 assert((await page.locator('.dojo-song-shortcut').innerText()).includes('Frank Ocean — In My Room'));
 await page.locator('.dojo-song-shortcut').click(); assert.equal(await page.locator('#music-panel').isVisible(),false);
 assert.deepEqual(errors,[]);
 console.log(`PASS: exact naming, no pre-click iframe/request, expected opt-in YouTube URL, close/focus, mutual audio exclusion, route cleanup, responsive room/player and soundtrack shortcut; ${shots}`);
} finally {await browser.close();}
