import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4393';
const out=process.env.EXPLORE_REVIEW_DIR||'/private/tmp/city-explore';await mkdir(out,{recursive:true});
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'/xi/3d/');await p.locator('#begin').tap();await p.locator('#btn-pause').tap();await p.waitForFunction(()=>document.querySelector('#title').hidden);
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
   await p.setViewportSize({width,height});
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   for(const door of await p.locator('.city-explore .city-door').all()){
    await door.scrollIntoViewIfNeeded();const box=await door.boundingBox();assert(box.height>=44&&box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=height+1,`${name} ${width}: door bounds`);
   }
   await p.locator('#resume').scrollIntoViewIfNeeded();await p.screenshot({path:`${out}/${name}-${width}-explore.png`});
   const help=p.locator('.city-help'),summary=help.locator('summary');
   await summary.click();assert(await help.locator('.city-control-guide').isVisible());
   assert.match(await help.innerText(),/Drag on the left side/);assert.match(await help.innerText(),/Keyboard/);
   const beforeRead=await p.evaluate(()=>({x:__p.me.x,y:__p.me.y,z:__p.me.z,ase:__p.ase}));
   for(const heading of ['#touch-guide-title','#keyboard-guide-title']){
    await p.locator(heading).locator('..').evaluate(el=>el.scrollIntoView({block:'start'}));
    const card=p.locator(heading).locator('..');const box=await card.boundingBox();
    assert(box.x>=0&&box.x+box.width<=width+1);assert.equal(await card.evaluate(el=>el.scrollWidth>el.clientWidth),false);
    if(heading==='#touch-guide-title')await p.screenshot({path:`${out}/${name}-${width}-guide.png`});
   }
   assert.deepEqual(await p.evaluate(()=>({x:__p.me.x,y:__p.me.y,z:__p.me.z,ase:__p.ase})),beforeRead,'reading help keeps the city paused');
   await summary.focus();await p.keyboard.press('Space');assert.equal(await help.evaluate(el=>el.open),false);
  }
  await p.setViewportSize({width:390,height:844});
  for(let i=0;i<24;i++){await p.keyboard.press(i<12?'Tab':'Shift+Tab');assert(await p.locator('#pause').evaluate(el=>el.contains(document.activeElement)));}
  const initial=await p.evaluate(()=>({x:__p.me.x,z:__p.me.z,ase:__p.ase}));
  for(const key of ['w','q','f'])await p.keyboard.press(key);assert.deepEqual(await p.evaluate(()=>({x:__p.me.x,z:__p.me.z,ase:__p.ase})),initial);
  await p.locator('#pause-school').focus();await p.keyboard.press(' ');
  assert(!await p.locator('#pause').isVisible());assert(await p.evaluate(()=>__p.school.active));
  assert.equal(await p.evaluate(()=>__p.me.vy),0,'Space on the practice door does not jump');
  assert(await p.locator('#step-school-title').evaluate(el=>el===document.activeElement));
  assert.deepEqual(await p.evaluate(()=>({x:__p.me.x,z:__p.me.z,ase:__p.ase})),initial,'Starting a lesson does not teleport or spend aura');
  await p.evaluate(()=>__p.me.yaw=__p.me.face=Math.PI);await p.locator('#btn-step').tap();await p.waitForFunction(()=>__p.school.state.lesson===1);
  await p.locator('#btn-pause').tap();const lesson=await p.evaluate(()=>__p.school.state);
  assert.match(await p.locator('#pause-school strong').textContent(),/Continue/);
  await p.locator('#pause-school').tap();assert.deepEqual(await p.evaluate(()=>__p.school.state),lesson,'Continue preserves lesson progress');
  // Existing encounter ownership is respected; this door never cancels a duel.
  await p.evaluate(()=>{__p.school.stop();__p.duel.start();__p.togglePause(true);});
  assert(await p.locator('#pause-school').isDisabled());assert.match(await p.locator('#pause-school-note').textContent(),/current encounter/);
  await p.evaluate(()=>{__p.duel.stop();__p.togglePause(false);__p.togglePause(true);});assert(!await p.locator('#pause-school').isDisabled());
  // City voices remains reachable after the exploration shelf was added.
  await p.locator('#city-voices summary').click();assert(await p.locator('#city-voices').evaluate(el=>el.open));
  await p.locator('.city-help summary').click();assert(await p.locator('.city-help .fine').isVisible());
  await p.locator('#pause .rain-door').click();await p.waitForFunction(()=>window.__rain);
  assert.equal(await p.locator('#back').getAttribute('href'),'../3d/');await p.locator('#back').click();await p.waitForURL(origin+'/xi/3d/');
  await p.locator('#begin').tap();await p.locator('#btn-pause').tap();
  await p.locator('.city-explore a[href="../../#/node/motif-stillpoint-dojo"]').click();await p.locator('[data-dojo-begin]').waitFor();
  assert.deepEqual(errors,[]);console.log(`PASS ${name}: four viewport layouts, focus trap/input isolation, keyboard/touch practice and preserved progress, encounter guard, history/help, actual lagoon return and Dojo door`);
 }finally{await browser.close();}
}
