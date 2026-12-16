import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const digest=s=>createHash('sha256').update(s).digest('hex');
// Optional browser QA: use an existing Playwright install; no runtime dependency.
// PLAYWRIGHT_MODULE may be an absolute path to its index.mjs.
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadData } from '../src/core/load.js';
import { buildGraph, view } from '../src/core/graph.js';
import { localSystem } from '../src/app/workspace-model.js';
// Expected counts come from the data, so adding a record never breaks the check.
const expected = (() => { const v = view(buildGraph(loadData())); return { nodes: v.nodes.length, relations: v.relations.length, sidus: localSystem(v, 'sidus').nodes.length, prereg: v.relations.filter(r => r.family !== 'CONTRIBUTION' && (r.from === 'method-preregistration' || r.to === 'method-preregistration')).length }; })();
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const screenshots = await mkdtemp(join(tmpdir(), 'maitradvaita-qa-'));
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4387';
const browser = await chromium.launch({headless:true});
const errors=[];
const page = await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(() => {
  window.planeFrames=0; window.planeLabels=[];window.planeCoordinates=[];
  const clear=CanvasRenderingContext2D.prototype.clearRect, text=CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.clearRect=function(...args){if(this.canvas.id==='strata-canvas'){window.planeFrames++;window.planeLabels=[];window.planeCoordinates=[];}return clear.apply(this,args);};
  CanvasRenderingContext2D.prototype.fillText=function(...args){if(this.canvas.id==='strata-canvas'){window.planeLabels.push(args[0]);window.planeCoordinates.push(args);}return text.apply(this,args);};
});
const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
try {
  await page.goto(`${origin}/#/strata`);
  const picker=page.locator('#strata-record');await picker.waitFor();await settle();
  assert.equal(await picker.locator('option').count(),expected.nodes+1);
  assert.ok(!(await page.evaluate(()=>window.planeLabels)).includes('uses method'));
  const idle=await page.evaluate(()=>window.planeFrames);
  await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>window.planeFrames),idle);
  await picker.selectOption('sidus-e1');await settle();
  assert.equal(new URL(page.url()).hash,'#/strata/sidus-e1');
  assert.match(await page.locator('.strata-members h3').textContent(),/Sīdus/);
  await page.locator('[data-zoom="1"]').click();await settle();
  assert.equal(await page.locator('#strata-zoom').textContent(),'125%');
  await page.locator('#strata-canvas').focus();await page.keyboard.press('ArrowRight');await settle();
  await page.mouse.move(0,0);await settle();
  const beforeLabels=await page.evaluate(()=>window.planeCoordinates);
  const camera=digest(await page.locator('#strata-canvas').evaluate(c=>c.toDataURL()));
  await page.locator('.strata-enter:not(.strata-chamber)').click();
  await page.locator('.local-system').waitFor();
  await page.locator('.map-key .planes-link[href^="#/strata"]').click();await picker.waitFor();await settle();
  assert.equal(await picker.inputValue(),'sidus-e1');
  assert.equal(await page.locator('#strata-zoom').textContent(),'125%');
  await page.mouse.move(0,0);await settle();
  assert.deepEqual(await page.evaluate(()=>window.planeCoordinates),beforeLabels,'camera coordinates restored');
  assert.equal(digest(await page.locator('#strata-canvas').evaluate(c=>c.toDataURL())),camera,'camera image restored');
  await page.locator('.strata-connections [data-focus="method-preregistration"]').click();await settle();
  // Three directed method uses, plus any myth echo, which must say it is myth.
  const prereg=expected.prereg;
  assert.match(await page.locator('#strata-status').textContent(),new RegExp(`${prereg} semantic threads`));
  assert.equal(await page.locator('.strata-connections li').count(),prereg);
  assert.equal(await page.locator('.strata-connections li .thread-kind',{hasText:'shared method'}).count(),3);
  const first=page.locator('.strata-connections li').first();await first.hover();await settle();
  assert.ok((await page.evaluate(()=>window.planeLabels)).includes('uses method'));
  await page.locator('#strata-canvas').focus();await page.keyboard.press('Escape');await settle();
  assert.equal(await picker.inputValue(),'');
  await page.locator('[data-plane="myth"]').click();
  assert.equal(await page.locator('[data-plane="myth"]').getAttribute('aria-pressed'),'true');
  await picker.selectOption('motif-still-point');
  await page.locator('#layers-open').click();await page.locator('#layers-panel input[value="myth"]').uncheck();
  assert.equal(await picker.locator('option[value="motif-still-point"]').count(),0);
  assert.match(await page.locator('#strata-status').textContent(),/unavailable/);
  await page.locator('#layers-panel input[value="myth"]').check();
  assert.equal(await picker.inputValue(),'motif-still-point');
  for(const layer of ['record','relation','interpretation','myth']) await page.locator(`#layers-panel input[value="${layer}"]`).uncheck();
  assert.equal(await picker.locator('option').count(),1);
  for(const layer of ['record','relation','interpretation','myth']) await page.locator(`#layers-panel input[value="${layer}"]`).check();
  await page.locator('#layers-close').click();
  await picker.selectOption('sidus');await page.locator('[data-turn="0"]').click();
  for(const width of [1440,768,390,320]) {
    await page.setViewportSize({width,height:width===1440?1000:844});await settle();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,`overflow at ${width}`);
    await page.screenshot({path:join(screenshots, `planes-${width}.png`),fullPage:true});
  }
  // Keyboard-only selection, record entry, and return through browser history.
  await page.setViewportSize({width:1440,height:1000});
  await picker.focus();await page.keyboard.press('s');await page.keyboard.press('Enter');
  await page.locator('#strata-canvas').focus();await page.keyboard.press('Home');await page.keyboard.press('Enter');
  await page.locator('.local-system').waitFor();await page.goBack();await picker.waitFor();
  // Actual audio continues through route changes; silence remains the initial default.
  assert.equal(await page.locator('#music-toggle').getAttribute('aria-pressed'),'false');
  await page.locator('#music-toggle').click();
  await page.waitForFunction(()=>document.querySelector('audio')?.currentTime>0);
  const audioTime=await page.locator('audio').evaluate(a=>a.currentTime);
  await page.locator('.strata-enter:not(.strata-chamber)').click();await page.locator('.local-system').waitFor();
  assert.equal(await page.locator('audio').count(),1);
  assert.ok(await page.locator('audio').evaluate((a,t)=>!a.paused&&a.currentTime>=t,audioTime));
  await page.locator('#music-toggle').click();
  assert.deepEqual(errors,[]);
  console.log('PASS: keyboard navigation, system focus, directed threads, camera return, layer isolation, idle rendering, 1440/768/390/320 layouts, and uninterrupted opt-in audio.');
  // Motion can be stopped while the entrance is still running.
  const motion=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'no-preference'});
  motion.on('pageerror',e=>errors.push(e.message));
  await motion.addInitScript(()=>{localStorage.setItem('palace-dojo-calm-v1','yes');localStorage.setItem('palace-still','false');window.planeFrames=0;const clear=CanvasRenderingContext2D.prototype.clearRect;CanvasRenderingContext2D.prototype.clearRect=function(...args){if(this.canvas.id==='strata-canvas')window.planeFrames++;return clear.apply(this,args);};});
  await motion.goto(`${origin}/#/strata`);await motion.locator('#strata-record').waitFor();
  assert.equal(await motion.locator('#still').getAttribute('aria-pressed'),'false');
  await motion.locator('#still').click();await motion.waitForTimeout(80);
  const stopped=await motion.evaluate(()=>window.planeFrames);await motion.waitForTimeout(250);
  assert.equal(await motion.evaluate(()=>window.planeFrames),stopped);
  assert.deepEqual(errors,[]);console.log('PASS: Still mode cancels the active entrance; no page errors.');
  console.log(`Screenshots: ${screenshots}`);
} finally { await browser.close(); }
