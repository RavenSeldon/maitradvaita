import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4393';
const out=process.env.INTERIOR_REVIEW_DIR||'/private/tmp/palace-interior-review';await mkdir(out,{recursive:true});
const errors=[];
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();
 try {
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,1000]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',hasTouch:width<1000});
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
   for(const [label,hash] of [['reading','#/reading'],['chamber','#/chamber/schrodingers-civilization'],['record','#/node/sidus-e1']]){
    await page.goto(origin+'/'+hash);await page.locator('#main h1').first().waitFor();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${name} ${width} ${label}: page overflow`);
    await page.screenshot({path:`${out}/${name}-${width}-${label}.png`});
    if(label==='reading'){
     assert.equal(await page.locator('.inner-sculpture').count(),1);
     const link=page.locator('[data-archive-enter]');assert((await link.boundingBox()).height>=44);
     await link.click();assert.equal(await page.evaluate(()=>document.activeElement.id),'reading-entries');
     assert.equal(await page.locator('.archive-realm').count(),7);
     const cards=await page.locator('.archive-realm').evaluateAll(es=>es.map(e=>({left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right,width:e.getBoundingClientRect().width})));
     assert(cards.every(c=>c.left>=0&&c.right<=width+1&&c.width>=240),'usable gallery columns');
     await page.screenshot({path:`${out}/${name}-${width}-gallery.png`});
     await page.locator('#index-query').fill('sidus');assert(await page.locator('[data-node-id=sidus]').isVisible());
     await page.locator('#index-reset').click();assert.equal(await page.locator('#index-query').inputValue(),'');
     const clock=page.locator('[data-nenoclock]');await clock.scrollIntoViewIfNeeded();
     const before=await clock.locator('time').first().textContent();assert.match(before,/\d{2}:\d{2}:\d{2}/);
     await page.waitForFunction(value=>document.querySelector('[data-nenoclock] time').textContent!==value,before);
     assert.equal(await clock.locator('time').count(),3);
    }
    if(label==='chamber'){
     assert.equal(await page.locator('.inner-sculpture').count(),1);
     await page.locator('.chamber-rooms-nav a').first().click();
     assert(await page.locator('.chamber-room').first().isVisible());
    }
   }
   // Apply and remove only this pass's CSS on home; compare actual computed styles.
   await page.goto(origin+'/#/');await page.locator('.cosmos-intro .author-neon').waitFor();
   const comparison=await page.evaluate(()=>{
    const snapshot=()=>[...document.querySelectorAll('#main *')].map(el=>{
     const s=getComputedStyle(el);return [el.tagName,...['color','background','font','padding','margin','display','width','height','border','borderRadius','opacity'].map(k=>s[k])];
    });
    const sheet=[...document.styleSheets].find(s=>s.href?.endsWith('/refinement.css'));
    const start=[...sheet.cssRules].findIndex(r=>r.cssText.includes('--inner-pearl'));
    if(start<0)throw Error('Interior styles not loaded');
    const current=snapshot();while(sheet.cssRules.length>start)sheet.deleteRule(start);
    return {current,baseline:snapshot()};
   });
   assert.deepEqual(comparison.current,comparison.baseline,`${name} ${width}: home styles changed`);
   assert.equal(await page.locator('.inner-sculpture').count(),0);
   console.log(`PASS ${name} ${width}x${height}: inner layouts, gallery navigation, search/reset, ticking clock, chamber route, unchanged home styles`);
   await page.close();
  }
 }finally{await browser.close();}
}
assert.deepEqual(errors,[]);console.log(`Review frames: ${out}`);
