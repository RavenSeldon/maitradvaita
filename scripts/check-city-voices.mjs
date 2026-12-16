import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4393';
const out=process.env.VOICES_REVIEW_DIR||'/private/tmp/city-voices';
await mkdir(out,{recursive:true});
const arrival='Raven, on the Long Street. The roofs are low in the market and high at the heart. Jump twice to step on the sky.';
const long='A complete line with emphasis. '+ 'There is time to read every word. '.repeat(18);
const overlaps=(a,b)=>Math.min(a.x+a.width,b.x+b.width)>Math.max(a.x,b.x)+1&&Math.min(a.y+a.height,b.y+b.height)>Math.max(a.y,b.y)+1;
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();
 try{
  const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.route('**/3d/persephone.js',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:(await response.text())+'\nwindow.__voiceReview={say,points:()=>["head","chest","left shoulder","right shoulder"].map(name=>{const v=hero.root.getObjectByName(name).getWorldPosition(new THREE.Vector3()).project(camera);return {x:(v.x+1)*innerWidth/2-8,y:(1-v.y)*innerHeight/2-8,width:16,height:16};})};'});
  });
  await p.goto(origin+'/xi/3d/');await p.locator('#begin').tap();await p.waitForFunction(()=>window.__voiceReview);
  await p.waitForTimeout(1100);
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
   await p.setViewportSize({width,height});
   await p.evaluate(text=>__voiceReview.say('Avalokiteśvara','#51dbea',text,60000),arrival);
   await p.waitForTimeout(150);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${name} ${width}: overflow`);
   const box=await p.locator('#toast').boundingBox(),read=await p.locator('.city-caption-read').boundingBox();
   assert(box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1,`${name} ${width}: caption bounds ${JSON.stringify(box)}`);
   assert.equal(await p.locator('.city-caption > span').textContent(),arrival,'The compact caption retains the full accessible text');
   if(width<=640)assert(box.height<=110,'phone caption stays within two lines plus reading control');
   assert(read.height>=44,`${name} ${width}: Read target`);
   for(const selector of ['#btn-pause','#btn-duel','#btn-dance','#btn-city-tools','.aura-arts','.hud-buttons']){const control=await p.locator(selector).boundingBox();if(control)assert(!overlaps(box,control),`${name} ${width}: caption overlaps ${selector}`);}
   if(width<1000){
    assert.equal(await p.locator('.trial-door').evaluate(el=>getComputedStyle(el).visibility),'hidden');
    for(const point of await p.evaluate(()=>__voiceReview.points()))assert(!overlaps(box,point),`${name} ${width}: caption covers Raven ${JSON.stringify({box,point})}`);
   }
   await p.screenshot({path:`${out}/${name}-${width}-caption.png`});
   console.log(`PASS ${name} ${width}x${height}: caption, hero and control clearance`);
  }
  await p.setViewportSize({width:320,height:568});
  await p.evaluate(text=>__voiceReview.say('A complete line','#f1d6e6','<b>'+text+'</b>',60000),long);
  await p.locator('.city-caption-read').focus();
  const before=await p.evaluate(()=>({x:__p.me.x,y:__p.me.y,z:__p.me.z,ase:__p.ase}));
  await p.keyboard.press(' ');
  assert(await p.locator('#pause').isVisible());
  assert(await p.locator('#city-voices').evaluate(el=>el.open&&el.querySelector('summary')===document.activeElement));
  assert.equal(await p.locator('#city-voices li').first().locator('p').textContent(),long);
  for(const key of ['w','q','f','j',' '])await p.keyboard.press(key);
  assert.deepEqual(await p.evaluate(()=>({x:__p.me.x,y:__p.me.y,z:__p.me.z,ase:__p.ase})),before,'Reading must not change play');
  // Space closes the disclosure natively; reopen for inspection and traverse the modal.
  await p.locator('#city-voices').evaluate(el=>el.open=true);
  for(let i=0;i<12;i++){await p.keyboard.press(i<6?'Tab':'Shift+Tab');assert(await p.locator('#pause').evaluate(el=>el.contains(document.activeElement)));}
  await p.locator('#city-voices summary').focus();
  await p.screenshot({path:`${out}/${name}-full-message.png`});
  await p.keyboard.press('Escape');
  assert(!await p.locator('#pause').isVisible());
  assert(await p.locator('#btn-pause').evaluate(el=>el===document.activeElement),'Expired Read restores focus to Pause');
  assert.equal(await p.locator('.trial-door').evaluate(el=>getComputedStyle(el).visibility),'visible');
  await p.evaluate(()=>__p.togglePause(true));
  await p.evaluate(()=>{__voiceReview.say('Old','#fff','Replaced',100);__voiceReview.say('New','#fff','Still here',900);});
  await p.waitForTimeout(250);assert(await p.locator('#toast').evaluate(el=>el.classList.contains('on')),'Old timeout cannot hide new line');
  await p.waitForFunction(()=>!document.querySelector('#toast').classList.contains('on'));
  assert.equal(await p.locator('.trial-door').evaluate(el=>getComputedStyle(el).visibility),'visible');
  await p.locator('#resume').tap();
  await p.evaluate(()=>{for(let n=0;n<22;n++)__voiceReview.say('City','#fff',`Line ${n}`,60000);});
  await p.locator('.city-caption-read').tap();assert(await p.locator('#pause').isVisible(),'Touch Read pauses');
  assert.equal(await p.locator('#city-voices li').count(),20);
  assert.equal(await p.locator('#city-voices li').first().locator('p').textContent(),'Line 21');
  assert.equal(await p.locator('#city-voices li').last().locator('p').textContent(),'Line 2');
  await p.reload();await p.waitForFunction(()=>window.__voiceReview);assert.equal(await p.locator('#city-voices li').count(),0,'History is session-only');
  assert.deepEqual(errors,[]);
  console.log(`PASS ${name}: full text, touch/Space pause, input isolation, focus trap/return, timer replacement, 20-line session history`);
 }finally{await browser.close();}
}
