import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4393',out=process.env.STITCH_REVIEW_DIR||'/private/tmp/stitch-greeting';await mkdir(out,{recursive:true});
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/rain/cast.js',async route=>{const response=await route.fetch();const body=(await response.text()).replace('  return {dog,orca,texture,update(',"  window.__stitchPose=()=>({head:neck.rotation.toArray(),tail:tail.rotation.toArray()});\n  return {dog,orca,texture,update(");await route.fulfill({response,body});});
  await p.goto(origin+'/xi/rain/');await p.waitForFunction(()=>window.__rain&&window.__stitchPose);assert(await p.evaluate(()=>__rain.three));
  await p.locator('#pause').tap();const before=await p.evaluate(()=>__stitchPose()),elapsed=await p.evaluate(()=>__rain.elapsed);
  await p.locator('#hello').tap();const hello=await p.evaluate(()=>__stitchPose());assert.notDeepEqual(hello,before);assert.equal(hello.head[2],.13);
  for(let i=0;i<5;i++)await p.locator('#hello').tap();await p.waitForTimeout(150);
  assert.deepEqual(await p.evaluate(()=>__stitchPose()),hello);assert.equal(await p.evaluate(()=>__rain.elapsed),elapsed);assert.equal(await p.evaluate(()=>__rain.moving),false);assert.equal(await p.evaluate(()=>__rain.sound),false);assert.equal(await p.evaluate(()=>__rain.beat),0);
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
   await p.setViewportSize({width,height});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   for(const control of await p.locator('#hello,#next,#pause,#back,#sound').all()){await control.scrollIntoViewIfNeeded();const b=await control.boundingBox();assert(b.height>=44&&b.x>=0&&b.x+b.width<=width+1&&b.y>=0&&b.y+b.height<=height+1);}
   await p.locator('#hello').scrollIntoViewIfNeeded();await p.screenshot({path:`${out}/${name}-${width}-hello.png`,fullPage:true});
  }
  await p.setViewportSize({width:390,height:844});await p.locator('#pause').tap();await p.locator('#hello').focus();await p.keyboard.press('Enter');
  await p.waitForFunction(()=>window.__stitchPose().head[2]>0);await p.waitForFunction(()=>window.__stitchPose().head[2]===0,null,{timeout:10000});
  assert.equal(await p.evaluate(()=>__rain.beat),0);assert.equal(await p.evaluate(()=>__rain.sound),false);
  for(let i=1;i<=6;i++){await p.locator('#next').tap();assert.equal(await p.locator('#hello-note').textContent(),'');assert.equal(await p.locator('#hello').isVisible(),i<=2);}
  assert.match(await p.locator('#line').textContent(),/sky stays silent/);await p.locator('#replay').tap();assert(await p.locator('#hello').isVisible());assert.equal(await p.locator('#hello-note').textContent(),'');
  await p.close();
  const reduced=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});reduced.on('pageerror',e=>errors.push(e.message));await reduced.goto(origin+'/xi/rain/');await reduced.waitForFunction(()=>window.__rain);await reduced.locator('#hello').tap();assert.equal(await reduced.evaluate(()=>__rain.moving),false);assert.equal(await reduced.evaluate(()=>__rain.sound),false);assert.match(await reduced.locator('#hello-note').textContent(),/perks up/);await reduced.close();
  const fallback=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});fallback.on('pageerror',e=>errors.push(e.message));
  await fallback.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...args){return kind.includes('webgl')?null:get.call(this,kind,...args);};});
  await fallback.goto(origin+'/xi/rain/?from=street');await fallback.waitForFunction(()=>window.__rain);assert.equal(await fallback.evaluate(()=>__rain.three),false);
  const plain=await fallback.locator('#fallback-art').evaluate(el=>el.toDataURL());await fallback.locator('#hello').tap();assert.notEqual(await fallback.locator('#fallback-art').evaluate(el=>el.toDataURL()),plain);
  const notice=await fallback.locator('#fallback').boundingBox(),greeting=await fallback.locator('.stitch-hello').boundingBox();
  assert(notice.y>=greeting.y+greeting.height||notice.x+notice.width<=greeting.x||greeting.x+greeting.width<=notice.x,'Fallback notice stays clear of greeting controls');
  assert.equal(await fallback.locator('#back').getAttribute('href'),'../');await fallback.screenshot({path:`${out}/${name}-fallback.png`,fullPage:true});await fallback.close();
  assert.deepEqual(errors,[]);console.log(`PASS ${name}: actual dog pose, bounded repeat/expiry, keyboard/touch hello, quiet/reduced motion, no sound or story advance, four layouts, ending/replay and illustrated fallback`);
 }finally{await browser.close();}
}
