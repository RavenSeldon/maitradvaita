import assert from 'node:assert/strict';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4392';
const shots=await mkdtemp(join(tmpdir(),'cyberdojo-mobile-'));
const errors=[];
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();
 try {
  for(const [width,height] of [[390,844],[320,568],[844,390]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{
    localStorage.setItem('palace-welcomed-v1','yes');
    const fill=CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...rest){
     if(this.canvas.classList.contains('dojo-canvas')&&text==='YOU') window.playerPosition={x,y:y-48};
     return fill.call(this,text,x,y,...rest);
    };
   });
   await page.goto(origin+'/#/node/motif-stillpoint-dojo');
   await page.locator('.dojo').waitFor();
   // Every choice reveals its trade-offs before the player commits.
   for(const vow of ['anchor','echo','feather']){
    await page.locator(`[name=dojo-vow][value=${vow}]`).check();
    assert(await page.locator('.dojo-vow:has(input:checked) .dojo-gain').isVisible());
   }
   await page.locator('[data-dojo-pace]').selectOption('step');
   await page.locator('[data-dojo-begin]').click();
   assert.equal(await page.locator('.wayfinder').isVisible(),false);
   await page.locator('.dojo-stage[data-renderer="3d"]').waitFor();
   const canvas=await page.locator('.dojo-webgl').boundingBox();
   assert(canvas.height>=200 && canvas.y>=0 && canvas.y+canvas.height<=height+1,`floor clipped: ${name} ${width} ${JSON.stringify(canvas)}`);
   for(const selector of ['[data-move]','[data-action=strike]','[data-action=guard]','[data-action=dodge]','[data-action=laugh]','[data-dojo-pause]']){
    for(const button of await page.locator(selector).all()){
     const b=await button.boundingBox();
     assert(b.width>=44 && b.height>=44,`small touch target ${name} ${width}: ${selector} ${JSON.stringify(b)}`);
     assert(b.x>=0 && b.x+b.width<=width+1 && b.y>=0 && b.y+b.height<=height+1,`control outside viewport ${name} ${width}: ${selector} ${JSON.stringify(b)}`);
    }
   }
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.locator('[data-action=guard]').tap();
   assert.equal(await page.locator('[data-action=guard]').getAttribute('aria-pressed'),'true');
   await page.screenshot({path:join(shots,`${name}-${width}-guard.png`)});
   await page.locator('[data-action=guard]').tap();
   await page.locator('[data-action=strike]').tap();
   await page.screenshot({path:join(shots,`${name}-${width}-strike.png`)});
   await page.locator('[data-dojo-pause]').tap();
   assert.equal(await page.locator('.dojo').getAttribute('data-phase'),'paused');
   await page.locator('[data-dojo-pause]').tap();
   if(name==='chromium'&&width===390){
    // Exercise the shared input controller with the deterministic illustrated fallback.
    await page.goto(origin+'/?dojo=2d#/node/motif-stillpoint-dojo');
    await page.locator('.dojo').waitFor();
    await page.locator('[data-dojo-pace]').selectOption('live');
    await page.locator('[data-dojo-footwork]').selectOption('arrows');
    await page.locator('[data-dojo-begin]').tap();
    const client=await page.context().newCDPSession(page);
    const r=await page.locator('[data-move=right]').boundingBox(),g=await page.locator('[data-action=guard]').boundingBox();
    const right={id:1,x:r.x+r.width/2,y:r.y+r.height/2},guard={id:2,x:g.x+g.width/2,y:g.y+g.height/2};
    const before=await page.evaluate(()=>playerPosition.x);
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[right]});
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[right,guard]});
    await page.waitForTimeout(180);
    assert.equal(await page.locator('[data-action=guard]').getAttribute('aria-pressed'),'true');
    assert(await page.evaluate(x=>playerPosition.x>x+5,before),'two-finger movement plus guard must move');
    await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.waitForTimeout(80);
    const stopped=await page.evaluate(()=>playerPosition.x);
    await page.waitForTimeout(160);
    assert.equal(await page.locator('[data-action=guard]').getAttribute('aria-pressed'),'false');
    assert(Math.abs(await page.evaluate(()=>playerPosition.x)-stopped)<.1,'release clears movement');
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[right,guard]});
    await page.waitForTimeout(80);
    await client.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
    await page.waitForTimeout(80);
    const canceled=await page.evaluate(()=>playerPosition.x);
    await page.waitForTimeout(100);
    assert.equal(await page.locator('[data-action=guard]').getAttribute('aria-pressed'),'false');
    assert(Math.abs(await page.evaluate(()=>playerPosition.x)-canceled)<.1,'cancellation clears movement');
    await page.locator('[data-dojo-pause]').tap();
   }
   console.log(`PASS ${name} ${width}x${height}: full floor, 44px controls, readable vows, guard/strike, pause${name==='chromium'&&width===390?', simultaneous touch and cancellation':''}`);
   await page.close();
  }
 } finally {await browser.close();}
}
assert.deepEqual(errors,[]);
console.log(`Screenshots: ${shots}`);
