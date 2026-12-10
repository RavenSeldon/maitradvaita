import assert from 'node:assert/strict';
const {chromium, webkit} = await import(process.env.PLAYWRIGHT_MODULE || '/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin = process.env.PALACE_ORIGIN || 'http://127.0.0.1:4387';
const b = await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const p = await b.newPage({viewport:{width:1440,height:900}}), errors = []; p.on('pageerror',e=>errors.push(e.message));
  await p.goto(`${origin}/xi/`); await p.locator('#begin').click(); await p.locator('.awning-invite').click();
  assert.equal(await p.evaluate(()=>__xi.awning.audio.state),'uncreated');
  const before = await p.evaluate(()=>({x:__xi.player.x,y:__xi.player.y,ase:__xi.ase,save:localStorage.getItem('xi.ilu.save.v1')}));
  await p.keyboard.down('w'); await p.keyboard.press('q'); await p.keyboard.press('f'); await p.keyboard.press('x'); await p.waitForTimeout(250); await p.keyboard.up('w');
  assert.deepEqual(await p.evaluate(()=>({x:__xi.player.x,y:__xi.player.y,ase:__xi.ase,save:localStorage.getItem('xi.ilu.save.v1')})),before);
  for(let i=0;i<12;i++){await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.querySelector('.awning-dialog').contains(document.activeElement)),true);}
  await p.locator('[data-choice=rice]').click();await p.locator('[data-choice=spark]').click();assert.match(await p.locator('.awning-paragraphs').textContent(),/Supervised/);await p.locator('[data-choice=dinner]').click();
  assert.match(await p.locator('#awning-title').textContent(),/cooking/);await p.locator('.awning-quiet').click();assert.ok(await p.locator('.awning-quiet-note').isVisible());await p.locator('.awning-quiet').click();
  await p.locator('.awning-sound').click();assert.equal(await p.evaluate(()=>__xi.awning.audio.on),true);
  await p.keyboard.press('Escape');await p.waitForFunction(()=>!__xi.awning.opened);assert.equal(await p.evaluate(()=>__xi.awning.audio.on),false);assert.equal(await p.evaluate(()=>document.activeElement.classList.contains('awning-invite')),true);
  await p.locator('.awning-invite').click();assert.equal(await p.evaluate(()=>__xi.awning.state.stage),3);await p.locator('.awning-reset').click();assert.equal(await p.evaluate(()=>__xi.awning.state.stage),0);await p.locator('.awning-close').click();await p.waitForFunction(()=>!__xi.awning.opened);
  const y = await p.evaluate(()=>{__xi.ase=25;__xi.player.a=-Math.PI/2;return __xi.player.y;});await p.keyboard.press('q');assert.ok(await p.evaluate(y=>__xi.player.y<y-50,y),JSON.stringify(await p.evaluate(y=>({before:y,player:__xi.player,ase:__xi.ase,open:__xi.awning.opened,focus:document.activeElement.outerHTML,vow:__xi.save.vow}),y)));
  // Driving and attention gates do not become a combat escape hatch.
  await p.evaluate(()=>{__xi.player.x=1660;__xi.player.y=3220;__xi.heat=2;__xi.update(.01)});assert.equal(await p.locator('.awning-invite').isVisible(),false);
  await p.evaluate(()=>{__xi.heat=0;__xi.player.car=__xi.cars[0];__xi.update(.01)});assert.equal(await p.locator('.awning-invite').isVisible(),false);
  console.log('Street: dialogue paths, focus containment, frozen gameplay/save, opt-in audio, Escape/resume, restart, stronger step and combat/driving gates pass.');
  await p.goto(`${origin}/xi/3d/`);await p.locator('#begin').click();await p.locator('.awning-invite').click();
  const roof = await p.evaluate(()=>({x:__p.me.x,y:__p.me.y,z:__p.me.z,ase:__p.ase}));await p.keyboard.press(' ');await p.keyboard.press('r');await p.keyboard.press('l');await p.keyboard.press('b');await p.waitForTimeout(200);
  assert.deepEqual(await p.evaluate(()=>({x:__p.me.x,y:__p.me.y,z:__p.me.z,ase:__p.ase})),roof);assert.equal(await p.evaluate(()=>__p.duel.active()),false);
  await p.locator('[data-choice=salt]').click();await p.locator('[data-choice=tender]').click();await p.locator('[data-choice=quiet]').click();await p.locator('.awning-return').click();await p.locator('#btn-duel').click();await p.waitForFunction(()=>__p.duel.active());
  await p.waitForTimeout(250);assert.equal(await p.locator('.awning-invite').isVisible(),false);await p.evaluate(()=>__p.awning.open());assert.equal(await p.evaluate(()=>__p.awning.opened),false);console.log('Rooftops: input isolation, quiet ending, close/resume and emperor-duel exclusion pass.');
  await p.close();
  for(const width of [320,390,768]){
    const c=await b.newContext({viewport:{width,height:844},hasTouch:true,isMobile:width<500,reducedMotion:'reduce'});const phone=await c.newPage();phone.on('pageerror',e=>errors.push(e.message));
    await phone.goto(`${origin}/xi/`);await phone.locator('#begin').tap();await phone.locator('.awning-invite').tap();
    assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.equal(await phone.locator('.awning-rain').evaluate(e=>getComputedStyle(e).animationName),'none');
    await phone.locator('[data-choice=soup]').tap();await phone.locator('[data-choice=tease]').tap();await phone.locator('[data-choice=coffee]').tap();await phone.screenshot({path:`/tmp/awning-${width}.png`});
    assert.ok(await phone.locator('.awning-return').isVisible());await phone.locator('.awning-return').tap();await phone.waitForFunction(()=>!__xi.awning.opened);await c.close();
  }
  const c=await b.newContext();await c.addInitScript(()=>{const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:old.call(this,t,...a)}});const fallback=await c.newPage();fallback.on('pageerror',e=>errors.push(e.message));await fallback.goto(`${origin}/xi/`);await fallback.locator('#begin').click();await fallback.locator('.awning-invite').click();assert.equal(await fallback.evaluate(()=>__xi.view3d),false);assert.ok(await fallback.locator('.awning-dialog').isVisible());await c.close();
  assert.deepEqual(errors,[]);console.log('320/390/768px touch, reduced motion and no-WebGL encounter entry pass.');
} finally{await b.close();}
const safari=await webkit.launch({headless:true});try{const p=await safari.newPage({viewport:{width:390,height:844},hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(`${origin}/xi/`);await p.locator('#begin').click();await p.locator('.awning-invite').click();await p.locator('[data-choice=rice]').click();await p.keyboard.press('Escape');await p.waitForFunction(()=>!__xi.awning.opened);assert.deepEqual(errors,[]);console.log('WebKit: encounter entry, choice and Escape pass.');}finally{await safari.close();}
