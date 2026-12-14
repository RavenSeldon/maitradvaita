import assert from 'node:assert/strict';
import {readFile, mkdir} from 'node:fs/promises';
const {chromium, webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4392';
const image=await readFile(new URL('../public/artwork/nirvana-cyberdojo.webp',import.meta.url));
const shots='/private/tmp/dojo-skyline-review';await mkdir(shots,{recursive:true});
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();
 try{
  for(const scenario of ['paused','unmounted','failed']){
   const page=await browser.newPage({viewport:{width:name==='webkit'?320:390,height:844},isMobile:true,hasTouch:true});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{
    localStorage.setItem('palace-welcomed-v1','yes');window.glDraws=0;
    for(const Class of [window.WebGLRenderingContext,window.WebGL2RenderingContext])if(Class)for(const key of ['drawElements','drawArrays']){
     const fn=Class.prototype[key];Class.prototype[key]=function(...args){if(this.canvas.classList.contains('dojo-webgl'))window.glDraws++;return fn.apply(this,args);};
    }
   });
   let pending;let requests=0;
   await page.route('**/nirvana-cyberdojo.webp',route=>{requests++;pending=route;});
   await page.goto(origin+'/#/node/motif-stillpoint-dojo',{waitUntil:'domcontentloaded'});
   const stage=page.locator('.dojo-stage');await stage.locator('.dojo-webgl').waitFor();
   assert.equal(await stage.getAttribute('data-skyline'),'loading');
   await page.waitForFunction(()=>window.glDraws>0);
   assert(pending,'skyline request is held');assert.equal(requests,1,'one bitmap request for the vista and reflection');
   if(scenario==='paused'){
    await page.locator('[data-dojo-begin]').click();await page.locator('[data-dojo-pause]').click();
    await page.waitForTimeout(100);const draws=await page.evaluate(()=>glDraws);
    await pending.fulfill({status:200,contentType:'image/webp',body:image});
    await page.waitForFunction(()=>document.querySelector('.dojo-stage')?.dataset.skyline==='ready');
    await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>glDraws),draws,'late texture must not redraw a paused bout');
    assert.equal(await page.locator('.dojo').getAttribute('data-phase'),'paused');
    await page.locator('[data-dojo-pause]').click();await page.waitForFunction(n=>glDraws>n,draws);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.screenshot({path:`${shots}/${name}-ready.png`});
   }else if(scenario==='unmounted'){
    await page.evaluate(()=>location.hash='/reading');await stage.waitFor({state:'detached'});
    await page.waitForTimeout(100);const draws=await page.evaluate(()=>glDraws);
    await pending.fulfill({status:200,contentType:'image/webp',body:image});
    await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>glDraws),draws,'late texture must not render a destroyed scene');
    await page.unroute('**/nirvana-cyberdojo.webp');await page.evaluate(()=>location.hash='/node/motif-stillpoint-dojo');
    await page.waitForFunction(()=>document.querySelector('.dojo-stage')?.dataset.skyline==='ready');
    assert.equal(await page.locator('.dojo-webgl').count(),1);
   }else{
    await pending.abort('failed');await page.waitForFunction(()=>document.querySelector('.dojo-stage')?.dataset.skyline==='fallback');
    assert(await page.locator('.dojo-webgl').isVisible());
    await page.locator('[data-dojo-pace]').selectOption('step');await page.locator('[data-dojo-begin]').click();
    const draws=await page.evaluate(()=>glDraws);await page.locator('[data-dojo-beat]').click();
    assert(await page.evaluate(n=>glDraws>n,draws),'fallback scene remains playable');
    await page.screenshot({path:`${shots}/${name}-fallback.png`});
   }
   assert.deepEqual(errors,[]);console.log(`PASS ${name}: ${scenario} skyline lifecycle`);await page.close();
  }
 }finally{await browser.close();}
}
console.log(`Screenshots: ${shots}`);
