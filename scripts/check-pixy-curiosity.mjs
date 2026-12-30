// Watch the same encounter on both sides of the touch policy.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base=process.env.PALACE_URL || 'http://127.0.0.1:4387';
const dir=process.env.SHOTS || '../pixy-curiosity';
await mkdir(dir,{recursive:true});
async function visit(engine,mobile) {
  const b=await engine.launch();
  const prefix=engine.name()+(mobile?'-phone':'-desktop');
  const viewport=mobile?{width:390,height:844}:{width:1280,height:800};
  const recordVideo=process.env.RECORD?{dir:dir+'/'+prefix,size:viewport}:undefined;
  const p=await b.newPage({viewport,recordVideo,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(6000);
  const wait=ms=>p.waitForTimeout(ms);
  const shot=id=>p.screenshot({path:dir+'/'+prefix+'-'+id+'.png',scale:'css'});
  const pet=p.locator('#pixy');
  const state=s=>p.locator('#pixy[data-scout='+s+']').waitFor();
  const tap=s=>mobile?p.tap(s):p.click(s);
  try {
    await p.goto(base+'/?pixy=guide#/node/bookworm');
    await p.locator('#pixy-panel[open]').waitFor();await wait(600);
    await tap('[data-accompany]');
    await state('seeking');await wait(360);
    await shot('noticed');
    await state('found');await wait(540);
    const door=p.locator('a.pixy-scout');
    assert.equal(await door.getAttribute('href'),'#/reading/bookworm');
    await shot('dip');
    assert.equal(await door.evaluate(a=>{
      const d=a.getBoundingClientRect(),pet=document.querySelector('#pixy').getBoundingClientRect();
      return a.contains(document.elementFromPoint(d.x+d.width/2,d.y+d.height/2)) &&
        (pet.bottom<=d.top || pet.top>=d.bottom || pet.right<=d.left || pet.left>=d.right);
    }),true);
    if(mobile) {
      await state('chasing');await wait(970);await shot('chase');
    }
    const rect=await pet.boundingBox(),x=rect.x+24,y=rect.y+24;
    // The emulator exposes native long touches through Chromium's input protocol.
    if (engine===chromium || !mobile) {
      const session=mobile?await p.context().newCDPSession(p):null;
      if(mobile) await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      else {await p.mouse.move(x,y);await p.mouse.down();}
      await p.locator('[data-reply=cuddle]').waitFor();
      await wait(350);await shot('cuddle');
      if (mobile) await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      else {await p.mouse.up();await p.mouse.move(60,380);}
      await wait(520);
      assert.equal(await p.locator('dialog[open]').count(),0);
      // A second deliberate hold earns a reply. Releasing must not open
      // the controls and the extra light should remove itself.
      const second=await pet.boundingBox();
      const point={x:second.x+31,y:second.y+24};
      if(mobile) await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
      else {await p.mouse.move(point.x,point.y);await p.mouse.down();}
      await p.locator('#pixy[data-reply=nuzzle] .pixy-spark[data-shape=heart]').waitFor();
      if(mobile) await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      else await p.mouse.up();
      await wait(mobile?1040:1290);await shot('nuzzle');
      await p.locator('.pixy-spark').waitFor({state:'detached'});
      assert.equal(await p.locator('dialog[open]').count(),0);
    }
    assert.ok(p.url().endsWith('#/node/bookworm'));
    await p.goto(base+'/#/realm/humanity');
    if (mobile) {
      await p.locator('#pixy[data-mobile=perched]').waitFor();
      await wait(1000);
      assert.ok(await pet.isVisible());
    } else {
      await state('found');
      const first=await door.getAttribute('href');
      await shot('first');
      await door.waitFor({state:'detached'});
      await p.locator('#pixy[data-scout=found]').waitFor({timeout:12000});
      assert.notEqual(await door.getAttribute('href'),first);
      await shot('second');
      await p.keyboard.press('Escape');
      assert.equal(await door.count(),0);
    }
    await p.goto(base+'/#/');
    await p.locator('.cosmos-page').waitFor({state:'attached'});
    assert.equal(await p.locator('#pixy,.pixy-mote,.pixy-scout').count(),0);
    assert.deepEqual(errors,[]);
    console.log(prefix,'signal, safe landing, room transition, dismissal and home passed');
  } catch(e) {
    await shot('error');
    console.log(prefix,errors,await pet.getAttribute('data-scout',{timeout:500}).catch(()=>null));
    throw e;
  } finally {await p.close();await b.close();}
}
for(const engine of process.env.RECORD?[chromium]:[chromium,webkit])
  await Promise.all([visit(engine,false),visit(engine,true)]);
