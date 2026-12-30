// Follow the guide, come back without touching the mouse, and explore again.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base=process.env.PALACE_URL || 'http://127.0.0.1:4487';
const dir=process.env.SHOTS || '../pixy-discovery';
await mkdir(dir,{recursive:true});
async function test(engine,mobile){
  const b=await engine.launch();
  const prefix=engine.name()+(mobile?'-phone':'-desktop');
  const size=mobile?{width:390,height:844}:{width:1366,height:800};
  const recordVideo=process.env.RECORD?{dir:dir+'/'+prefix,size}:undefined;
  const p=await b.newPage({viewport:size,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1,recordVideo});
  p.setDefaultTimeout(9000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const shot=n=>p.screenshot({path:dir+'/'+prefix+'-'+n+'.png',scale:'css'});
  const tap=s=>mobile?p.tap(s):p.click(s);
  const wait=n=>p.waitForTimeout(n);
  const invite=async()=>{await tap('#red-thread');await tap('[data-call-pixy]');};
  const spark=p.locator('#pixy .pixy-spark');
  const back=async()=>{
    await p.goBack();
    await p.waitForURL('**/#/realm/humanity');
    await wait(480);
  };
  try {
    await p.goto(base+'/?pixy=guide#/realm/humanity');
    await p.locator('#pixy-panel[open]').waitFor();
    await wait(440);
    await tap('[data-accompany]');
    for (const [work,shape] of [['bookworm','heart'],['huma-n','infinity']]) {
      await p.locator('#pixy[data-scout=found]').waitFor();
      await wait(440);
      assert.equal(await p.locator('a.pixy-scout').getAttribute('href'),'#/node/'+work);
      await shot(work);
      await tap('a.pixy-scout');
      await p.waitForURL('**/#/node/'+work);
      await spark.waitFor({state:'attached',timeout:3000});
      assert.equal(await spark.getAttribute('data-shape'),shape);
      await wait(mobile?1060:1310);
      assert.ok(await spark.evaluate(el=>getComputedStyle(el).pointerEvents==='none'));
      await shot(shape);
      await spark.waitFor({state:'detached'});
      await back();
      if (mobile && shape==='heart') await tap('#pixy');
    }
    assert.equal(await p.evaluate(()=>localStorage.getItem('palace-pixy-places-v1')),null);
    // The explicit guide can still show an earlier door without replaying a gift.
    await invite();
    await tap('[data-lead]');
    assert.equal(await p.locator('.pixy-found').getAttribute('href'),'#/node/bookworm');
    await tap('.pixy-found');
    await p.waitForURL('**/#/node/bookworm');
    await wait(520);
    assert.equal(await spark.count(),0);
    await p.goto(base+'/#/');
    await p.locator('.cosmos-page').waitFor({state:'attached'});
    assert.equal(await p.locator('#pixy,.pixy-spark').count(),0);
    // The previous room's scroll-to-link must not interrupt this greeting.
    await p.goto(base+'/#/realm/humanity');
    await invite();
    await tap('[data-lead]');
    assert.equal(await p.locator('.pixy-found').getAttribute('href'),'#/node/bookworm');
    await tap('.pixy-found');
    await p.waitForURL('**/#/node/bookworm');
    await wait(460);
    assert.equal(await spark.getAttribute('data-shape'),'heart');
    await p.evaluate(()=>scrollBy(0,100));
    await wait(190);
    assert.equal(await spark.count(),0);
    await p.goto(base+'/#/');
    await p.locator('.cosmos-page').waitFor({state:'attached'});
    // Going home clears this outing. Even an explicit request must respect reduced motion.
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.goto(base+'/#/realm/humanity');
    await invite();
    await tap('[data-lead]');
    assert.equal(await p.locator('.pixy-found').getAttribute('href'),'#/node/bookworm');
    await tap('.pixy-found');
    await p.waitForURL('**/#/node/bookworm');
    await wait(540);
    assert.equal(await spark.count(),0);
    assert.deepEqual(errors,[]);
    console.log(prefix,'new door on return, heart, infinity, repeat, storage, home and reduced motion passed');
  } catch(e) {
    console.log(prefix,p.url(),errors);
    await shot('error');
    throw e;
  } finally {await p.close();await b.close();}
}
for (const engine of process.env.RECORD?[chromium]:[chromium,webkit])
  await Promise.all([test(engine,false),test(engine,true)]);
