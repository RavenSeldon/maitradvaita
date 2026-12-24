import assert from 'node:assert/strict';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'../../stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4387';
for(const engine of [chromium,webkit]){
  const browser=await engine.launch();
  try{
    const page=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
    await page.route('**/src/app/dojo.js',async route=>{
      const response=await route.fetch(),source=await response.text();
      // Hold exactly one live recovery window open while Playwright taps.
      const hook=`window.holdRecovery=()=>{
        cancelAnimationFrame(frame);frame=0;
        Object.assign(s.player,{charge:3,breath:90,cooldown:.08});sync();
      };
      window.readInput=()=>[combatInput.queuedAction,s.releases,s.player.charge,s.phase];
      window.playOn=run;
      select();`;
      await route.fulfill({response,body:source.replace('  select();\n  if(new URLSearchParams',hook+'\n  if(new URLSearchParams')});
    });
    await page.goto(origin+'/?dojo=2d#/node/motif-stillpoint-dojo');
    await page.locator('[data-dojo-begin]').click();
    await page.evaluate(()=>holdRecovery());
    const release=page.locator('[data-action=release]');
    assert(await release.isEnabled());await release.tap();
    assert.deepEqual(await page.evaluate(()=>readInput()),['release',0,3,'playing']);
    assert.match(await page.locator('[data-dojo-release-status]').innerText(),/queued/);
    await page.evaluate(()=>playOn());
    await page.waitForFunction(()=>readInput()[1]===1);
    assert(await release.isDisabled());
    await page.locator('[data-action=strike]').focus();await page.keyboard.press('p');
    assert.deepEqual(await page.evaluate(()=>readInput()),[null,1,0,'paused']);
    await page.locator('[data-dojo-paused-pace]').selectOption('step');
    await page.locator('[data-dojo-pause]').click();
    await page.evaluate(()=>holdRecovery());
    assert(await release.isDisabled());
    assert(!await page.locator('[data-dojo-footwork]').isVisible());
    assert.deepEqual(errors,[]);
    console.log(engine.name(),'live touch Release queues once, keyboard pause after button focus and one-beat lockout pass');
  }finally{await browser.close();}
}
