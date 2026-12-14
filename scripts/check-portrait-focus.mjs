import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_URL||'http://127.0.0.1:4392',shots='/private/tmp/portrait-focus-review';await mkdir(shots,{recursive:true});
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();const errors=[];
 try{for(const [width,height] of [[390,844],[320,568],[844,390]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
  await page.goto(origin+'/#/');const root=page.locator('.cosmos-intro .author-neon'),wheel=root.locator('.author-wheel'),opener=wheel.locator('[data-portrait-enlarge]'),dialog=wheel.locator('dialog');
  await opener.tap();assert(await dialog.evaluate(d=>d.open));assert.equal(await dialog.getAttribute('aria-label'),'Constellation portrait detail');
  await dialog.locator('.portrait-focus-art img').evaluate(i=>i.decode());assert((await dialog.locator('figcaption').textContent()).includes('Raven Seldon'));
  assert(await dialog.locator('.portrait-focus-art img').evaluate(i=>i.naturalWidth>1000));
  const rect=await dialog.boundingBox();assert(rect.x>=0&&rect.y>=0&&rect.x+rect.width<=width+1&&rect.y+rect.height<=height+1,'dialog must fit the viewport');
  const close=dialog.getByRole('button',{name:'Close portrait detail'});const target=await close.boundingBox();assert(target.width>=44&&target.height>=44);
  await page.keyboard.press('Tab');assert(await dialog.evaluate(d=>d.contains(document.activeElement)),'focus stays in the native dialog');
  await dialog.getByRole('button',{name:'Next full-size portrait'}).tap();assert((await dialog.locator('figcaption').textContent()).includes('Chrollo'));
  await page.keyboard.press('ArrowRight');assert.equal(await dialog.locator('figcaption').textContent(),'Gojo');
  await page.keyboard.press('ArrowLeft');assert((await dialog.locator('figcaption').textContent()).includes('Chrollo'));
  await dialog.locator('.portrait-focus-art img').evaluate(i=>i.decode());await page.screenshot({path:`${shots}/${name}-${width}-chrollo.png`});
  for(let i=0;i<6;i++)await dialog.getByRole('button',{name:'Next full-size portrait'}).tap();
  assert.equal(await dialog.locator('figcaption').textContent(),'Beyond Netero');assert.equal(await dialog.getAttribute('data-framing'),'wide');await dialog.locator('.portrait-focus-art img').evaluate(i=>i.decode());
  await page.screenshot({path:`${shots}/${name}-${width}-beyond.png`});
  assert.equal(await dialog.locator('[data-portrait-select]').count(),22);
  const choose=dialog.getByRole('button',{name:'View Hisoka portrait'});await choose.scrollIntoViewIfNeeded();await choose.tap();
  assert.equal(await dialog.locator('figcaption').textContent(),'Hisoka');assert.equal(await choose.getAttribute('aria-pressed'),'true');
  assert.equal(await dialog.locator('[data-portrait-select][aria-pressed=true]').count(),1);
  await page.keyboard.press('Home');assert((await dialog.locator('figcaption').textContent()).includes('Raven Seldon'));
  await page.keyboard.press('End');assert.equal(await dialog.locator('figcaption').textContent(),'Kenjaku');
  await dialog.locator('.portrait-focus-art img').evaluate(i=>i.decode());assert.equal(await dialog.getAttribute('data-cutout'),'true');
  await page.screenshot({path:`${shots}/${name}-${width}-kenjaku.png`});
  const stripBounds=await dialog.locator('.portrait-focus-strip').boundingBox(),selectedBounds=await dialog.locator('[data-portrait-select][aria-pressed=true]').boundingBox();
  assert(selectedBounds.x>=stripBounds.x-1&&selectedBounds.x+selectedBounds.width<=stripBounds.x+stripBounds.width+1,'keyboard selection must scroll into the strip');
  const pickBeyond=dialog.getByRole('button',{name:'View Beyond Netero portrait'});await pickBeyond.scrollIntoViewIfNeeded();await pickBeyond.tap();
  const nav=await dialog.locator('nav').boundingBox();assert(nav.y>=0&&nav.y+nav.height<=height,'portrait controls must stay onscreen');
  await page.screenshot({path:`${shots}/${name}-${width}-strip.png`});
  await page.keyboard.press('Escape');assert.equal(await dialog.evaluate(d=>d.open),false);assert(await opener.evaluate(e=>document.activeElement===e),'closing returns focus to the opener');
  assert.equal(await wheel.getAttribute('data-wheel-index'),'7');
  await opener.tap();await close.tap();assert.equal(await dialog.evaluate(d=>d.open),false);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  if(width===390){
    await page.locator('.cosmos-doorway[data-threshold-open]').click();
    const portal=page.locator('.threshold');await portal.waitFor();const expand=portal.locator('[data-portrait-enlarge]'),nested=portal.locator('.author-portrait-focus');
    await expand.tap();assert(await nested.evaluate(d=>d.open));await page.keyboard.press('Tab');assert(await nested.evaluate(d=>d.contains(document.activeElement)));
    await page.keyboard.press('Escape');assert.equal(await nested.evaluate(d=>d.open),false);assert(await portal.isVisible(),'closing a portrait must preserve the first-visit portal');assert(await expand.evaluate(e=>document.activeElement===e));
    await page.keyboard.press('Escape');await portal.waitFor({state:'detached'});
  }
  await page.close();
  console.log(`PASS ${name} ${width}×${height}: large portrait, next/previous, keyboard, viewport fit, Escape and restored focus`);
 }assert.deepEqual(errors,[]);}finally{await browser.close();}
}
console.log(shots);
