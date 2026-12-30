// A hidden sprite, a visible but empty canvas, and a blocked touch target all
// look like a lost companion. Check all three across one uninterrupted trip.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base=process.env.PALACE_URL || 'http://127.0.0.1:4387';
const dir=process.env.SHOTS || '../pixy-presence-checks';
await mkdir(dir,{recursive:true});
async function trip(engine) {
  const browser=await engine.launch();
  const size={width:390,height:844};
  const options={viewport:size,isMobile:true,hasTouch:true,deviceScaleFactor:2};
  const p=await browser.newPage(options);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(7000);
  const wait=n=>p.waitForTimeout(n);
  const shot=label=>p.screenshot({path:dir+'/'+engine.name()+'-'+label+'.png',scale:'css'});
  const menu=async()=>{await p.tap('#red-thread');await p.tap('[data-call-pixy]');};
  const pet=p.locator('#pixy');
  const check=async(label,mode='perched')=>{
    await p.locator('#pixy[data-mobile='+mode+']').waitFor();
    await wait(480);
    const result=await pet.evaluate(el=>{
      const rect=el.getBoundingClientRect(),canvas=el.querySelector('canvas');
      const center=document.elementFromPoint(rect.x+24,rect.y+24);
      const pixels=canvas.getContext('2d').getImageData(110,110,44,44).data;
      return {
        visible:getComputedStyle(canvas).visibility==='visible' && +getComputedStyle(el).opacity>.9,
        lit:pixels.some((v,i)=>i%4===3 && v>180),
        fits:rect.left>=0 && rect.right<=innerWidth && rect.top>=0 && rect.bottom<=innerHeight,
        reachable:el.contains(center),mode:el.dataset.mobile
      };
    });
    await shot(label);
    assert.deepEqual(result,{visible:true,lit:true,fits:true,reachable:true,mode},label+' '+JSON.stringify(result));
  };
  try {
    await p.goto(base+'/#/realm/humanity');
    await menu();
    await p.tap('#pixy-panel [data-close]');
    await p.locator('#red-thread[data-pixy=ember]').waitFor();
    assert.ok(!await pet.isVisible());
    await menu();
    await p.tap('[data-accompany]');
    // A first tap on text, open space or a control must not end free roam.
    await p.touchscreen.tap(108,289);
    await p.locator('#pixy[data-scout=called]').waitFor();
    await check('first-tap','companion');
    await p.touchscreen.tap(9,370);
    await check('margin','companion');
    await p.tap('#layers-open');
    await p.locator('#layers-panel').waitFor();
    await p.tap('#layers-open');
    await check('control','companion');
    await p.touchscreen.tap(95,267);
    await p.locator('#pixy[data-scout=called]').waitFor();
    await p.evaluate(()=>scrollBy(0,2));
    assert.equal(await p.evaluate(()=>scrollY),2);
    await check('tiny-scroll','companion');
    await p.tap('#main a[href="#/node/bookworm"]:visible');
    await p.waitForURL('**/#/node/bookworm');
    await check('door');
    await pet.tap();
    await check('wake','companion');
    await p.evaluate(()=>scrollBy(0,240));
    await check('scroll');
    for (const viewport of [{width:844,height:390},{width:320,height:640},size]) {
      await p.setViewportSize(viewport);
      await check('rotate-'+viewport.width);
    }
    await p.reload();
    await check('reload');
    await p.goto(base+'/xi/measure/');
    await check('street');
    await p.goto(base+'/#/node/bookworm');
    await check('return');
    await p.emulateMedia({reducedMotion:'reduce'});
    await pet.tap();
    await check('reduced','companion');
    await pet.tap();
    await p.tap('[data-rest]');
    assert.equal(await pet.count(),0);
    await p.reload();
    await p.locator('#red-thread').waitFor();
    await wait(350);
    assert.equal(await pet.count(),0);
    await p.goto(base+'/#/');
    await p.locator('.cosmos-page').waitFor({state:'attached'});
    assert.equal(await p.locator('#pixy,#pixy-panel,[data-pixy],#pixy-thread').count(),0);
    assert.deepEqual(errors,[]);
    console.log(engine.name(),'invitation, scroll, door, tap, rotation, reload, street, reduced motion, dismissal and home passed');
  } catch(error) {
    await shot('failure');
    console.log(engine.name(),errors,p.url());
    throw error;
  } finally {await browser.close();}
}
for (const engine of [chromium,webkit]) await trip(engine);
