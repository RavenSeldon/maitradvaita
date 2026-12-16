// Verify reading access and map disclosure across real browser layout engines.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PALACE_URL||'http://127.0.0.1:4396';
const out=process.env.READING_OUTPUT||'/tmp/maitradvaita-reading-order';await mkdir(out,{recursive:true});
for(const [name,type] of [['chromium',chromium],['webkit',webkit]]) for(const width of [1440,390,320]) {
 const browser=await type.launch({headless:true});const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const visit=async route=>{await page.goto(`${origin}/#/${route}`);await page.locator('main h1').waitFor();};
 const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 try {
  await visit('node/sidus-e1');await page.locator('.place-actions').waitFor();
  const map=page.locator('.local-system');assert.equal(await map.evaluate(el=>el.open),width>700);
  if(width<700) {
   assert.ok(await page.locator('.place-actions').evaluate(el=>el.getBoundingClientRect().top+scrollY)<850,'Reading actions precede a full-screen map');
   await map.locator('summary').focus();await page.keyboard.press('Enter');assert.equal(await map.evaluate(el=>el.open),true);
   await page.locator('.trace-record-link').click();await page.locator('.connection-lens').waitFor();
   await page.goBack();await page.locator('.local-system').waitFor();await settle();assert.equal(await page.locator('.local-system').evaluate(el=>el.open),true,'User-opened map survives Back');
   await page.locator('.local-system > summary').click();await page.reload();await page.locator('.place-actions').waitFor();await settle();
   assert.equal(await page.locator('.local-system').evaluate(el=>el.open),false,'Folded map survives reload');
  }
  await page.locator('main h1').click();await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`${out}/${name}-${width}-record.png`});
  await visit('systems/sidus');
  if(width<700) {
   assert.equal(await page.locator('.system-mobile-index').evaluate(el=>el.open),false);
   assert.ok(await page.locator('.system-description').evaluate(el=>el.getBoundingClientRect().top+scrollY)<1000);
   await page.locator('.system-mobile-index > summary').focus();await page.keyboard.press('Enter');
   assert.ok(await page.locator('.system-mobile-records a:visible').count()>0);
   const first=page.locator('.system-mobile-records a').first(),href=await first.getAttribute('href');await first.click();await page.waitForURL(`**/${href}`);await page.locator('.place-actions').waitFor();
   await visit('systems/sidus');
  } else assert.equal(await page.locator('.system-mobile-index').isVisible(),false);
  await page.locator('.system-trace').click();await page.locator('#connection-from').waitFor();assert.equal(await page.locator('#connection-from').inputValue(),'sidus');
  await visit('strata/sidus-e1');const picker=page.locator('#strata-record');await picker.waitFor();
  assert.equal(await picker.inputValue(),'sidus-e1');assert.ok(await picker.evaluate(el=>el.getBoundingClientRect().height)>=44);
  if(width<700) assert.ok(await picker.evaluate(el=>el.getBoundingClientRect().top+scrollY)<600);
  assert.equal(await page.locator('.strata-place-actions a').first().getAttribute('href'),'#/node/sidus-e1');
  await picker.selectOption('method-preregistration');
  assert.equal(await page.locator('.strata-place-actions a').last().getAttribute('href'),'#/reading/method-preregistration');
  await page.locator('.strata-place-actions a').last().click();await page.locator('#connection-from').waitFor();assert.equal(await page.locator('#connection-from').inputValue(),'method-preregistration');
  await visit('strata/motif-nirvana');assert.equal(await page.locator('.strata-place-actions a').first().getAttribute('href'),'#/cyberhalla');
  await picker.selectOption('');assert.equal(await page.locator('.strata-place-actions a').count(),0);
  await picker.selectOption('ben-amuwo');assert.equal(await page.locator('.strata-place-actions a').count(),1);
  await picker.selectOption('sidus-e1');await page.locator('main h1').click();await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`${out}/${name}-${width}-planes.png`});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
  console.log(`${name} ${width}: phone-first reading, map state, system record disclosure, selected-place navigation and aliases pass.`);
 } finally {await browser.close();}
}
