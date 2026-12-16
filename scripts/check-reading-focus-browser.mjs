import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PALACE_URL||'http://127.0.0.1:4396';const out=process.env.READING_OUTPUT||'/tmp/maitradvaita-reading-focus';await mkdir(out,{recursive:true});
for(const [name,type] of [['chromium',chromium],['webkit',webkit]]) for(const width of [390,320]) {
 const browser=await type.launch({headless:true});const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try {
  await page.goto(`${origin}/#/reading`);await page.locator('.archive-connect-entry').waitFor();
  assert.equal(await page.locator('.connection-lens').count(),0);
  await page.locator('.archive-connect-entry').click();await page.locator('.connection-lens').waitFor();
  assert.equal(await page.locator('#reading-entries').count(),0);assert.equal(await page.locator('.saved-places').count(),0);
  assert.match(page.url(),/#\/reading\/[a-z0-9-]+\/[a-z0-9-]+\/documented$/);
  assert.ok(await page.locator('#connection-from optgroup').count()>1);
  for (const select of await page.locator('.connection-controls select').all()) assert.ok(await select.evaluate(el=>el.getBoundingClientRect().height)>=44,'Native select keeps a phone-sized hit target');
  assert.ok(await page.locator('#connection-to optgroup[label^="Directly connected"]').count()>0);
  assert.equal(await page.locator('.connection-suggestions').getAttribute('open'),null);
  await page.locator('.connection-suggestions>summary').click();
  await page.locator('[data-connection-start]').nth(1).click();
  assert.equal(await page.locator('#connection-from').inputValue(),await page.locator('[data-connection-start]').nth(1).getAttribute('data-connection-start'));
  await page.locator('.thread-back').click();await page.locator('#index-query').waitFor();
  await page.locator('#index-query').fill('Preregistration');
  await page.locator('.archive-record[href="#/node/method-preregistration"]').first().click();await page.locator('.trace-record-link').waitFor();
  await page.locator('.place-actions').screenshot({path:`${out}/${name}-${width}-record-actions.png`});
  await page.locator('.trace-record-link').click();await page.locator('#connection-from').waitFor();
  assert.equal(await page.locator('#connection-from').inputValue(),'method-preregistration');
  assert.match(page.url(),/#\/reading\/method-preregistration\/[a-z0-9-]+\/documented$/);
  const controlsY=await page.locator('.connection-controls').evaluate(el=>el.getBoundingClientRect().top+scrollY);assert.ok(controlsY<600,'Controls near the first phone viewport');
  await page.locator('.connection-heading h2').click();await page.evaluate(()=>scrollTo(0,0));
  await page.screenshot({path:`${out}/${name}-${width}-focused.png`});
  await page.locator('.connection-overview').evaluate(el=>el.scrollIntoView({block:'start'}));
  await page.screenshot({path:`${out}/${name}-${width}-map.png`});
  const map=page.locator('.connection-overview ol');
  if(await map.evaluate(el=>el.scrollWidth>el.clientWidth)) {
   await map.evaluate(el=>el.scrollLeft=el.scrollWidth);assert.ok(await map.evaluate(el=>el.scrollLeft)>0);
  }
  await page.locator('[data-connection-jump]').last().focus();await page.keyboard.press('Enter');
  assert.equal(await page.locator('.connection-record').last().evaluate(el=>el===document.activeElement),true);
  await page.goto(`${origin}/#/reading/not-a-record/sidus/documented`);
  await page.locator('[data-connection-layers]').waitFor();
  assert.match(await page.locator('.connection-status').innerText(),/unavailable/);
  await page.locator('[data-connection-layers]').click();
  assert.equal(await page.locator('#layers-panel').isVisible(),true);
  assert.equal(await page.locator('#layers-panel input').first().evaluate(el=>el===document.activeElement),true);
  await page.keyboard.press('Escape');
  await page.locator('#connection-from').selectOption('method-preregistration');
  await page.locator('.connection-path').waitFor();
  assert.equal(await page.locator('[data-connection-layers]').count(),0);
  await page.goto(`${origin}/#/reading/motif-nirvana/sidus/all`);
  await page.locator('#connection-from').waitFor();
  await page.locator('#layers-open').click();
  await page.locator('#layers-panel input[value="myth"]').uncheck();
  await page.locator('#layers-close').click();
  await page.locator('[data-connection-layers]').click();
  await page.locator('#layers-panel input[value="myth"]').check();
  await page.locator('#layers-close').click();
  assert.equal(await page.locator('#connection-from').inputValue(),'motif-nirvana');
  await page.goto(`${origin}/#/reading/schrodingers-civilization/sidus/documented`);
  await page.locator('.connection-more-questions > summary').click();
  assert.equal(await page.locator('.connection-questions a:visible').count(),6);
  await page.locator('.connection-questions').screenshot({path:`${out}/${name}-${width}-questions.png`});
  await page.locator('.connection-more-questions a').last().click();
  await page.locator('.thread-return').waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
  console.log(`${name} ${width}: collection entry, focused route, grouped destinations, starting points, mobile trace action, map scrolling, keyboard navigation, unavailable-link recovery, layer restoration and all questions pass.`);
 } finally {await browser.close();}
}
