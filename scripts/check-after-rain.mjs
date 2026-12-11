import assert from 'node:assert/strict';
const { chromium, webkit }=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4387';
const b=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const p=await b.newPage({viewport:{width:1440,height:900}}), errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(`${origin}/xi/rain/?hifi`);await p.waitForFunction(()=>window.__rain);assert.equal(await p.evaluate(()=>__rain.three),true);assert.equal(await p.evaluate(()=>__rain.sound),false);
 await p.screenshot({path:'/tmp/after-rain-arrival.png'});await p.locator('#next').focus();
 for(let i=1;i<=6;i++){await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>__rain.beat),i);if(i===3)assert.match(await p.locator('#line').textContent(),/howls/);if(i===4){await p.waitForTimeout(1700);await p.screenshot({path:'/tmp/after-rain-orca.png'});}if(i===5)assert.match(await p.locator('h1').textContent(),/Where is everybody/);}
 assert.match(await p.locator('#line').textContent(),/blink once/);assert.equal(await p.locator('#next').isVisible(),false);await p.locator('#replay').click();assert.equal(await p.evaluate(()=>__rain.beat),0);
 await p.locator('#sound').click();assert.equal(await p.evaluate(()=>__rain.sound),true);await p.locator('#next').click();await p.locator('#sound').click();assert.equal(await p.evaluate(()=>__rain.sound),false);
 await p.locator('#pause').click();const t=await p.evaluate(()=>__rain.elapsed);await p.waitForTimeout(120);assert.equal(await p.evaluate(()=>__rain.elapsed),t);assert.equal(await p.evaluate(()=>__rain.moving),false);
 assert.deepEqual(errors,[]);await p.close();
 const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),phone=await c.newPage();phone.on('pageerror',e=>errors.push(e.message));await phone.goto(`${origin}/xi/rain/`);await phone.waitForFunction(()=>window.__rain);assert.equal(await phone.evaluate(()=>__rain.moving),false);
 for(let i=0;i<4;i++)await phone.locator('#next').tap();await phone.screenshot({path:'/tmp/after-rain-phone.png'});assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await phone.setViewportSize({width:320,height:640});assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await phone.locator('#next').tap();await phone.locator('#next').tap();await phone.locator('#replay').tap();await c.close();
 const no=await b.newPage({viewport:{width:390,height:844}});await no.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...args){return k.includes('webgl')?null:get.call(this,k,...args);};});await no.goto(`${origin}/xi/rain/?from=street`);await no.waitForFunction(()=>window.__rain);assert.equal(await no.evaluate(()=>__rain.three),false);for(let i=0;i<6;i++)await no.locator('#next').click();assert.equal(await no.evaluate(()=>__rain.beat),6);assert.equal(await no.locator('#back').getAttribute('href'),'../');await no.close();assert.deepEqual(errors,[]);
 console.log('After the Rain: desktop keyboard sequence, optional sound, stillness, phone/reduced-motion, 320px layout and no-WebGL telling pass.');
} finally { await b.close(); }
const safari=await webkit.launch({headless:true});try{const p=await safari.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(`${origin}/xi/rain/`);await p.waitForFunction(()=>window.__rain);for(let i=0;i<6;i++)await p.locator('#next').click();assert.equal(await p.evaluate(()=>__rain.beat),6);assert.deepEqual(errors,[]);console.log('WebKit scene and complete telling pass.');}finally{await safari.close();}
