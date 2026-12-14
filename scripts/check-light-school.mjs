import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4392';
const shots='/private/tmp/light-school-review';await mkdir(shots,{recursive:true});
const errors=[];
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();
 try{
  for(const [width,height] of (process.env.LIGHT_SCHOOL_QUICK?(name==='chromium'?[[390,844]]:[[320,568]]):[[1440,900],[390,844],[320,568]])){
   const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,isMobile:width<500,reducedMotion:width===320?'reduce':'no-preference'});
   page.setDefaultTimeout(15000);page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
   console.log('START',name,width);await page.goto(origin+'/xi/3d/');await page.locator('#begin-school').click();
   await page.locator('[data-course=light]').click();
   await page.waitForFunction(()=>__p.school.state.course==='light');
   await page.waitForFunction(()=>document.querySelector('.step-school-light-status').textContent.includes('/ 65'));
   const meter=page.locator('.step-school-meter meter'),toggle=page.locator('.step-school-toggle');
   assert.equal(await meter.getAttribute('max'),'65');assert.equal(await meter.getAttribute('aria-label'),'Àṣẹ · blue + red');
   const full=await page.locator('.step-school').boundingBox();await toggle.click();
   assert.equal(await toggle.getAttribute('aria-expanded'),'false');
   const compact=await page.locator('.step-school').boundingBox();assert(compact.height<full.height-60,'focus view opens room for the street');
   assert(await page.locator('.step-school-light-status').isVisible());assert(await meter.isVisible());
   await page.screenshot({path:`${shots}/${name}-${width}-compact.png`});await toggle.click();
   assert.equal(await toggle.getAttribute('aria-expanded'),'true');
   const save=await page.evaluate(()=>{const {ase,...s}=JSON.parse(localStorage.getItem('xi.ilu.save.v1')||'{}');return s;});
   assert.equal(await page.locator('.step-school-progress i').count(),2);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   const panel=await page.locator('.step-school').boundingBox(),red=await page.locator('#btn-red').boundingBox();
   assert(panel.y>=0&&panel.y+panel.height<=height,'panel fits');
   assert(panel.y+panel.height<=red.y||panel.x+panel.width<=red.x,'coach does not cover light control');
   await page.screenshot({path:`${shots}/${name}-${width}-lesson.png`});console.log('READY TO AIM',name,width);
   // Place the test player in front of an existing lantern; abilities and lesson
   // progression still run through the real keyboard/touch controls and simulation.
   await page.evaluate(()=>{
    const l=__p.lanterns[0];__p.me.x=l.mesh.position.x;__p.me.z=l.mesh.position.z+10;__p.me.y=0;
    __p.me.vx=__p.me.vz=__p.me.vy=0;__p.me.onGround=true;__p.me.yaw=__p.me.face=Math.PI;__p.ase=100;
   });
   await page.waitForFunction(()=>document.querySelector('.step-school-light-status').textContent.includes('BLUE READY'),null,{timeout:15000}).catch(async e=>{console.log(await page.evaluate(()=>({status:document.querySelector('.step-school-light-status').textContent,me:__p.me,still:__p.stillFor,ase:__p.ase,school:__p.school.state})));throw e;});console.log('BLUE READY',name,width);
   await page.waitForFunction(()=>document.querySelector('.step-school-meter').dataset.phase==='ready');
   assert.equal(await meter.evaluate(m=>m.value),1);
   assert.equal(await page.evaluate(()=>__p.lanterns.filter(l=>l.mesh.name==='practice-light-crystal').length),3);
   const pressLight=()=>width<500?page.locator('#btn-red').tap():page.keyboard.press('r');
   await pressLight();await page.waitForFunction(()=>__p.school.state.lesson===1&&__p.notTwoReady,null,{timeout:15000});console.log('LANDED',name,width);
   await page.waitForFunction(()=>document.querySelector('.step-school-meter').dataset.phase==='answer');
   const remaining=await page.evaluate(()=>{const value=document.querySelector('.step-school-meter meter').value;document.querySelector('#btn-pause').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1,pointerType:'touch'}));return value;});assert(remaining>0&&remaining<=.8);
   const frozen=await meter.evaluate(m=>m.value);
   await page.waitForTimeout(120);assert.equal(await meter.evaluate(m=>m.value),frozen,'lesson timer freezes with the simulation');
   // Resume and answer in one browser task: automation round trips must not
   // consume the deliberately short 0.8-second gameplay window on software GL.
   await page.evaluate(()=>{document.querySelector('#resume').click();document.querySelector('#btn-red').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1,pointerType:'touch'}));});
   await page.waitForFunction(()=>__p.school.state.finished,null,{timeout:15000});console.log('FUSED',name,width);
   assert.equal(await page.evaluate(()=>__p.ase),35,'normal 25 + 40 costs remain');
   assert.match(await page.locator('.step-school-feedback').textContent(),/violet line/);
   assert.equal(await page.locator('.step-school-meter').isVisible(),false);
   const after=await page.evaluate(()=>{const {ase,...s}=JSON.parse(localStorage.getItem('xi.ilu.save.v1')||'{}');return s;});
   assert.deepEqual(after,save,'no lesson completion reward or collection save mutation');
   await page.screenshot({path:`${shots}/${name}-${width}-complete.png`});
   await page.locator('.step-school-again').click();
   assert.equal(await page.evaluate(()=>__p.school.state.course),'light');assert.equal(await page.evaluate(()=>__p.school.state.lesson),0);
   await page.locator('#btn-pause').click();assert.equal(await page.locator('.step-school').isVisible(),false);
   await page.locator('#resume').click();assert(await page.locator('.step-school').isVisible());
   await page.locator('[data-course=step]').click();assert.equal(await page.locator('.step-school-progress i').count(),3);
   await page.locator('.step-school-leave').click();assert.equal(await page.evaluate(()=>__p.school.active),false);
   console.log(`PASS ${name} ${width}x${height}: charge guidance, real blue pull + fusion, costs, saves, retry, pause, course switch and layout`);
   await page.close();
  }
 }finally{await browser.close();}
}
assert.deepEqual(errors,[]);console.log(`Screenshots: ${shots}`);
