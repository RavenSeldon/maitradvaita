import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin=process.env.PALACE_URL || 'http://127.0.0.1:4392';
const browser=await chromium.launch();
const shots=await mkdtemp(join(tmpdir(),'constellation-wheel-'));
const errors=[];
try {
 for(const [width,height] of [[390,844],[320,667]]) {
  const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true});
  const page=await context.newPage(); page.on('pageerror',e=>errors.push(e.message));
  const client=await context.newCDPSession(page);
  await page.goto(origin);
  for(const prefix of ['.threshold','.cosmos-intro']) {
   const root=page.locator(prefix+' .author-neon');
   if(prefix==='.cosmos-intro') { await page.keyboard.press('Escape'); await page.reload(); }
   await root.waitFor();
   await root.locator('img').evaluateAll(images=>Promise.all(images.map(i=>{if(!i.getAttribute("src")&&i.dataset.portraitSrc)i.src=i.dataset.portraitSrc;i.loading="eager";return i.decode();})));
   const wheel=root.locator('.author-wheel'), next=wheel.getByRole('button',{name:'Next constellation portrait'}), prev=wheel.getByRole('button',{name:'Previous constellation portrait'});
   const nextBounds=await next.boundingBox();
   assert(nextBounds.width>=44 && nextBounds.height>=44, 'next portrait must retain a 44px tap target');
   assert.equal(await wheel.getAttribute('data-wheel-index'),'0');
   assert.equal(await wheel.locator('.author-star[aria-hidden=false]').count(),1);
   const name=()=>wheel.locator('[data-wheel-position=active] figcaption').textContent();
   assert((await name()).includes('Raven Seldon'));
   if(prefix==='.cosmos-intro' && width===390) {
    const controls=await root.locator('.author-wheel-controls').boundingBox();
    const dock=await page.locator('.wayfinder').boundingBox();
    assert(controls.y+controls.height<=dock.y,`Carousel controls overlap mobile dock: ${JSON.stringify({controls,dock})}`);
   }
   await page.screenshot({path:join(shots,`${prefix.slice(1)}-${width}.png`)});
   for(const expected of ['Chrollo','Gojo','Eren','Golden Grin','Tanjiro','Urek','Beyond Netero','Frank Ocean','Tserri','Hisoka','Amaterasu','Benimaru','Giorno','Enel','Katarina','Death D. Kidd','Monkey D. Luffy','Kizaru','Modulo Yuji','Dabura','Kenjaku','Raven Seldon']) { await next.click(); assert((await name()).includes(expected)); }
   await prev.click(); assert((await name()).includes('Kenjaku'));
   await next.focus(); await page.keyboard.press('Home'); assert.equal(await wheel.getAttribute('data-wheel-index'),'0');
   await page.keyboard.press('ArrowRight'); assert.equal(await wheel.getAttribute('data-wheel-index'),'1');
   await page.keyboard.press('End'); assert.equal(await wheel.getAttribute('data-wheel-index'),'21');
   await page.keyboard.press('Home');
   const track=wheel.locator('.author-constellation-cast'); await track.scrollIntoViewIfNeeded();
   const b=await track.boundingBox(), y=b.y+90;
   // Real browser touch input exercises pointer capture, gesture cancellation and pan-y.
   await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width*.78,y}]});
   await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b.x+b.width*.52,y:y+2}]});
   await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b.x+b.width*.22,y:y+3}]});
   assert(await wheel.evaluate(e=>Number(e.dataset.wheelPosition)>0 && !Number.isInteger(Number(e.dataset.wheelPosition))), 'the wheel follows the finger before release');
   await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   assert.equal(await wheel.getAttribute('data-wheel-index'),'1','horizontal swipe advances');
   await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width*.5,y}]});
   await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b.x+b.width*.5,y:y-90}]});
   await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   assert.equal(await wheel.getAttribute('data-wheel-index'),'1','vertical page scrolling must not turn the wheel');
   // Turn the dial through 60 degrees with actual touch input. The wheel follows the arc.
   // The taller page can still be coasting from the preceding vertical swipe.
   // Wait on the actual dial rectangle, including every scrollable ancestor.
   const dial=wheel.locator('[data-wheel-dial]');
   const settleDial=()=>dial.evaluate(e=>new Promise((resolve,reject)=>{
    let last=e.getBoundingClientRect().y,stable=performance.now();const started=stable;
    function sample(now){const y=e.getBoundingClientRect().y;if(Math.abs(y-last)>.1)stable=now;last=y;
     if(now-stable>250)return resolve();if(now-started>5000)return reject(new Error('dial did not settle'));
     requestAnimationFrame(sample);
    }requestAnimationFrame(sample);
   }));
   await settleDial();await dial.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await settleDial();
   const d=await dial.boundingBox(), cx=d.x+d.width/2, cy=d.y+d.height/2, radius=17;
   assert(await dial.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2+17,r.y+r.height/2));}),'twist target is unobscured');
   await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx+radius,y:cy}]});
   for(const angle of [10,20,30,40,50,60]) await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+radius*Math.cos(angle*Math.PI/180),y:cy+radius*Math.sin(angle*Math.PI/180)}]});
   assert(Number(await wheel.getAttribute('data-wheel-position'))>3, 'twist updates the orbit before release');
   await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   assert.equal(await wheel.getAttribute('data-wheel-index'),'5','one-sixth turn advances four of twenty-two portraits');
   assert.equal(await dial.getAttribute('aria-valuenow'),'6');
   // Canceled gestures settle back, rather than committing a half-finished move.
   await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx+radius,y:cy}]});
   await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx,y:cy+radius}]});
   await client.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
   assert.equal(await wheel.getAttribute('data-wheel-index'),'5');
   await page.setViewportSize({width:1440,height:1000});
   await next.focus(); await page.keyboard.press('Home');
   assert.equal(await next.isVisible(),true);
   assert.equal(await wheel.locator('.author-star').count(),22);
   await track.scrollIntoViewIfNeeded();
   const desktop=await track.boundingBox(), mx=desktop.x+desktop.width*.64, my=desktop.y+100;
   await page.mouse.move(mx,my); await page.mouse.down();
   await page.mouse.move(mx-desktop.width*.14,my+2,{steps:8});
   assert(Number(await wheel.getAttribute('data-wheel-position'))>.5, 'desktop portrait follows mouse before release');
   await page.mouse.up();
   assert.equal(await wheel.getAttribute('data-wheel-index'),'1');
   await page.screenshot({path:join(shots,`${prefix.slice(1)}-desktop-drag.png`)});
   await page.setViewportSize({width,height});
   assert.equal(await wheel.getAttribute('data-wheel-index'),'1');
   await page.emulateMedia({reducedMotion:'reduce'});
   assert.equal(await wheel.locator('[data-wheel-position=active]').evaluate(e=>getComputedStyle(e).transitionDuration),'0s');
   await next.click(); assert.equal(await wheel.getAttribute('data-wheel-index'),'2');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  // Re-entering home must install exactly one live controller.
  for(let i=0;i<2;i++) {
   await page.goto(origin+'/#/reading'); await page.locator('.archive-page').waitFor();
   assert.equal(await page.locator('.author-wheel').count(),0);
   await page.goto(origin+'/#/'); await page.locator('.author-wheel.wheel-ready').waitFor();
   await page.getByRole('button',{name:'Next constellation portrait'}).click();
   assert.equal(await page.locator('.author-wheel').getAttribute('data-wheel-index'),'1');
  }
  await context.close();
 }
 assert.deepEqual(errors,[]);
 console.log(`PASS: all twenty-two portraits, continuous desktop dragging, touch twist, cancellation, cyclic buttons, keyboard, touch swipe, vertical scroll, responsive restoration, reduced motion and route re-entry; ${shots}`);
} finally { await browser.close(); }
