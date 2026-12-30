import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base=process.env.PALACE_URL || 'http://127.0.0.1:4387';
const dir=process.env.SHOTS || '../pixy-behaviour';
await mkdir(dir,{recursive:true});
const reading='#/reading/motif-manjushri/motif-honest-mirror/all';
for(const engine of [chromium,webkit]){
  const browser=await engine.launch();
  const mobile=engine===webkit;
  const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1366,height:850},hasTouch:mobile,isMobile:mobile});
  const errors=[];
  context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  context.setDefaultTimeout(8000);
  let p=await context.newPage();
  const shot=async name=>p.screenshot({path:dir+'/'+engine.name()+'-'+name+'.png'});
  const tap=selector=>mobile?p.locator(selector).tap():p.locator(selector).click();
  const press=(x,y)=>mobile?p.touchscreen.tap(x,y):p.mouse.click(x,y);
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('palace-pixy-places-v1')));
  const mark=()=>p.locator('#reading-firefly').evaluate(el=>[el.parentNode.textContent,el.style.top]);
  try {
    await p.goto(base+'/?pixy=guide#/realm/humanity');
    await tap('[data-motion]');
    const invite=async()=>{await tap('#red-thread');await tap('[data-call-pixy]');};
    if (mobile) {
      await tap('[data-lead]');
      assert.equal(await p.locator('.pixy-found').getAttribute('href'),'#/node/bookworm');
      await p.locator('#pixy-thread').waitFor({state:'attached'});
      await p.waitForTimeout(260);await shot('arc');
      await p.waitForTimeout(1000);
      assert.equal(await p.locator('#pixy-thread').count(),0);
      assert.equal(await p.locator('#pixy').isVisible(),false);
      await shot('first');
      await invite();
      await tap('[data-accompany]');
      await p.waitForTimeout(700);
    } else {
      await tap('#pixy-panel [data-close]');
      await p.locator('[data-scout=found]').waitFor();
      const first=await p.locator('.pixy-scout').getAttribute('href');
      assert.equal(first,'#/node/bookworm');
      await shot('first');
    }
    const box=await p.locator('.realm-heading').boundingBox();
    const call=()=>press(box.x+box.width*.61,box.y+13);
    await call();
    await p.locator('[data-scout=called]').waitFor();
    await p.waitForTimeout(550);
    await call();
    await p.locator('[data-reply=loop]').waitFor();
    await p.waitForTimeout(720);
    await call();
    await p.locator('[data-reply=tumble]').waitFor();
    if (mobile) {
      await p.waitForTimeout(2350);
      assert.equal(await p.locator('.pixy-scout').count(),0);
      await invite();await tap('[data-lead]');
      assert.equal(await p.locator('.pixy-found').getAttribute('href'),'#/node/huma-n');
    } else {
      await p.locator('[data-scout=found]').waitFor();
      assert.equal(await p.locator('.pixy-scout').getAttribute('href'),'#/node/huma-n');
    }
    await p.waitForTimeout(650);await shot('found');
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.locator('.pixy-scout').waitFor({state:'detached'});
    assert.equal(await saved(),null);
    console.log(engine.name(),'scout, call, loop, tumble, second door, stillness passed');
    await p.goto(base+'/'+reading);
    await p.locator('.echo-reading blockquote').first().waitFor();
    await p.evaluate(()=>document.fonts.ready);
    await tap('#red-thread');await tap('[data-firefly-switch]');
    await p.keyboard.press('j');
    const before=await mark();
    assert.equal(await saved(),null);
    await tap('#red-thread');await tap('[data-call-pixy]');
    await tap('[data-places] summary');await tap('[data-memory]');
    const record=await saved();
    assert.ok(record[0].mark);
    assert.ok(!JSON.stringify(record).includes(before[0]));
    await p.close();p=await context.newPage();
    await p.goto(base+'/'+reading);
    await p.locator(mobile?'#reading-firefly':'#pixy.pixy-reading').waitFor();
    await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(350);
    assert.deepEqual(await mark(),before);
    await shot('return');
    await p.goto(base+'/#/realm/memory');
    await p.locator('[data-gallery=memory]').waitFor();
    await tap('#red-thread');await tap('[data-call-pixy]');await tap('[data-places] summary');
    assert.equal(await p.locator('[data-recent] a').first().getAttribute('href'),reading);
    await shot('places');
    await tap('[data-recent] a');
    await p.waitForURL('**/'+reading);
    await p.locator(mobile?'#reading-firefly':'#pixy.pixy-reading').waitFor();
    await tap('#red-thread');await tap('[data-call-pixy]');await tap('[data-places] summary');
    await tap('[data-memory]');
    assert.equal(await saved(),null);
    await p.close();p=await context.newPage();
    await p.goto(base+'/'+reading);
    await p.locator('#red-thread').waitFor();
    await p.waitForTimeout(350);
    assert.equal(await p.locator('#pixy,#reading-firefly').count(),0);
    await p.goto(base+'/#/');
    await p.locator('.cosmos-page').waitFor({state:'attached'});
    assert.equal(await p.locator('#pixy,[data-call-pixy]').count(),0);
    assert.deepEqual(errors,[]);
    console.log(engine.name(),'opt-in, new tab line, recent room, erase, fresh tab, home passed');
  }catch(e){
    console.log(errors,await saved());await shot('failure');throw e;
  }finally{await browser.close();}
}
