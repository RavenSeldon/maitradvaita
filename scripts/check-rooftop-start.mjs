import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4393',out=process.env.START_REVIEW_DIR||'/private/tmp/rooftop-start';await mkdir(out,{recursive:true});
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();try{
  const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'/xi/3d/');await p.locator('#begin:not([disabled])').waitFor();await p.evaluate(()=>document.fonts.ready);
  assert.match(await p.locator('.title-sub').textContent(),/Raven Seldon.*Red hair, violet eyes/);assert.doesNotMatch(await p.locator('.title-sub').textContent(),/locs|locks/i);
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
   await p.setViewportSize({width,height});await p.locator('#title-name').scrollIntoViewIfNeeded();
   const box=await p.locator('#title-name').evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);const glyph=r.getBoundingClientRect(),panel=el.closest('.title-inner').getBoundingClientRect();return {left:glyph.left,right:glyph.right,top:glyph.top,bottom:glyph.bottom,panelLeft:panel.left,panelRight:panel.right};});
   assert(box.left>=box.panelLeft&&box.right<=box.panelRight,`${name} ${width}: complete title stays in its panel: ${JSON.stringify(box)}`);
   assert(box.top>=0&&box.bottom<=height);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   for(const button of await p.locator('#begin,#begin-school,#title a,.start-help summary').all()){
    await button.scrollIntoViewIfNeeded();const b=await button.boundingBox();assert(b.height>=44&&b.x>=0&&b.x+b.width<=width+1&&b.y>=0&&b.y+b.height<=height+1,`${name} ${width}: reachable start control ${await button.textContent()} ${JSON.stringify(b)}`);
   }
   await p.locator('#title .eyebrow').scrollIntoViewIfNeeded();await p.screenshot({path:`${out}/${name}-${width}-start.png`});
  }
  await p.setViewportSize({width:320,height:568});await p.locator('.start-help summary').focus();await p.keyboard.press(' ');
  assert(await p.locator('.start-help').evaluate(el=>el.open));assert(!await p.locator('body').evaluate(el=>el.classList.contains('playing')),'Reading controls must not start play');
  assert.match(await p.locator('#controls-hint').textContent(),/Left thumb/);await p.keyboard.press('Enter');assert(!await p.locator('.start-help').evaluate(el=>el.open));
  await p.locator('#begin').focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('#title').hidden);assert(await p.locator('body').evaluate(el=>el.classList.contains('playing')));assert.equal(await p.evaluate(()=>__p.me.onGround),true);
  await p.reload();await p.locator('#begin-school:not([disabled])').waitFor();await p.locator('#begin-school').focus();await p.keyboard.press(' ');assert(await p.evaluate(()=>__p.school.active));assert.equal(await p.evaluate(()=>__p.me.onGround),true);
  await p.reload();await p.locator('#begin:not([disabled])').waitFor();await p.locator('#title .rain-door').focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>window.__rain);assert.equal(await p.locator('#back').getAttribute('href'),'../3d/');assert.equal(await p.evaluate(()=>__rain.sound),false);
  assert.deepEqual(errors,[]);console.log(`PASS ${name}: complete title, current avatar copy, 320/390/844/1440 bounds, help without accidental play, native Run/School and quiet-scene keyboard navigation`);
 }finally{await browser.close();}
}
