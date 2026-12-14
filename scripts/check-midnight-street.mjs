import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin = process.env.PALACE_ORIGIN || 'http://127.0.0.1:4392';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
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
  await page.locator('#btn-pause').click();await page.locator('#resume').click();
  assert.deepEqual(errors,[]);console.log(name,mode,'title, bounds, camera help, controls and resume pass');await page.close();
 }
}finally{await browser.close();}
