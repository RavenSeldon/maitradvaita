import assert from 'node:assert/strict';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4387';
for(const engine of [chromium,webkit]) {
 const browser=await engine.launch({headless:true,...(engine===chromium?{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{})});
 try {
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(`${origin}/xi/?lofi`);await page.locator('#begin').tap();
  await page.waitForFunction(()=>__xi.renderer3d?.hero);assert.match(await page.evaluate(()=>__xi.renderer3d.hero.name),/Raven Seldon/);
  const start=await page.evaluate(()=>({x:__xi.player.x,y:__xi.player.y}));await page.keyboard.down('w');
  // On a cold software renderer the first city frame can take longer than
  // the old 350 ms sleep. Require forward progress before releasing W.
  try {
   await page.waitForFunction(y=>__xi.player.y<y-5,start.y,{timeout:20000});
  } finally { await page.keyboard.up('w'); }
  const end=await page.evaluate(()=>({x:__xi.player.x,y:__xi.player.y}));assert.ok(Math.hypot(end.x-start.x,end.y-start.y)>0);
  await page.screenshot({path:`/tmp/raven-street-${engine.name()}.png`});
  await page.goto(`${origin}/xi/battle/?lofi`);await page.locator('#begin').tap();assert.equal(await page.evaluate(()=>__leto.three),true);assert.match(await page.evaluate(()=>__leto.renderer().hero.name),/Raven Seldon/);
  await page.locator('#pause-button').tap();assert.equal(await page.locator('#pause').isVisible(),true);
  await page.goto(`${origin}/xi/rain/?lofi`);await page.waitForFunction(()=>__rain.three);
  for(const [width,height] of [[390,844],[320,568]]) {
   await page.setViewportSize({width,height});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   for(const id of ['next','pause']){const box=await page.locator(`#${id}`).boundingBox();assert.ok(box.y+box.height<=height,`${id} stays in the phone viewport`);}
  }
  assert.equal(await page.getByRole('link',{name:'Ben Amuwo',exact:true}).getAttribute('href'),'https://benamuwo.com');
  assert.equal(await page.getByRole('link',{name:'.me',exact:true}).getAttribute('href'),'https://benamuwo.me');
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:`/tmp/raven-lagoon-${engine.name()}.png`});
  assert.deepEqual(errors,[]);console.log(`${engine.name()}: shared street/Trial avatar, movement, pause, 320/390px lagoon controls, author links and console pass.`);
 }finally{await browser.close();}
}
