// Paused pace changes and keyboard section jumps, through the rendered controls.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4395';
const out=process.env.ROOM_SHOTS||'/tmp/maitradvaita-room-flow';await mkdir(out,{recursive:true});
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
  await page.route('**/src/app/dojo.js',async route=>{
   const response=await route.fetch();const body=(await response.text()).replace('  select();\n  if(new URLSearchParams','  window.inspectRoomBout=()=>structuredClone(s);\n  select();\n  if(new URLSearchParams');
   await route.fulfill({response,body});
  });
  await page.goto(`${origin}/#/node/motif-stillpoint-dojo`);await page.locator('.dojo').waitFor();
  const pace=page.locator('[data-dojo-paused-pace]');assert.equal(await pace.isVisible(),false);
  await page.locator('[data-dojo-pace]').selectOption('step');await page.locator('[data-dojo-begin]').click();
  await page.locator('[data-move=right]').click();await page.locator('[data-action=laugh]').click();
  await page.locator('[data-dojo-pause]').click();
  const frozen=await page.evaluate(()=>inspectRoomBout());assert(frozen.time>0);assert.equal(frozen.laughs,1);
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
   await page.setViewportSize({width,height});assert(await pace.isVisible());
   await pace.focus();await pace.selectOption('live');assert.deepEqual(await page.evaluate(()=>inspectRoomBout()),{...frozen,stepped:false});
   await page.waitForTimeout(120);assert.deepEqual(await page.evaluate(()=>inspectRoomBout()),{...frozen,stepped:false});
   assert.equal(await page.locator('[data-dojo-pace]').inputValue(),'live');
   await pace.selectOption('step');assert.deepEqual(await page.evaluate(()=>inspectRoomBout()),frozen);
   assert.equal(await pace.evaluate(el=>el===document.activeElement),true,'pace choice keeps focus');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   const box=await pace.boundingBox();assert(box.width>=44&&box.height>=44&&box.x>=0&&box.x+box.width<=width+1,`${name} ${width}: ${JSON.stringify(box)}`);
   if(width===390){await pace.scrollIntoViewIfNeeded();await page.screenshot({path:`${out}/${name}-pause.png`});}
  }
  await page.setViewportSize({width:390,height:844});await pace.selectOption('live');
  await page.locator('[data-dojo-pause]').click();await page.waitForTimeout(150);
  assert((await page.evaluate(()=>inspectRoomBout())).time>frozen.time,'live clock resumes');
  await page.locator('[data-dojo-pause]').click();await pace.selectOption('step');
  await page.locator('[data-dojo-pause]').click();const stepped=await page.evaluate(()=>inspectRoomBout());
  await page.waitForTimeout(160);assert.deepEqual(await page.evaluate(()=>inspectRoomBout()),stepped,'stepped clock waits');
  await page.locator('[data-dojo-beat]').click();assert(Math.abs((await page.evaluate(()=>inspectRoomBout())).time-stepped.time-.1)<1e-8);
  await page.locator('[data-dojo-pause]').click();await page.locator('[data-dojo-revise]').click();
  assert.equal(await pace.isVisible(),false);assert.equal(await page.locator('[data-dojo-pace]').inputValue(),'step');
  await page.goto(`${origin}/#/reading`);await page.locator('[data-arrangement=index]').click();
  const jump=page.locator('#archive-jump');
  const headings=await page.locator('.archive-index h2').evaluateAll(els=>els.map(el=>({id:el.id,label:el.dataset.jumpLabel})));
  assert(headings.length>1);
  for(const {id,label} of headings){
   assert.equal(await jump.locator(`option[value="${id}"]`).textContent(),label);
   await jump.selectOption(id);assert.equal(await page.evaluate(()=>document.activeElement.id),id);
   assert.equal(await jump.inputValue(),'');
  }
  await page.locator('#index-kind').selectOption('finding');
  assert.equal(await jump.locator('option[value^="archive-kind-"]').count(),1);
  await jump.selectOption('archive-kind-finding');assert.equal(await page.evaluate(()=>document.activeElement.id),'archive-kind-finding');
  await jump.selectOption('archive-kind-finding');assert.equal(await page.evaluate(()=>document.activeElement.id),'archive-kind-finding');
  await page.locator('#index-query').fill('no-record-matches-this-string');assert.equal(await jump.isVisible(),false);
  await page.locator('#index-reset').click();assert.equal(await jump.locator('option[value^="archive-kind-"]').count(),headings.length);
  for(const width of [1440,390,320]){
   await page.setViewportSize({width,height:900});await jump.selectOption('archive-kind-finding');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   const box=await page.locator('#archive-kind-finding').boundingBox();assert(box.y>=0&&box.y<100,'jump leaves heading visible');
   if(width===390)await page.screenshot({path:`${out}/${name}-index.png`});
  }
  await page.locator('[data-arrangement=realms]').click();assert.equal(await jump.locator('option[value^="archive-kind-"]').count(),0);
  await page.locator('[data-arrangement=index]').click();
  await page.locator('#layers-open').click();await page.locator('#layers-panel input[value=record]').uncheck();await page.locator('#layers-close').click();
  assert.equal(await jump.locator('option[value="archive-kind-work"]').count(),0,'hidden records have no jump destinations');
  await page.locator('#lang-select').selectOption('fr');
  const translated=await jump.locator('option[value^="archive-kind-"]').first().getAttribute('value');
  await jump.selectOption(translated);assert.equal(await page.evaluate(()=>document.activeElement.id),translated);
  assert.deepEqual(errors,[]);console.log(`${name}: pause/pace state preservation, live and stepped resume, mobile controls, Index jump/focus, filtering, layers, arrangement and language checks pass.`);
 }finally{await browser.close();}
}
