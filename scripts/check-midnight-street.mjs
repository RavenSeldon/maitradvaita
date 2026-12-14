import assert from 'node:assert/strict';
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || '/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin = process.env.PALACE_ORIGIN || 'http://127.0.0.1:4392';
const engine = process.env.BROWSER_ENGINE === 'webkit' ? webkit : chromium;
const browser=await engine.launch({headless:true,...(engine===chromium?{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{})});
try {
 for(const [name,width,height,mode] of [['desktop',1440,900,'hifi'],['phone',390,844,'lofi'],['small',320,568,'lofi'],['landscape',844,390,'lofi']]) {
  const page=await browser.newPage({viewport:{width,height},isMobile:name!=='desktop',hasTouch:name!=='desktop',reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`${origin}/xi/?${mode}`);await page.locator('#begin:enabled').waitFor();await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  if(name==='desktop'||name==='phone')await page.screenshot({path:`/private/tmp/ilu-midnight-title-${name}.png`});
  await page.locator('#begin').click();await page.waitForFunction(()=>__xi.view3d);await page.waitForTimeout(1200);
  if(name==='desktop'||name==='phone')await page.screenshot({path:`/private/tmp/ilu-midnight-street-${name}.png`});
  for(const id of ['btn-pause','btn-dash','btn-action','btn-art','btn-cast']) {const b=await page.locator('#'+id).boundingBox();assert.ok(b&&b.x>=0&&b.y>=0&&b.x+b.width<=width+1&&b.y+b.height<=height+1,`${name}: ${id} fits`);}
  const help=await page.locator('#camera-help').boundingBox(),invite=await page.locator('.awning-invite').boundingBox();
  if(help&&invite)assert.ok(help.y+help.height<=invite.y||help.x>=invite.x+invite.width,`${name}: camera guidance stays clear of invitation`);
  // Menus are native keyboard controls, not accidental game shortcuts.
  await page.locator('.art-guide summary').focus();await page.keyboard.press('Enter');
  assert.equal(await page.locator('.art-guide').evaluate(el=>el.open),true);
  await page.evaluate(()=>{__xi.ase=100;});
  const art=await page.evaluate(()=>__xi.selectedArt);await page.keyboard.press('2');await page.keyboard.press('f');
  assert.equal(await page.evaluate(()=>__xi.selectedArt),art);assert.equal(await page.evaluate(()=>__xi.projectiles.length),0);
  const guide=await page.locator('#art-cost').boundingBox();assert.ok(guide.x>=0&&guide.y>=0&&guide.x+guide.width<=width+1&&guide.y+guide.height<=height+1,'guide fits');
  await page.keyboard.press('Escape');assert.equal(await page.locator('.art-guide').evaluate(el=>el.open),false);
  assert.equal(await page.locator('#pause').isVisible(),false,'Escape closes the menu without pausing');
  const start=await page.evaluate(()=>__xi.player.y);await page.keyboard.down('w');await page.waitForFunction(y=>__xi.player.y<y-1,start);await page.keyboard.up('w');
  await page.locator('.street-places summary').click();await page.locator('.street-places nav').waitFor({state:'visible'});
  const nav=await page.locator('.street-places nav').boundingBox();assert.ok(nav.x>=0&&nav.y+nav.height<=height,'places fit');
  for(const link of await page.locator('.street-places a').all())assert.ok((await link.boundingBox()).height>=44);
  await page.locator('.art-guide summary').click();await page.waitForFunction(()=>!document.querySelector('.street-places').open);
  await page.locator('#btn-pause').click();assert.equal(await page.locator('.art-guide').evaluate(el=>el.open),false,'outside action closes guide');await page.locator('#resume').click();

  assert.deepEqual(errors,[]);console.log(name,mode,'layout, disclosures, keyboard isolation, movement recovery and pause/resume pass');await page.close();
 }
}finally{await browser.close();}
