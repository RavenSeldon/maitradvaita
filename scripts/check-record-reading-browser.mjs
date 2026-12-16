import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PALACE_URL||'http://127.0.0.1:4396',out=process.env.RECORD_OUTPUT||'/tmp/maitradvaita-record-reading';await mkdir(out,{recursive:true});
for(const [name,type] of [['chromium',chromium],['webkit',webkit]]) for(const width of [1440,390,320]) {
 const browser=await type.launch({headless:true});const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const option=label=>page.locator('#record-reading-jump option').filter({hasText:label});
 const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 try {
  await page.goto(`${origin}/#/node/sidus`);const jump=page.locator('#record-reading-jump');await jump.waitFor();
  const route=page.url();
  assert.ok(await jump.evaluate(el=>el.getBoundingClientRect().height)>=44);
  await jump.selectOption(await option(/^Sources & provenance$/).getAttribute('value'));
  assert.equal(page.url(),route);assert.equal(await page.locator('.primary-record .citations').evaluate(el=>el.open),true);
  assert.equal(await page.locator('.primary-record .citations > summary').evaluate(el=>el===document.activeElement),true);
  await page.locator('.primary-record .citations').screenshot({path:`${out}/${name}-${width}-sources.png`});
  await page.locator('.view-switch a[href="#/reading"]').click();await page.locator('.archive-page').waitFor();
  await page.goBack();await jump.waitFor();await settle();assert.equal(await page.locator('.primary-record .citations').evaluate(el=>el.open),true);
  const records=page.locator('#record-reading-jump optgroup[label="Contained records"] option');
  assert.equal(await records.count(),await page.locator('.chamber-records .child-record').count());
  await jump.selectOption(await records.last().getAttribute('value'));
  assert.equal(await page.locator('.child-record h3').last().evaluate(el=>el===document.activeElement),true);
  const connections=page.locator('#record-reading-jump optgroup[label="Recorded connections"] option');
  assert.equal(await connections.count(),await page.locator('.threads > .relation-card').count());
  await jump.selectOption(await connections.last().getAttribute('value'));
  assert.equal(await page.locator('.threads > .relation-card h3').last().evaluate(el=>el===document.activeElement),true);
  assert.equal(page.url(),route);
  await page.locator('#layers-open').click();await page.locator('#layers-panel input[value="relation"]').uncheck();await page.locator('#layers-close').click();
  assert.equal(await page.locator('#record-reading-jump optgroup[label="Recorded connections"] option').count(),await page.locator('.threads > .relation-card').count());
  await page.locator('#layers-open').click();await page.locator('#layers-panel input[value="relation"]').check();await page.locator('#layers-close').click();
  await jump.selectOption(await option(/^Record overview$/).getAttribute('value'));
  assert.equal(await page.locator('.primary-record').evaluate(el=>el===document.activeElement),true);
  await jump.focus();await page.locator('.record-reading-nav label').click();await page.locator('.record-reading-nav').evaluate(el=>el.scrollIntoView({block:'center'}));
  await page.screenshot({path:`${out}/${name}-${width}-outline.png`});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.goto(`${origin}/#/node/motif-stillpoint-dojo`);await page.locator('.dojo').waitFor();assert.equal(await page.locator('.record-reading-nav').count(),0);
  assert.deepEqual(errors,[]);console.log(`${name} ${width}: outline destinations, keyboard focus, citation disclosure, Back, filtered connections and dojo exclusion pass.`);
 } finally {await browser.close();}
}
