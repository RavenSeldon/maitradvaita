import assert from 'node:assert/strict';
import{mkdir}from'node:fs/promises';
const{chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_URL||'http://127.0.0.1:4392',shots='/private/tmp/portrait-loading-review';await mkdir(shots,{recursive:true});
for(const[name,engine]of Object.entries({chromium,webkit})){
 const browser=await engine.launch();try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
  let release;const gate=new Promise(r=>release=r);await page.route('**/hisoka-constellation-clean-v2.webp',async route=>{await gate;await route.continue();});
  await page.goto(origin);const wheel=page.locator('.cosmos-intro .author-wheel');await wheel.waitFor();
  await wheel.locator('.author-star img[src]').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
  assert.equal(await wheel.locator('.author-star img[src]').count(),5,'only the initial five-portrait neighborhood should load on phones');
  assert.equal(await wheel.locator('.author-star').count(),22,'all characters remain available');
  const initial=await page.evaluate(()=>{const entries=performance.getEntriesByType('resource').filter(r=>r.name.includes('/artwork/'));return{requests:entries.length,bytes:entries.reduce((sum,r)=>sum+r.encodedBodySize,0)};});
  console.log(name,'initial artwork',JSON.stringify(initial));
  assert.equal(await wheel.locator('.author-star-hisoka img').getAttribute('src'),null,'distant Hisoka must not download before browsing');
  // Hold the wheel's decode separately from the download and the full-size image.
  await wheel.locator('.author-star-hisoka img').evaluate(image=>{
   const decode=image.decode.bind(image);
   image.decode=async()=>{await decode();await new Promise(resolve=>{image.releaseDecode=resolve;});};
  });
  await wheel.locator('[data-wheel-choice]').selectOption({label:'Hisoka'});
  const selected=wheel.locator('[data-wheel-position=active]');await page.waitForFunction(()=>document.querySelector('.cosmos-intro [data-wheel-position=active]')?.dataset.portraitState==='loading');
  assert.equal(await selected.getAttribute('aria-busy'),'true');assert((await selected.textContent()).includes('Hisoka'));
  assert(await selected.evaluate(el=>{
   const cue=getComputedStyle(el,'::after');
   return cue.content.includes('Loading portrait')&&cue.opacity==='1'&&getComputedStyle(el.querySelector('img')).opacity==='0';
  }),'the mobile trace must not hide the loading cue');
  const before=await selected.boundingBox();
  await wheel.locator('[data-portrait-enlarge]').click();const pending=wheel.locator('.portrait-focus-art');
  assert.equal(await pending.getAttribute('data-portrait-state'),'loading');
  assert.equal(await pending.locator('[role=status]').textContent(),'Loading portrait…');
  release();await pending.locator('img').evaluate(i=>i.decode());
  await page.waitForFunction(()=>document.querySelector('.cosmos-intro .portrait-focus-art')?.dataset.portraitState==='ready');
  assert.equal(await pending.locator('[role=status]').textContent(),'');
  await page.waitForFunction(()=>document.querySelector('.cosmos-intro .portrait-focus-strip [aria-pressed=true]')?.dataset.portraitState==='ready');
  const animation=image=>image.evaluate(i=>getComputedStyle(i).animationName);
  assert.equal(await animation(pending.locator('img')),'portrait-reveal');
  assert.equal(await animation(wheel.locator('.portrait-focus-strip [aria-pressed=true] img')),'portrait-reveal');
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>!!document.querySelector('.cosmos-intro .author-star-hisoka img')?.releaseDecode);
  assert.equal(await selected.getAttribute('data-portrait-state'),'loading','loaded bytes alone do not make the portrait paintable');
  await selected.locator('img').evaluate(image=>{delete image.decode;image.releaseDecode();});
  await page.waitForFunction(()=>document.querySelector('.cosmos-intro [data-wheel-position=active]')?.dataset.portraitState==='ready');
  assert.equal(await animation(selected.locator('img')),'portrait-reveal');
  await selected.locator('img').evaluate(image=>Promise.all(image.getAnimations().map(a=>a.finished)));
  assert.equal(await selected.locator('img').evaluate(i=>getComputedStyle(i).opacity),'1');
  const after=await selected.boundingBox();assert(Math.abs(before.height-after.height)<1,'loading cannot shift the portrait frame');
  await wheel.screenshot({path:`${shots}/${name}-hisoka.png`});
  for(let i=0;i<22;i++){
   await wheel.locator('[data-wheel-choice]').selectOption(String(i));
   const face=await selected.locator('img').evaluate(async image=>{
    await image.decode();
    return {src:image.currentSrc,actual:[image.naturalWidth,image.naturalHeight],declared:[Number(image.getAttribute('width')),Number(image.getAttribute('height'))]};
   });
   assert(face.actual[0]>300);
   assert.deepEqual(face.declared,face.actual,`portrait dimensions must match the artwork at ${face.src}`);
  }
  await wheel.locator('[data-portrait-enlarge]').click();const dialog=wheel.locator('dialog');await dialog.locator('.portrait-focus-art img').evaluate(i=>i.decode());
  await dialog.getByRole('button',{name:'View Frank Ocean portrait',exact:true}).click();await dialog.locator('.portrait-focus-art img').evaluate(i=>i.decode());
  assert((await dialog.locator('.portrait-focus-art img').getAttribute('src')).includes('clean-v2'));
  await page.keyboard.press('Escape');
  await page.emulateMedia({reducedMotion:'reduce'});
  await wheel.locator('[data-wheel-step="1"]').click();
  assert.equal(await animation(selected.locator('img')),'none','respect reduced motion on rotation');
  await page.goto(origin+'/#/reading');await page.locator('.archive-page').waitFor();await page.goto(origin+'/#/');await page.locator('.cosmos-intro .author-wheel').waitFor();
  assert.equal(await wheel.locator('.author-star img[src]').count(),5,'re-entry reinstalls one bounded loader');
  await page.route('**/enel-author-constellation.webp',route=>route.abort());
  // Use a fresh page to avoid a previously decoded resource cache in the error case.
  const failed=await browser.newPage({viewport:{width:390,height:844}});await failed.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
  await failed.route('**/enel-author-constellation.webp',route=>route.abort());await failed.goto(origin);
  const fw=failed.locator('.cosmos-intro .author-wheel');await fw.locator('[data-wheel-choice]').selectOption({label:'Enel'});
  await failed.waitForFunction(()=>document.querySelector('.cosmos-intro [data-wheel-position=active]')?.dataset.portraitState==='error');
  assert.equal(await fw.locator('[data-wheel-position=active]').getAttribute('aria-busy'),'false');
  assert(await fw.locator('[data-wheel-position=active]').evaluate(el=>{
   const cue=getComputedStyle(el,'::after');
   return cue.content.includes('unavailable')&&cue.opacity==='1'&&getComputedStyle(el.querySelector('img')).opacity==='0';
  }),'a failed face leaves a legible cue, with no broken-image icon');
  await fw.locator('[data-portrait-enlarge]').click();
  await failed.waitForFunction(()=>document.querySelector('.cosmos-intro .portrait-focus-art')?.dataset.portraitState==='error');
  assert((await fw.locator('.portrait-focus-state').textContent()).includes('Choose another star'));
  await failed.keyboard.press('Home');await fw.locator('.portrait-focus-art img').evaluate(i=>i.decode());
  await failed.keyboard.press('Escape');
  await fw.locator('[data-wheel-choice]').selectOption('0');await fw.locator('[data-wheel-position=active] img').evaluate(i=>i.decode());await failed.close();
  const first=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await first.goto(origin);const threshold=first.locator('.threshold .author-wheel');await threshold.waitFor();
  await threshold.locator('.author-star img[src]').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
  assert.equal(await threshold.locator('.author-star img[src]').count(),5,'first visit also loads only the nearby faces');
  assert.equal(await threshold.locator('img:not([width]),img:not([height]),img[src=""],img:not([src]):not([data-portrait-src])').count(),0,
   'every wheel image has dimensions and a real or deferred source');
  assert.equal(await threshold.locator('.author-star:not([data-wheel-position=far]) img:not([src])').count(),0,'every visible face has a source');
  await first.screenshot({path:`${shots}/${name}-first-visit.png`});await first.keyboard.press('Escape');
  await first.locator('.cosmos-intro .author-wheel').waitFor();
  assert.equal(await first.locator('.cosmos-intro .author-star img[src]').count(),5);await first.close();
  await page.setViewportSize({width:1440,height:900});await page.reload();await wheel.waitFor();
  assert.equal(await wheel.locator('.author-star img[src]').count(),7,'desktop preloads its wider arc');
  assert.deepEqual(errors,[]);console.log(`PASS ${name}: bounded downloads, delayed decode, fades, reduced motion, stable layout, all 22 faces, detail, re-entry, network error and desktop arc`);
 }finally{await browser.close();}
}
