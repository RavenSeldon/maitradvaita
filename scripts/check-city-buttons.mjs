import assert from 'node:assert/strict';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4393';
for(const [name,engine]of Object.entries({chromium,webkit})){
 const b=await engine.launch();try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  // Count actual action dispatches without replacing the actions themselves.
  await p.route('**/3d/persephone.js',async route=>{const response=await route.fetch();let body=await response.text();body=body.replace('  const button = $(sel);',`  window.buttonCalls ||= {}; const original = fn; fn = () => { window.buttonCalls[sel] = (window.buttonCalls[sel] || 0) + 1; original(); };\n  const button = $(sel);`);await route.fulfill({response,body});});
  await p.goto(`${origin}/xi/3d/`);await p.locator('#begin').tap();await p.waitForFunction(()=>document.querySelector('#title').hidden);
  const count=selector=>p.evaluate(s=>buttonCalls[s]||0,selector);
  const dance=p.locator('#btn-dance');await dance.focus();await p.keyboard.press('Enter');assert.equal(await dance.getAttribute('aria-pressed'),'true');
  await p.keyboard.press('Space');assert.equal(await dance.getAttribute('aria-pressed'),'false');assert.equal(await p.evaluate(()=>__p.me.onGround),true);
  for(const selector of ['#btn-dance','#btn-jump','#btn-step','#btn-red','#btn-laser','#btn-kata']){
   const button=p.locator(selector);
   for(const key of ['Enter','Space']){const before=await count(selector);await button.focus();await p.keyboard.press(key);assert.equal(await count(selector),before+1,`${selector} ${key} exactly once`);}
   let before=await count(selector);await button.focus();await p.keyboard.down('Enter');await p.keyboard.down('Enter');await p.keyboard.up('Enter');assert.equal(await count(selector),before+1,`${selector} held Enter does not repeat`);
   before=await count(selector);await button.tap();assert.equal(await count(selector),before+1,`${selector} touch does not double-fire`);
   before=await count(selector);await button.evaluate(el=>el.click());assert.equal(await count(selector),before+1,`${selector} assistive click works`);
   before=await count(selector);await button.click({button:'right'});assert.equal(await count(selector),before,`${selector} secondary mouse does not activate`);
  }
  // Return to a clean real simulation to verify native selectors do not jump.
  await p.reload();await p.locator('#begin').click();await p.waitForFunction(()=>document.querySelector('#title').hidden);
  const art=p.locator('#btn-art');const initial=await art.textContent();await art.focus();await p.keyboard.press('Space');assert.notEqual(await art.textContent(),initial);assert.equal(await p.evaluate(()=>__p.me.onGround),true);
  await p.evaluate(()=>__p.ase=60);await p.locator('#btn-cast').focus();const before=await p.evaluate(()=>__p.projectiles.length);await p.keyboard.press('Space');assert.equal(await p.evaluate(()=>__p.projectiles.length),before+1);assert.equal(await p.evaluate(()=>__p.me.onGround),true);
  // Keyboard shortcuts still work when the world, rather than a button, owns focus.
  await p.evaluate(()=>document.activeElement.blur());await p.keyboard.press('Space');assert.equal(await p.evaluate(()=>__p.me.onGround),false);
  await p.locator('#btn-pause').focus();await p.keyboard.press('Space');assert.equal(await p.locator('#pause').isVisible(),true);await p.locator('#resume').focus();await p.keyboard.press('Enter');assert.equal(await p.locator('#pause').isVisible(),false);
  assert.deepEqual(errors,[]);console.log(`${name}: Enter/Space, repeat suppression, one dispatch per touch, assistive click, secondary mouse, real art/cast without jump, world jump and pause/resume pass.`);
 }finally{await b.close();}
}
