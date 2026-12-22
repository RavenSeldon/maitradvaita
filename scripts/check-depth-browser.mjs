import assert from 'node:assert/strict';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const engine=(await import(process.env.PLAYWRIGHT_MODULE||'playwright'))[process.env.PALACE_BROWSER||'chromium'];
const browser=await engine.launch({headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'no-preference'});
// These checks exercise the interior; first-visit behavior is covered by check-portal-browser.
await page.addInitScript(() => localStorage.setItem('palace-welcomed-v1', 'yes'));
const origin=process.env.PALACE_URL||'http://127.0.0.1:4387';
const shots=await mkdtemp(join(tmpdir(),'palace-depth-'));const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>{
  window.draws={stars:0,'palace-canvas':0};const clear=CanvasRenderingContext2D.prototype.clearRect;
  CanvasRenderingContext2D.prototype.clearRect=function(...args){if(this.canvas.id in window.draws)window.draws[this.canvas.id]++;return clear.apply(this,args);};
});
const counts=()=>page.evaluate(()=>({...window.draws}));
async function rests(ids){await page.waitForTimeout(150);const before=await counts();await page.waitForTimeout(300);const after=await counts();for(const id of ids)assert.equal(after[id],before[id],id+' rests');}
try{
  await page.goto(origin+'/#/');await page.locator('.realm-star').first().waitFor();await page.waitForTimeout(700);
  const map=page.locator('#palace-canvas');
  const switcher=page.locator('[data-wheel-motion]');
  const seeMap=async()=>{await map.evaluate(el=>el.scrollIntoView({block:'center'}));await page.mouse.move(0,0);await page.waitForTimeout(250);};
  await seeMap();
  const marker=()=>page.locator('.sanctum-orbit').evaluate(el=>parseFloat(el.style.rotate));
  const startAngle=await marker();
  const before=await counts();await page.waitForTimeout(400);
  assert.ok(await marker()>startAngle,'gold marker follows map');const after=await counts();
  assert.ok(after.stars===before.stars&&after['palace-canvas']>before['palace-canvas']);
  await page.locator('.realm-star').first().hover();await rests(['palace-canvas']);
  await page.mouse.move(0,0);await page.locator('.realm-star').first().focus();await rests(['palace-canvas']);
  await page.keyboard.press('Enter');await page.locator('.realm-page').waitFor();await rests(['palace-canvas']);
  await page.evaluate(()=>location.hash='#/');await page.locator('#palace-canvas').waitFor();
  await switcher.click();await seeMap();await rests(['stars','palace-canvas']);
  assert.equal(await switcher.getAttribute('aria-pressed'),'false');
  await switcher.click();await seeMap();
  const resumed=await counts();await page.waitForTimeout(300);
  assert.ok((await counts())['palace-canvas']>resumed['palace-canvas']);
  await page.emulateMedia({reducedMotion:'reduce'});await rests(['stars','palace-canvas']);
  // Inspect complete-orbit poses without waiting three minutes in a browser.
  await page.evaluate(async()=>{const {createPalaceScene}=await import('/src/app/sky.js');window.sceneCheck=createPalaceScene(document.querySelector('#palace-canvas'));window.sceneCheck.resize();});
  for(const width of [1440,390,320]){
    await page.setViewportSize({width,height:1000});await page.waitForTimeout(200);
    await page.evaluate(()=>window.sceneCheck.resize());
    const positions=()=>page.locator('.realm-star').evaluateAll(els=>els.map(el=>[el.style.left,el.style.top]));
    const initial=await positions();
    for(const [name,angle] of Array.from({length:24},(_,i)=>[`${i*15}deg`,i*Math.PI/12])){
      await page.evaluate(angle=>window.sceneCheck.draw(angle),angle);
      assert.ok(Math.abs(await marker()-angle)<.0001);
      assert.deepEqual(await positions(),initial);
      const rects=await page.locator('.realm-star').evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};}));
      assert.ok(rects.every(r=>r.x>=-1&&r.x+r.w<=width+1),`${width} ${name} doors stay within viewport: ${JSON.stringify(rects)}`);
      for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){
        const a=rects[i],b=rects[j];assert.ok(!(a.x<b.x+b.w-1&&a.x+a.w>b.x+1&&a.y<b.y+b.h-1&&a.y+a.h>b.y+1),`${width} ${name}: doors ${i}/${j} overlap`);
      }
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      if(angle%(Math.PI/2)<.001)await page.screenshot({path:join(shots,`${width}-${name}.png`)});
    }
  }
  await page.evaluate(()=>window.sceneCheck.destroy());
  await page.evaluate(()=>location.hash='#/tongues');await page.locator('.tongues-page').waitFor();
  await page.emulateMedia({reducedMotion:'no-preference'});
  if(await page.locator('#still').getAttribute('aria-pressed')==='true') await page.locator('#still').click();
  const t=await counts();await page.waitForTimeout(300);assert.ok((await counts()).stars>t.stars);
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});await rests(['stars','palace-canvas']);
  await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
  await page.emulateMedia({reducedMotion:'reduce'});await rests(['stars','palace-canvas']);
  await page.locator('#still').click();await rests(['stars','palace-canvas']);
  assert.deepEqual(errors,[]);console.log('PASS: true depth orbit and spatial sky, hover/keyboard pause, navigation cleanup, Still, reduced motion, simulated hidden state, complete-orbit viewport bounds at desktop/390/320.');console.log(`Screenshots: ${shots}`);
}finally{await browser.close();}
