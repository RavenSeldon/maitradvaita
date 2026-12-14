import assert from 'node:assert/strict';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4392';
const shots=await mkdtemp(join(tmpdir(),'dojo-three-'));
const browser=await chromium.launch();const errors=[];
try {
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  localStorage.setItem('palace-welcomed-v1','yes');window.glDraws=0;
  for(const Class of [window.WebGLRenderingContext,window.WebGL2RenderingContext])if(Class)for(const key of ['drawElements','drawArrays']){const fn=Class.prototype[key];Class.prototype[key]=function(...args){if(this.canvas.classList.contains('dojo-webgl'))window.glDraws++;return fn.apply(this,args);};}
 });
 await page.goto(origin+'/#/node/motif-stillpoint-dojo');
 await page.locator('.dojo-stage[data-renderer="3d"]').waitFor();assert(await page.locator('.dojo-webgl').isVisible());
 assert.equal(await page.locator('.dojo-canvas').isVisible(),false);
 await page.locator('[data-dojo-pace]').selectOption('step');await page.locator('[data-dojo-begin]').click();
 let captured=false,won=false;
 for(let i=0;i<350;i++){
  const phase=await page.locator('.dojo').getAttribute('data-phase');if(phase==='won'){won=true;break;}assert.notEqual(phase,'lost');
  const read=await page.locator('[data-dojo-readout]').textContent(),wind=read.match(/Wind-up: ([\d.]+)s/),guarding=await page.locator('[data-action=guard]').getAttribute('aria-pressed')==='true';
  if(wind&&Number(wind[1])<=.22&&!guarding){
   if(!captured){await page.screenshot({path:join(shots,'phone-windup.png')});
    for(const [width,height,label]of [[320,568,'small-phone'],[844,390,'landscape'],[1440,1000,'desktop']]){
      await page.setViewportSize({width,height});await page.screenshot({path:join(shots,`${label}-windup.png`)});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'sparring layout fits the viewport');
    }
    await page.setViewportSize({width:390,height:844});captured=true;}
   await page.locator('[data-action=guard]').click();
  }else if(read.includes('Counter ready.')&&read.includes('Opening.'))await page.locator('[data-action=strike]').click();
  else await page.locator('[data-dojo-beat]').click();
 }
 assert(won,'3D bout must complete through the rendered controls');
 assert(await page.evaluate(()=>glDraws>0));
 await page.locator('[data-dojo-revise]').click();await page.locator('[data-dojo-pace]').selectOption('live');await page.locator('[data-dojo-begin]').click();
 await page.waitForTimeout(150);await page.locator('[data-dojo-pause]').click();
 const paused=await page.evaluate(()=>glDraws);await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>glDraws),paused,'paused scene must stop drawing');
 await page.locator('[data-dojo-pause]').click();await page.waitForTimeout(100);assert(await page.evaluate(n=>glDraws>n,paused));
 await page.evaluate(()=>window.dispatchEvent(new Event('blur')));assert.equal(await page.locator('.dojo').getAttribute('data-phase'),'paused');
 // A context loss leaves the same bout playable in the illustrated renderer.
 await page.locator('.dojo-webgl').evaluate(canvas=>{const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');gl.getExtension('WEBGL_lose_context').loseContext();});
 await page.locator('.dojo-webgl').waitFor({state:'detached'});assert(await page.locator('.dojo-canvas').isVisible());
 await page.locator('[data-dojo-revise]').click();await page.locator('[data-dojo-pace]').selectOption('step');await page.locator('[data-dojo-begin]').click();await page.locator('[data-action=guard]').tap();assert.equal(await page.locator('[data-action=guard]').getAttribute('aria-pressed'),'true');
 await page.goto(origin+'/#/reading');await page.locator('.archive-page').waitFor();const left=await page.evaluate(()=>glDraws);await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>glDraws),left);
 // Re-entry creates exactly one fresh renderer.
 await page.goto(origin+'/#/node/motif-stillpoint-dojo');await page.locator('.dojo-webgl').waitFor();assert.equal(await page.locator('.dojo-webgl').count(),1);
 assert.deepEqual(errors,[]);console.log(`PASS 3D full bout, real render calls, pause/resume, blur, context-loss fallback and route re-entry; ${shots}`);
}finally{await browser.close();}
