// Offline fixture: exercise real rendered modules and input events, using only dist/.
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const dist=resolve('dist'),shots=resolve(process.env.DOJO_SHOTS||'/tmp/dojo-interior-polish');await mkdir(shots,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
for(const [name,engine] of Object.entries({chromium,webkit})){
 if(process.env.DOJO_BROWSER&&process.env.DOJO_BROWSER!==name)continue;
 const browser=await engine.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},timezoneId:'America/Vancouver',reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{localStorage.setItem('palace-welcomed-v1','yes');localStorage.setItem('palace-dojo-calm-v1','yes');window.polishDraws=0;});
  await page.route('https://palace.test/**',async route=>{
   const path=new URL(route.request().url()).pathname,file=resolve(dist,'.'+(path.endsWith('/')?path+'index.html':path));
   if(!file.startsWith(dist+'/'))return route.abort();
   try{
    let body=await readFile(file);
    if(path.endsWith('/src/app/dojo.js'))body=body.toString().replace('  select();\n  if(new URLSearchParams',`  window.polishState=()=>({queued:combatInput.queuedAction,guard:s.player.guard,phase:s.phase});
      window.primeDodge=()=>{s.player.dodge=.08;s.player.cooldown=.24;s.player.exposed=0;s.player.guard=false;s.player.guardCooldown=0;};
      window.primeStrike=()=>{s.player.dodge=s.player.cooldown=s.player.slash=s.player.exposed=0;s.player.breath=90;s.player.guard=false;s.enemy.x=s.player.x+75;s.enemy.y=s.player.y;s.enemy.hp=Math.max(2,s.enemy.hp);};
      select();\n  if(new URLSearchParams`);
    if(path.endsWith('/src/app/dojo-three.js'))body=body.toString().replace('renderer.render(scene,camera);',`renderer.render(scene,camera);window.polishDraws++;window.polishMarks=contactMarks.filter(mark=>mark.visible).length;`);
    await route.fulfill({status:200,contentType:mime[extname(file)]||'application/octet-stream',body});
   }catch{await route.fulfill({status:404,body:'Not found'});}
  });
  await page.goto('https://palace.test/#/');await page.locator('[data-nenoclock]').first().waitFor();assert.equal(await page.locator('[data-clock-offset]').count(),0);
  await page.goto('https://palace.test/#/reading');const clock=page.locator('.nenoclock-interior');await clock.waitFor();await clock.scrollIntoViewIfNeeded();
  assert.equal(await clock.locator('[data-clock-offset]').count(),3);
  await page.waitForFunction(()=>[...document.querySelectorAll('[data-clock-offset]')].every(el=>el.textContent.startsWith('UTC')));
  const offsets=await clock.locator('[data-clock-offset]').allTextContents();assert.match(offsets[0],/^UTC[−-]0[78]:00$/);assert.deepEqual(offsets.slice(1),['UTC+01:00','UTC']);
  const instant=await clock.locator('time').first().getAttribute('datetime');await page.waitForFunction(before=>document.querySelector('.nenoclock-interior time').dateTime!==before,instant);
  assert(await clock.evaluate(el=>new Set([...el.querySelectorAll('time')].map(t=>t.dateTime)).size===1));
  for(const width of [320,390,1280]){await page.setViewportSize({width,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await clock.screenshot({path:resolve(shots,`${name}-clock-${width}.png`)});}
  await page.setViewportSize({width:390,height:844});await page.goto('https://palace.test/#/node/motif-stillpoint-dojo');await page.locator('.dojo-stage[data-renderer="3d"]').waitFor();
  await page.locator('[data-dojo-begin]').click();await page.locator('.dojo-stage').focus();
  const released=await page.evaluate(()=>{primeDodge();const stage=document.querySelector('.dojo-stage');stage.dispatchEvent(new KeyboardEvent('keydown',{key:'k',bubbles:true}));const queued=polishState().queued;window.dispatchEvent(new KeyboardEvent('keyup',{key:'k'}));return {queued,after:polishState()};});
  assert.equal(released.queued,'guard');assert.equal(released.after.queued,null);assert.equal(released.after.guard,false);
  const held=await page.evaluate(()=>{primeDodge();document.querySelector('.dojo-stage').dispatchEvent(new KeyboardEvent('keydown',{key:'k',bubbles:true}));return polishState();});assert.equal(held.queued,'guard');
  await page.waitForFunction(()=>polishState().guard===true&&polishState().queued===null);await page.keyboard.up('k');
  const contact=await page.evaluate(()=>{primeStrike();const before=polishDraws;document.querySelector('.dojo-stage').dispatchEvent(new KeyboardEvent('keydown',{key:'j',bubbles:true}));return {draws:polishDraws-before,marks:polishMarks};});
  assert.equal(contact.draws,1,'one immediate render per accepted live input');assert(contact.marks>=1,'confirmed strike supplies a localized contact mark');
  await page.locator('.dojo-stage').screenshot({path:resolve(shots,`${name}-dojo-390.png`)});
  assert.deepEqual(errors,[]);console.log(`PASS ${name}: interior-only synchronized offsets, narrow layout, released/held guard buffer and actual contact render`);
 }finally{await browser.close();}
}
