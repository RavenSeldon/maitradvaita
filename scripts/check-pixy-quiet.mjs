// Exercise real inactivity and check that an idle phone does no puppet work.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base=process.env.PALACE_URL || 'http://127.0.0.1:4387';
const dir=process.env.SHOTS || '../pixy-quiet-checks';
await mkdir(dir,{recursive:true});
async function test(engine) {
  const browser=await engine.launch();
  try {
    const size={width:390,height:844};
    const p=await browser.newPage({viewport:size,deviceScaleFactor:2,isMobile:true,hasTouch:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(6000);
    await p.addInitScript(()=>{
      window.petFrames=0;
      const clear=CanvasRenderingContext2D.prototype.clearRect;
      CanvasRenderingContext2D.prototype.clearRect=function(...args){
        if (this.canvas.closest('#pixy')) window.petFrames++;
        return clear.apply(this,args);
      };
    });
    const shot=name=>p.screenshot({path:dir+'/'+engine.name()+'-'+name+'.png',scale:'css'});
    const frames=()=>p.evaluate(()=>window.petFrames);
    const guide=async()=>{await p.tap('#red-thread');await p.tap('[data-call-pixy]');};
    const idle=async()=>{
      await p.locator('#pixy[data-mobile=perched]').waitFor();
      // The approach continues briefly after flight ends. Once settled,
      // her glow should need no additional canvas drawing.
      await p.waitForTimeout(2100);
      assert.ok(await p.locator('#pixy[data-mobile=perched]').isVisible());
      assert.equal(await p.locator('.pixy-scout,#pixy-thread').count(),0);
      const a=await frames();
      await p.waitForTimeout(380);
      assert.equal(await frames(),a);
    };
    await p.goto(base+'/?pixy=guide#/realm/humanity');
    await p.locator('#pixy-panel[open]').waitFor();
    await shot('guide');
    const mode=await p.locator('[data-motion]').textContent();
    await p.tap('[data-accompany]');
    await p.waitForTimeout(950);
    assert.ok(await frames()>1);
    await shot('play');
    await p.locator('#pixy[data-mobile=perched]').waitFor({timeout:14500});
    await idle();
    await shot('rest');
    await guide();
    assert.equal(await p.locator('[data-motion]').textContent(),mode);
    if (mode==='Wake wings') await p.tap('[data-motion]');
    await p.tap('[data-lead]');
    await p.locator('#pixy-thread').waitFor({state:'attached'});
    await p.waitForTimeout(1100);
    await idle();
    assert.equal(await p.locator('.pixy-found').count(),1);
    await p.touchscreen.tap(55,216);
    assert.equal(await p.locator('.pixy-found').count(),0);
    await p.goto(base+'/#/reading/motif-manjushri/motif-honest-mirror/all');
    await p.tap('#red-thread');await p.tap('[data-firefly-switch]');
    await p.locator('#reading-firefly').waitFor();
    await idle();
    const witness=await p.locator('#reading-firefly').evaluate(el=>{
      const range=document.createRange();
      range.selectNodeContents(el.parentNode);
      const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
      return [getComputedStyle(el).pointerEvents,getComputedStyle(el,'::before').animationName,sel.toString().length];
    });
    assert.deepEqual(witness.slice(0,2),['none','none']);
    assert.ok(witness[2]>0);
    await p.goto(base+'/#/');
    await p.locator('.cosmos-page').waitFor({state:'attached'});
    assert.equal(await p.locator('#pixy,#pixy-panel,[data-pixy],#pixy-thread,#reading-firefly').count(),0);
    assert.deepEqual(errors,[]);
    console.log(engine.name(),'idle return, stopped drawing, previous motion setting, door dismissal, selectable text and home passed');
  } finally {await browser.close();}
}
await Promise.all([test(chromium),test(webkit)]);
