import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium,webkit} from '/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs';
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4396';
const out=process.env.DOJO_REVIEW_OUT||'/private/tmp/dojo-action-feedback';await mkdir(out,{recursive:true});
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();
 try{
  for(const [width,height] of [[390,844],[320,568],[844,390]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
   await page.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
   await page.goto(origin+'/#/node/motif-stillpoint-dojo');
   await page.locator('.dojo-stage[data-renderer="3d"]').waitFor();
   await page.locator('[data-dojo-pace]').selectOption('step');
   await page.locator('[data-dojo-begin]').tap();
   const strike=page.locator('[data-action=strike]');
   assert.equal(await strike.getAttribute('data-readiness'),'ready');await strike.tap();
   assert.equal(await strike.getAttribute('data-readiness'),'recovering');
   const progress=()=>strike.evaluate(el=>Number(el.style.getPropertyValue('--move-progress')));
   const first=await progress();await page.locator('[data-dojo-beat]').tap();assert(await progress()>first);
   await page.locator('[data-dojo-pause]').tap();const frozen=await progress();
   await page.waitForTimeout(150);assert.equal(await progress(),frozen);assert.equal(await strike.getAttribute('data-readiness'),'inactive');
   await page.locator('[data-dojo-pause]').tap();assert.equal(await strike.getAttribute('data-readiness'),'recovering');
   for(const button of await page.locator('.dojo-actions button').all()){
    const b=await button.boundingBox();assert(b.width>=44&&b.height>=44);assert(b.x>=0&&b.x+b.width<=width+1&&b.y>=0&&b.y+b.height<=height+1);
   }
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(name==='chromium')await page.screenshot({path:`${out}/recovery-${width}.png`});
   for(let i=0;i<8;i++)await page.locator('[data-dojo-beat]').tap();
   assert.equal(await strike.getAttribute('data-readiness'),'ready');
   await page.locator('[data-action=laugh]').tap();assert.match(await page.locator('[data-move-hint=laugh]').textContent(),/WAIT/);
   assert.equal(await strike.getAttribute('data-readiness'),'recovering');
   await page.locator('[data-dojo-revise]').tap();
   await page.locator('[name=dojo-vow][value=echo]').check();await page.locator('[data-dojo-begin]').tap();
   assert.equal(await strike.getAttribute('data-readiness'),'blocked');assert.equal(await page.locator('[data-move-hint=strike]').textContent(),'PARRY FIRST');
   if(name==='chromium'&&width===390)await page.screenshot({path:`${out}/counter-required-390.png`});
   assert.deepEqual(errors,[]);console.log(`PASS ${name} ${width}x${height}: recovery, pause, next ready, laugh, counter requirement, touch bounds`);
   await page.close();
  }
 }finally{await browser.close();}
}
