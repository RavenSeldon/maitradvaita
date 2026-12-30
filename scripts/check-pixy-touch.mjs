// Run against a local preview. Chromium's touch protocol supplies actual
// finger sequences, including capture, compatibility clicks and cancellation.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base=process.env.PALACE_URL || 'http://127.0.0.1:4387';
const dir=process.env.SHOTS || '../pixy-touch-checks';
await mkdir(dir,{recursive:true});
const b=await chromium.launch();
const size={width:390,height:844};
const recording=process.env.RECORD?{dir,size}:undefined;
const p=await b.newPage({viewport:size,deviceScaleFactor:3,isMobile:true,hasTouch:true,recordVideo:recording});
p.setDefaultTimeout(6000);
const cdp=await p.context().newCDPSession(p);
const errors=[];
p.on('pageerror',e=>errors.push(e.message));
const point=async s=>{
  const b=await p.locator(s).first().boundingBox();
  return {x:b.x+b.width/2,y:b.y+b.height/2};
};
const finger=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[pt]:[]});
const wait=t=>p.waitForTimeout(t);
const shot=name=>p.screenshot({path:dir+'/'+name+'.png',scale:'css'});
async function slide(a,b,n=12) {
  for(let i=1;i<=n;i++) {
    const f=i/n;
    await finger('touchMove',{x:a.x+f*(b.x-a.x),y:a.y+f*(b.y-a.y)});
    await wait(13);
  }
}
const tap=async s=>{const {x,y}=await point(s);await p.touchscreen.tap(x,y);};
try {
  await p.goto(base+'/?pixy=guide#/realm/humanity');
  await p.locator('#pixy-panel[open]').waitFor();
  await wait(450);
  await p.tap('[data-motion]');
  await wait(560);
  await p.tap('[data-accompany]');
  await wait(1050);
  const start=await point('#pixy'),end={x:104,y:440};
  await finger('touchStart',start);
  await slide(start,end,24);await wait(230);
  const lifted=await point('#pixy');
  assert.ok(Math.abs(lifted.x-end.x)<9 && lifted.y<end.y-38,JSON.stringify({start,lifted}));
  await shot('lift');
  await slide(end,{x:235,y:380},7);
  await finger('touchEnd');
  await wait(540);
  assert.ok((await point('#pixy')).x>240);
  assert.equal(await p.locator('#pixy-panel[open]').count(),0);
  await finger('touchStart',await point('#pixy'));
  await finger('touchCancel');
  const call=()=>p.touchscreen.tap(100,263);
  await call();await wait(640);
  await p.locator('[data-scout=called]').waitFor();
  assert.equal(await p.locator('[data-reply]').count(),0);
  await call();await p.locator('[data-reply=loop]').waitFor();await wait(800);
  await call();await p.locator('[data-reply=tumble]').waitFor();await wait(1080);
  console.log('Thumb lift, flick, cancellation, single call, loop, tumble passed');
  await tap('#pixy');await p.tap('[data-play]');await wait(1150);
  await tap('[data-pet]');await wait(1120);
  assert.match(await p.locator('[data-hint]').innerText(),/♥/);
  let from=await point('[data-pet]');
  await finger('touchStart',from);
  for (const i of [6,1,3,5,4,0,2]) {
    const to=await point('[data-star="'+i+'"]');
    await slide(from,to,17);
    if (i===3) await shot('thread');
    from=to;
  }
  await slide(from,{x:64,y:415},5);
  await finger('touchEnd');
  await wait(1300);
  assert.equal(await p.locator('[data-star][aria-pressed=true]').count(),7);
  assert.ok(Math.abs((await point('[data-pet]')).x-195)<12);
  await shot('seal');
  if (!recording) {
    await p.setViewportSize({width:844,height:390});
    await wait(350);
    assert.equal(await p.locator('[data-star][aria-pressed=true]').count(),7);
    await shot('rotated');
    await p.setViewportSize(size);
    await wait(350);
  }
  await p.tap('[data-door]');
  await p.waitForURL('**/#/realm/humanity');
  await p.locator('#pixy[data-mobile=perched]').waitFor();
  console.log('Pet, continuous seven-star stroke, centre, door passed');
  const idle=async()=>{
    assert.ok(await p.locator('#pixy[data-mobile=perched]').isVisible());
    assert.equal(await p.locator('[data-scout],.pixy-scout,#pixy-thread').count(),0);
  };
  const fly=async()=>{
    await p.tap('#red-thread');await p.tap('[data-call-pixy]');await p.tap('[data-accompany]');
    await p.locator('#pixy').waitFor();
  };
  await wait(3900);await idle();
  await call();await wait(260);await idle();
  await shot('perched');
  const perch=await point('#pixy');
  await finger('touchStart',perch);
  await slide(perch,end);
  await finger('touchEnd');
  await wait(550);
  assert.ok(await p.locator('#pixy[data-mobile=companion]').isVisible());
  assert.equal(await p.locator('#pixy-panel[open]').count(),0);
  await p.evaluate(()=>window.scrollBy(0,80));
  await wait(230);
  assert.ok(await p.evaluate(()=>scrollY>0));
  await idle();
  await wait(2400);await idle();
  await p.emulateMedia({reducedMotion:'reduce'});
  await fly();
  const rest=await point('#pixy');
  await wait(310);assert.deepEqual(await point('#pixy'),rest);
  await p.goto(base+'/#/');
  await p.locator('.cosmos-page').waitFor({state:'attached'});
  assert.equal(await p.locator('#pixy,[data-call-pixy],#pixy-panel').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Idle, ignored taps, scroll to perch, reduced motion and home passed');
} catch(e) {
  console.log(errors);
  await shot('failure');
  throw e;
} finally {await p.close();await b.close();}
