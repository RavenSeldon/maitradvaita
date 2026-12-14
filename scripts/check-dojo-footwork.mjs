import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4392';
const shots='/private/tmp/dojo-footwork-review';await mkdir(shots,{recursive:true});
const errors=[];
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();
 try{
  for(const [width,height] of [[390,844],[320,568],[844,390]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{
    localStorage.setItem('palace-welcomed-v1','yes');
    const fill=CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...rest){
     if(this.canvas.classList.contains('dojo-canvas')&&text==='YOU')window.playerPosition={x,y:y-48};
     return fill.call(this,text,x,y,...rest);
    };
   });
   await page.goto(origin+'/?dojo=2d#/node/motif-stillpoint-dojo');
   await page.locator('[data-dojo-begin]').click();
   const stick=page.locator('.dojo-stick'),b=await stick.boundingBox();
   assert(b&&b.y>=0&&b.y+b.height<=height,`${name} ${width}: stick fits ${JSON.stringify(b)}`);
   assert.equal(await page.locator('.dojo-dpad').isVisible(),false);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   const x=b.x+b.width/2,y=b.y+46;
   const start=await page.evaluate(()=>playerPosition);
   await page.mouse.move(x+20,y-20);await page.mouse.down();await page.waitForTimeout(140);
   const moved=await page.evaluate(()=>playerPosition);
   assert(moved.x>start.x+3&&moved.y<start.y-3,`${name}: diagonal motion`);
   await page.mouse.move(b.x-30,b.y-30);await page.mouse.up();await page.waitForTimeout(60);
   assert.equal(await stick.getAttribute('data-held'),'false');
   const stopped=await page.evaluate(()=>playerPosition);await page.waitForTimeout(120);
   assert.deepEqual(await page.evaluate(()=>playerPosition),stopped,'release outside clears movement');
   if(name==='chromium'&&width===390){
    const client=await page.context().newCDPSession(page);
    const gb=await page.locator('[data-action=guard]').boundingBox();
    const finger={id:1,x:x+24,y:y+20},guard={id:2,x:gb.x+gb.width/2,y:gb.y+gb.height/2};
    const before=await page.evaluate(()=>playerPosition);
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger]});
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger,guard]});
    await page.waitForTimeout(130);
    assert.equal(await page.locator('[data-action=guard]').getAttribute('aria-pressed'),'true');
    const during=await page.evaluate(()=>playerPosition);assert(during.x>before.x&&during.y>before.y,'stick moves while second finger guards');
    await client.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await page.waitForTimeout(60);
    assert.equal(await stick.getAttribute('data-held'),'false');
    assert.equal(await page.locator('[data-action=guard]').getAttribute('aria-pressed'),'false');
    const canceled=await page.evaluate(()=>playerPosition);await page.waitForTimeout(100);
    assert.deepEqual(await page.evaluate(()=>playerPosition),canceled);
   }
   await page.mouse.move(x+24,y);await page.mouse.down();
   await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
   assert.equal(await page.locator('.dojo').getAttribute('data-phase'),'paused');
   assert.equal(await stick.getAttribute('data-held'),'false');await page.mouse.up();
   assert.equal(await page.locator('.dojo-cue').isVisible(),false);
   await page.locator('[data-dojo-revise]').click();
   await page.locator('[data-dojo-footwork]').selectOption('arrows');await page.locator('[data-dojo-begin]').click();
   assert.equal(await stick.isVisible(),false);assert(await page.locator('.dojo-dpad').isVisible());
   await page.locator('[data-dojo-revise]').click();
   await page.locator('[data-dojo-footwork]').selectOption('stick');await page.locator('[data-dojo-pace]').selectOption('step');
   await page.locator('[data-dojo-begin]').click();assert.equal(await stick.isVisible(),false);
   for(let i=0;i<75;i++){
    if(await page.locator('[data-dojo-cue-title]').textContent()==='IMPACT NEAR')break;
    await page.locator('[data-dojo-beat]').click();
   }
   assert.equal(await page.locator('[data-dojo-cue-title]').textContent(),'IMPACT NEAR');
   await page.locator('[data-action=guard]').click();await page.locator('[data-dojo-beat]').click();await page.locator('[data-dojo-beat]').click();
   assert.equal(await page.locator('[data-dojo-cue-title]').textContent(),'COUNTER READY');
   // Inspect the real 3D composition with the same controller and cue.
   await page.goto(origin+'/#/node/motif-stillpoint-dojo');
   await page.locator('.dojo-stage[data-renderer="3d"]').waitFor();
   await page.locator('[data-dojo-begin]').click();
   await page.screenshot({path:`${shots}/${name}-${width}.png`});
   await page.locator('[data-dojo-pause]').click();
   console.log(`PASS ${name} ${width}: stick, diagonal drag, outside release, blur, arrows, step-mode timing and counter cues`);
   await page.close();
  }
 }finally{await browser.close();}
}
assert.deepEqual(errors,[]);console.log(`Screenshots: ${shots}`);
