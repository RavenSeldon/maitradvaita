import assert from 'node:assert/strict';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4393';
for(const [name,engine]of Object.entries({webkit,chromium})){
 const b=await engine.launch();try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(`${origin}/xi/3d/?lofi`);await p.locator('#begin-school').focus();await p.keyboard.press('Enter');
  const focused=selector=>p.locator(selector).evaluate(el=>el===document.activeElement);
  assert(await focused('#step-school-title'));assert.equal(await p.evaluate(()=>__p.school.state.lesson),0);
  const toggle=p.locator('.step-school-toggle');await toggle.focus();await p.keyboard.press('Enter');assert(await focused('.step-school-toggle'));assert.equal(await toggle.getAttribute('aria-expanded'),'false');
  await p.keyboard.press('Space');assert(await focused('.step-school-toggle'));assert.equal(await toggle.getAttribute('aria-expanded'),'true');assert.equal(await p.evaluate(()=>__p.me.onGround),true);
  await p.locator('button[data-course=light]').focus();await p.keyboard.press('Space');assert(await focused('button[data-course=light]'));assert.equal(await p.evaluate(()=>__p.school.state.course),'light');
  await p.locator('button[data-course=step]').focus();await p.keyboard.press('Enter');assert(await focused('button[data-course=step]'));assert.equal(await p.evaluate(()=>__p.school.state.course),'step');
  await p.locator('.step-school-leave').focus();await p.keyboard.press('Space');assert(await focused('.step-school-entry'));assert.equal(await p.evaluate(()=>__p.school.active),false);
  await p.keyboard.press('Enter');assert(await focused('#step-school-title'));assert.equal(await p.evaluate(()=>__p.school.active),true);
  // Focus-only fixtures reach the finished UI; actual travel is checked separately.
  async function finish(){await p.evaluate(()=>{__p.school.recordStep({distance:10});__p.school.recordStep({distance:10,airborne:true});for(const chain of [1,2,3])__p.school.recordStep({distance:10,chain});});}
  await finish();await p.locator('.step-school-again').focus();await p.keyboard.press('Enter');assert(await focused('#step-school-title'));assert.equal(await p.evaluate(()=>__p.school.state.lesson),0);
  await finish();await p.locator('.step-school-next').focus();await p.keyboard.press('Space');assert(await focused('#step-school-title'));assert.equal(await p.evaluate(()=>__p.school.state.course),'light');
  await p.locator('button[data-course=step]').tap();await finish();await p.locator('.step-school-done').focus();await p.keyboard.press('Enter');assert(await focused('.step-school-entry'));
  // Pointer use still clears focus, so Space can return straight to world movement.
  await p.locator('.step-school-entry').tap();assert.equal(await p.evaluate(()=>document.activeElement.tagName),'BODY');
  await toggle.tap();assert.equal(await p.evaluate(()=>document.activeElement.tagName),'BODY');await toggle.tap();
  await p.locator('button[data-course=light]').tap();assert.equal(await p.evaluate(()=>document.activeElement.tagName),'BODY');
  await p.keyboard.press('Space');assert.equal(await p.evaluate(()=>__p.me.onGround),false);
  await p.locator('.step-school-leave').tap();assert.equal(await p.evaluate(()=>document.activeElement.tagName),'BODY');
  assert.deepEqual(errors,[]);console.log(`${name}: keyboard title/entry, guide toggle, course switch, leave/finish/retry handoffs and touch return to movement pass.`);
 }finally{await b.close();}
}
