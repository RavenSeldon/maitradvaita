import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_URL||'http://127.0.0.1:4392';
await mkdir('/private/tmp/portrait-swipe-review',{recursive:true});
for(const[name,engine]of Object.entries({chromium,webkit})){
 const browser=await engine.launch();try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));await page.goto(origin);
  const wheel=page.locator('.cosmos-intro .author-wheel');await wheel.locator('[data-portrait-enlarge]').click();
  const dialog=wheel.locator('dialog'),art=dialog.locator('.portrait-focus-art');
  const current=()=>wheel.getAttribute('data-wheel-index');
  const bounds=await art.boundingBox(),y=bounds.y+bounds.height*.5,left=bounds.x+bounds.width*.2,right=bounds.x+bounds.width*.8;
  const drag=async(x1,y1,x2,y2)=>{await page.mouse.move(x1,y1);await page.mouse.down();await page.mouse.move(x2,y2,{steps:6});await page.mouse.up();};
  await drag(right,y,left,y+2);assert.equal(await current(),'1');
  await drag(left,y,right,y);assert.equal(await current(),'0');
  await drag(left,y,right,y);assert.equal(await current(),'21','previous wraps to Kenjaku');
  await drag(right,y,left,y);assert.equal(await current(),'0');
  await drag(right,y,right-20,y);assert.equal(await current(),'0','small movement is a tap, not a swipe');
  await drag(right,y,right-10,y+80);assert.equal(await current(),'0','vertical movement cannot change portrait');
  await page.mouse.move(right,y);await page.mouse.down();await page.mouse.move(left,y,{steps:5});
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await page.mouse.up();assert.equal(await current(),'0');
  await drag(right,y,left,y);assert.equal(await current(),'1','blur cleanup permits the next swipe');
  await page.keyboard.press('Home');
  if(name==='chromium'){
   const c=await page.context().newCDPSession(page);
   const touch=async(type,points)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:points});
   await touch('touchStart',[{x:right,y}]);await touch('touchMove',[{x:(left+right)/2,y}]);await touch('touchMove',[{x:left,y}]);await touch('touchEnd',[]);assert.equal(await current(),'1','real mobile touch advances once');
   await touch('touchStart',[{x:right,y}]);await touch('touchMove',[{x:right,y:y+70}]);await touch('touchEnd',[]);assert.equal(await current(),'1','native vertical pan does not navigate');
   await touch('touchStart',[{x:right,y}]);await touch('touchMove',[{x:left,y}]);await touch('touchCancel',[]);assert.equal(await current(),'1','cancel never commits');
   await touch('touchStart',[{x:right,y,id:0}]);await touch('touchStart',[{x:right,y,id:0},{x:left,y,id:1}]);await touch('touchMove',[{x:right-60,y,id:0},{x:left+30,y,id:1}]);await touch('touchEnd',[]);assert.equal(await current(),'1','pinch/multitouch must not turn a portrait');
   await touch('touchStart',[{x:right,y}]);await touch('touchMove',[{x:left,y}]);await touch('touchEnd',[]);assert.equal(await current(),'2','multitouch cleanup permits the next swipe');
  }
  await page.emulateMedia({reducedMotion:'reduce'});await page.mouse.move(right,y);await page.mouse.down();await page.mouse.move(left,y,{steps:6});
  assert.equal(await art.locator('img').evaluate(i=>getComputedStyle(i).translate),'none','reduced motion disables drag displacement');await page.mouse.up();
  await dialog.getByRole('button',{name:'View Hisoka portrait',exact:true}).click();await art.locator('img').evaluate(i=>i.decode());
  await page.screenshot({path:`/private/tmp/portrait-swipe-review/${name}-hisoka.png`});
  await page.keyboard.press('Escape');assert(await wheel.locator('[data-portrait-enlarge]').evaluate(e=>e===document.activeElement));
  await page.goto(origin+'/#/reading');await page.locator('.archive-page').waitFor();await page.goto(origin+'/#/');await wheel.locator('[data-portrait-enlarge]').click();
  const r=await art.boundingBox();await drag(r.x+r.width*.8,r.y+r.height*.5,r.x+r.width*.2,r.y+r.height*.5);assert.equal(await current(),'1','route re-entry installs one gesture handler');
  assert.deepEqual(errors,[]);console.log(`PASS ${name}: drag, wrap, tap threshold, vertical intent, interruption, reduced motion, focus and re-entry${name==='chromium'?', real touch/cancel/multitouch':''}`);
 }finally{await browser.close();}
}
