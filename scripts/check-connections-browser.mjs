// Optional local integration check; uses an existing Playwright installation.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PALACE_URL||'http://127.0.0.1:4396';
const out=process.env.CONNECTION_OUTPUT||'/tmp/maitradvaita-connections'; await mkdir(out,{recursive:true});
const results=[];
for(const [engine,browserType] of [['chromium',chromium],['webkit',webkit]]) for(const width of [1440,390,320]) {
 const browser=await browserType.launch({headless:true});
 const page=await browser.newPage({viewport:{width,height:width===1440?1000:844},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const navigate=async hash=>{await page.goto(`${origin}/${hash}`);await page.locator('.connection-lens').waitFor();};
 const overflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow');
 try {
  await navigate('#/reading/schrodingers-civilization/sidus/documented');
  await page.locator('.connection-shared > summary').focus();await page.keyboard.press('Enter');
  assert.match(await page.locator('.connection-shared h3').innerText(),/Preregistration/);
  assert.equal(await page.locator('.connection-shared article > section').count(),2);
  await page.locator('.connection-shared').evaluate(el=>el.scrollIntoView({block:'start'}));
  await page.locator('.connection-shared h3').click();
  await page.screenshot({path:join(out,`${engine}-${width}-shared.png`)});await overflow();
  const sharedLink=page.locator('.connection-shared li a').first();
  const sharedHref=await sharedLink.getAttribute('href');await sharedLink.click();
  await page.waitForURL(`**/${sharedHref}`);
  await page.waitForFunction(()=>document.querySelectorAll('.connection-path>li').length===2);
  await page.locator('.connection-evidence > summary').click();
  assert.ok(await page.locator('.connection-evidence .relation-card').count() || await page.locator('.connection-evidence [id^="connection-"]').count());
  await navigate('#/reading/method-preregistration/sidus/documented');
  assert.equal(await page.locator('.connection-path>li').count(),3); await overflow();
  // The overview is a keyboard-accessible navigator, not a second record link.
  assert.equal(await page.locator('[data-connection-jump]').count(),3);
  await page.locator('[data-connection-jump="1"]').focus();await page.keyboard.press('Enter');
  assert.equal(await page.locator('[data-connection-step="1"] .connection-record').evaluate(el=>el===document.activeElement),true);
  await page.locator('.connection-overview').evaluate(el=>el.scrollIntoView({block:'start'}));
  await page.screenshot({path:join(out,`${engine}-${width}-map.png`)});
  await page.locator('.connection-branches').evaluate(el=>el.scrollIntoView({block:'start'}));
  await page.locator('.connection-branches h3').click();
  await page.screenshot({path:join(out,`${engine}-${width}-branches.png`)});
  // A branch leaves the completed path and opens a new, directly linked thread.
  const branch=page.locator('[data-connection-branch]').first();
  const next=await branch.getAttribute('data-connection-branch');
  const branchHref=await branch.getAttribute('href');
  assert.ok(!['method-preregistration','sidus','sidus-e1'].includes(next));
  await branch.click();await page.waitForURL(`**/${branchHref}`);
  await page.waitForFunction(expected=>document.querySelector('#connection-from')?.value==='sidus' && document.querySelector('#connection-to')?.value===expected,next);
  assert.equal(await page.locator('#connection-from').inputValue(),'sidus');
  assert.equal(await page.locator('#connection-to').inputValue(),next);
  assert.equal(await page.locator('.connection-path>li').count(),2);
  await page.goBack();await page.locator('[data-connection-jump="2"]').waitFor();
  assert.equal(await page.locator('#connection-from').inputValue(),'method-preregistration');
  // Keyboard operation, direction and original sources survive reversal.
  await page.locator('.connection-swap').focus();await page.keyboard.press('Enter');
  assert.equal(await page.locator('#connection-from').inputValue(),'sidus');
  assert.equal(await page.locator('#connection-to').inputValue(),'method-preregistration');
  const evidence=page.locator('.connection-evidence').first();await evidence.locator(':scope>summary').click();
  await evidence.locator('.citations>summary').click();
  assert.ok(await evidence.locator('.citations article').count()>0);await overflow();
  const ids=await page.locator('[id]').evaluateAll(nodes=>nodes.map(n=>n.id));assert.equal(new Set(ids).size,ids.length,'No duplicate DOM IDs');
  const link=await page.locator('[data-connection-link]').getAttribute('href');
  await navigate(link);assert.equal(await page.locator('#connection-from').inputValue(),'sidus');
  await page.reload();await page.locator('.connection-lens').waitFor();assert.equal(await page.locator('#connection-to').inputValue(),'method-preregistration');
  assert.ok(await page.locator('.connection-questions a').count()>0);
  // Documented selection must never smuggle in a mythic route.
  await page.locator('#connection-to').selectOption('motif-stillpoint-dojo');
  assert.equal(await page.locator('.connection-path').count(),0);
  await page.locator('[data-connection-widen]').click();
  assert.equal(await page.locator('#connection-mode').inputValue(),'all');
  assert.ok((await page.locator('.connection-status').innerText()).includes('mythic'));
  assert.ok(await page.locator('.connection-edge.imagined').count()>0);await overflow();
  // The all-visible path can be shorter yet less documented; expose a real alternative.
  await navigate('#/reading/neurascape-reflections-17/rushi/all');
  assert.equal(await page.locator('.connection-path>li').count(),3);
  assert.ok(await page.locator('.connection-provenance li').count()>0);
  await page.locator('[data-connection-documentary]').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#connection-mode').inputValue(),'documented');
  assert.equal(await page.locator('.connection-path>li').count(),5);
  assert.equal(await page.locator('.connection-provenance li[data-tier="mythic"],.connection-provenance li[data-tier="proposed"],.connection-provenance li[data-tier="comparative"]').count(),0);
  await overflow();
  // Deep links obey layer filtering and cannot show a hidden endpoint.
  await navigate('#/reading/sidus/motif-stillpoint-dojo/all');
  await page.locator('#layers-open').click();await page.locator('#layers-panel input[value="myth"]').uncheck();
  assert.equal(await page.locator('#connection-to option[value="motif-stillpoint-dojo"]').count(),0);
  assert.equal(await page.locator('.connection-path').count(),0);
  assert.equal(await page.locator('[data-connection-branch]').count(),0);
  await page.locator('#layers-panel input[value="myth"]').check();
  await navigate('#/reading/%E0%A4%A/sidus/documented');
  assert.equal(await page.locator('.connection-path').count(),0);
  assert.ok((await page.locator('.connection-status').innerText()).includes('unavailable'));
  // Collection search remains available one tap away from a focused thread.
  await page.locator('.thread-back').click();await page.locator('#index-query').waitFor();
  await page.locator('#index-query').fill('Preregistration');
  assert.ok((await page.locator('#index-count').innerText()).startsWith('1 record'));
  await page.locator('#index-reset').click();
  await navigate('#/reading/method-preregistration/sidus/documented');
  await page.locator('.connection-heading h2').click(); // Remove the route's keyboard skip-link focus for previews.
  await page.locator('.connection-lens').evaluate(el=>el.scrollIntoView({block:'start'}));
  await page.screenshot({path:join(out,`${engine}-${width}-overview.png`)});
  await page.locator('.connection-path-heading').evaluate(el=>el.scrollIntoView({block:'start'}));
  await page.screenshot({path:join(out,`${engine}-${width}-thread.png`)});
  await overflow();assert.deepEqual(errors,[]);
  results.push({engine,width,status:'passed',checks:['path map','keyboard jump','adjacent record navigation','browser Back','path','keyboard swap','provenance','unique IDs','reloadable link','questions','lore boundary','hidden layers','invalid link','archive search','overflow','console']});
 } finally {await browser.close();}
}
await writeFile(join(out,'browser-results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
