import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4393';
const out = process.env.SHOTS || '/tmp/palace-mobile-usability';
await mkdir(out, {recursive:true});
for (const [name, engine] of Object.entries({chromium, webkit})) {
 const browser = await engine.launch();
 try {
  for (const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]) {
   const mobile = width !== 1440;
   const page = await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile});
   const errors=[]; page.on('pageerror',e=>errors.push(e.message));
   await page.goto(origin); await page.locator('.threshold').waitFor(); await page.evaluate(()=>document.fonts.ready);
   const entry=page.getByRole('button',{name:'Enter the palace',exact:false});
   if(mobile) {
    const r=await entry.boundingBox(); assert(r&&r.y>=0&&r.x>=0&&r.x+r.width<=width&&r.y+r.height<=height,'entry immediately visible');
    assert(r.height>=44,'entry touch height');
    await page.screenshot({path:`${out}/${name}-${width}-entrance.png`});
    await page.locator('.threshold').evaluate(e=>e.scrollTop=500);
    const sticky=await entry.boundingBox(); assert(sticky.y>=0&&sticky.y+sticky.height<=height,'entry remains reachable while scrolling');
    await entry.tap();
   } else { assert.equal(await entry.isVisible(),false,'desktop entrance unchanged');await page.keyboard.press('Escape'); }
   await page.locator('.threshold').waitFor({state:'detached'});
   assert.equal(await page.evaluate(()=>localStorage.getItem('palace-welcomed-v1')),'yes');
   await page.reload(); await page.locator('.cosmos-intro').waitFor();
   assert.equal(await page.locator('.threshold').count(),0,'return visit not gated');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'home fits');
   if(width<=650) for(const id of ['music-toggle','music-open','search-open']) {
    const r=await page.locator('#'+id).boundingBox();assert(r.width>=44&&r.height>=44,`${id} touch target`);assert(r.x>=0&&r.x+r.width<=width,`${id} fits`);
   }
   await page.locator('#music-open').click();await page.locator('#music-panel').waitFor({state:'visible'});
   const music=await page.locator('#music-panel').boundingBox();assert(music.y>=0&&music.x>=0&&music.x+music.width<=width&&music.y+music.height<=height,'music panel fits');
   await page.locator('#music-close').click();
   await page.locator('#search-open').click();await page.locator('#search-input').fill('dojo');await page.locator('#search-close').click();
   await page.locator('.view-switch a[data-view=reading]').click();await page.waitForURL('**/#/reading');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'reading fits');
   await page.screenshot({path:`${out}/${name}-${width}-reading.png`});
   await page.goto(origin+'/#/node/motif-stillpoint-dojo');await page.locator('.dojo').waitFor();
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'dojo fits');
   await page.screenshot({path:`${out}/${name}-${width}-dojo.png`});
   assert.deepEqual(errors,[]);
   console.log(`PASS ${name} ${width}x${height}: entrance, scroll, return visit, music, search, navigation and Dojo width`);
   await page.close();
  }
 } finally { await browser.close(); }
}
