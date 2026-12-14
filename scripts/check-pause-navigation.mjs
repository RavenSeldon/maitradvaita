import assert from 'node:assert/strict';
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || '/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin = process.env.PALACE_ORIGIN || 'http://127.0.0.1:4387';
const errors = [];
async function check(browser, name, mobile) {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, ...(mobile ? { isMobile: true } : {}), reducedMotion: 'reduce' });
  p.on('pageerror', e => errors.push(e.message));
  for (const path of ['/xi/', '/xi/3d/']) {
    await p.goto(origin + path);
    await p.locator('#begin').click({ timeout: 60000 });
    await p.locator('#btn-pause').focus(); await p.keyboard.press('Enter');
    assert.equal(await p.locator('#pause').isVisible(), true, `${name} ${path}: Enter pauses`);
    assert.equal(await p.locator('#pause').getAttribute('role'), 'dialog');
    assert.equal(await p.locator('#resume').evaluate(el => el === document.activeElement), true);
    assert.equal(await p.locator('#btn-pause').getAttribute('aria-expanded'), 'true');
    assert.equal(await p.locator('#btn-pause').evaluate(el => !!el.closest('[inert]')), true);
    const snapshot = () => p.evaluate(() => window.__p ? {x:__p.me.x,z:__p.me.z,ase:__p.ase} : {x:__xi.player.x,z:__xi.player.y,ase:__xi.ase,art:__xi.selectedArt});
    const before = await snapshot();
    for (const key of ['w','f','1','q','j']) await p.keyboard.press(key);
    assert.deepEqual(await snapshot(), before, 'Paused controls cannot change gameplay');
    for (let i=0;i<18;i++) {
      await p.keyboard.press(i<9?'Tab':'Shift+Tab');
      assert.equal(await p.locator('#pause').evaluate(el=>el.contains(document.activeElement)), true, 'Tab stays in menu');
    }
    for (const width of [320,390,1440]) {
      await p.setViewportSize({width,height:844});
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true, `${path} width ${width}`);
      await p.locator('#resume').scrollIntoViewIfNeeded();
      const box=await p.locator('#resume').boundingBox(); assert.ok(box.height>=44 && box.x>=0 && box.x+box.width<=width+1);
    }
    await p.setViewportSize({width:390,height:844});
    await p.screenshot({path:`/private/tmp/pause-${name}-${path.includes('3d')?'roof':'street'}.png`});
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('#pause').isVisible(),false);
    assert.equal(await p.locator('#btn-pause').evaluate(el=>el===document.activeElement),true);
    assert.equal(await p.locator('body > [inert]').count(),0);
    await p.keyboard.press(' '); assert.equal(await p.locator('#pause').isVisible(),true,'Space pauses');
    await p.locator('#resume').focus(); await p.keyboard.press('Enter');
    assert.equal(await p.locator('#pause').isVisible(),false,'Native resume works');
    // Hold a movement key across pause. Resuming must not retain that movement.
    await p.keyboard.down('w'); await p.keyboard.press('Escape'); await p.keyboard.up('w');
    assert.equal(await p.locator('#pause').isVisible(),true);
    await p.locator('#resume').tap();
    const atResume=await snapshot(); await p.waitForTimeout(150);
    const after=await snapshot(); assert.ok(Math.hypot(after.x-atResume.x,after.z-atResume.z)<.1,'No stuck movement after pause');
    await p.locator('#btn-pause').tap(); assert.equal(await p.locator('#pause').isVisible(),true,'Touch pauses');
    const link=p.locator('#pause .rain-door'); await link.click(); await p.waitForFunction(()=>window.__rain);
    assert.equal(await p.locator('#back').getAttribute('href'),path==='/xi/'?'../':'../3d/');
    assert.equal(await p.evaluate(()=>__rain.sound),false);
    for(let i=0;i<6;i++) await p.locator('#next').tap();
    assert.equal(await p.evaluate(()=>__rain.beat),6);
    await p.locator('#replay').tap(); assert.equal(await p.evaluate(()=>__rain.beat),0);
    await p.locator('#back').click(); await p.waitForURL(origin+path);
    await p.locator('#begin').waitFor();
    console.log(`${name} ${path}: keyboard/touch pause, focus, trapped Tab, native resume, input isolation, 320/390/1440 layouts, complete lagoon and return pass.`);
  }
  await p.goto(origin+'/#/node/motif-stillpoint-dojo');
  await p.locator('[data-dojo-pace]').selectOption('step');
  await p.locator('[data-dojo-begin]').tap();
  await p.locator('[data-action="guard"]').tap();
  assert.equal(await p.locator('[data-action="guard"]').getAttribute('aria-pressed'),'true');
  await p.locator('[data-dojo-pause]').tap(); assert.equal(await p.locator('.dojo').getAttribute('data-phase'),'paused');
  await p.locator('[data-dojo-pause]').tap(); assert.equal(await p.locator('.dojo').getAttribute('data-phase'),'playing');
  await p.locator('.dojo-exits a[href="./xi/"]').click(); await p.waitForURL(origin+'/xi/');
  console.log(`${name}: Dojo touch guard, pause/resume and street exit pass.`);
  await p.close();
}
if (process.env.PAUSE_BROWSER !== 'webkit') {
const chrome=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {await check(chrome,'chromium',true);} finally {await chrome.close();}
}
if (process.env.PAUSE_BROWSER !== 'chromium') {
const safari=await webkit.launch({headless:true});
try {await check(safari,'webkit',false);} finally {await safari.close();}
}
assert.deepEqual(errors,[]);
