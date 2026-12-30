import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin=process.env.PALACE_URL || 'http://127.0.0.1:4387';
const dir=process.env.SHOTS || '../pixy-checks';
await mkdir(dir,{recursive:true});
for (const engine of [chromium,webkit]) {
  const browser=await engine.launch();
  try {
    for (const [width,height] of [[1366,850],[390,844],[320,640],[844,390]]) {
      const touch=width<900;
      const p=await browser.newPage({viewport:{width,height},hasTouch:touch,reducedMotion:touch?'reduce':'no-preference'});
      p.setDefaultTimeout(6000);
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      const shot=async name=>{
        await p.waitForTimeout(150);
        await p.screenshot({path:dir+'/'+engine.name()+'-'+width+'-'+name+'.png'});
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      };
      const tap=s=>touch?p.locator(s).tap():p.locator(s).click();
      const invite=async()=>{
        if (!touch) return tap('#pixy');
        await p.locator('#red-thread[data-pixy=ember]').waitFor();
        assert.equal(await pet.isVisible(),false);
        await tap('#red-thread');
        await tap('[data-call-pixy]');
      };
      const pet=p.locator('#pixy'), panel=p.locator('#pixy-panel');
      await p.goto(origin+'/#/reading/motif-manjushri/motif-honest-mirror/all');
      await p.locator('.echo-reading blockquote').first().waitFor();
      await p.evaluate(()=>document.fonts.ready);
      assert.equal(await pet.count(),0);
      await tap('#red-thread');
      await tap('[data-firefly-switch]');
      await p.keyboard.press('j');
      await tap('#red-thread');
      await tap('[data-call-pixy]');
      await panel.waitFor();
      await shot('guide');
      await tap("#pixy-panel [data-close]");
      await panel.waitFor({state:"hidden"});
      await invite();
      await tap('[data-line]');
      await p.locator(touch?'#reading-firefly':'#pixy.pixy-reading').waitFor();
      await shot('line');
      const mark=()=>p.locator('#reading-firefly').evaluate(el=>[el.style.top,el.parentNode.textContent]);
      const before=await mark();
      await invite();
      await tap('[data-play]');
      assert.equal(await p.locator('#pixy-panel [data-motion]').isVisible(),!touch);
      await shot('grove');
      await tap('[data-pet]');
      await shot('joy');
      await p.keyboard.press('Escape');
      assert.deepEqual(await mark(),before);
      await invite();
      await tap('[data-play]');
      for (const i of [1,4,6,5,0,3,2]) await tap('[data-star="'+i+'"]');
      assert.equal(await panel.locator('[data-star][aria-pressed=true]').count(),7);
      await shot('seal');
      await tap('[data-reset]');
      assert.equal(await panel.locator('[aria-pressed=true]').count(),0);
      await p.locator('[data-star="2"]').press('Enter');
      await tap('[data-door]');
      await p.waitForURL('**/#/realm/humanity');
      await p.locator('[data-gallery=humanity]').waitFor();
      await invite();
      await tap('[data-lead]');
      assert.equal(await p.locator('.pixy-found').getAttribute('href'),'#/node/bookworm');
      if(touch) assert.equal(await p.locator('#pixy-thread').count(),0);
      await shot('found');
      await tap('.pixy-found');
      await p.waitForURL('**/#/node/bookworm');
      await pet.waitFor({state:touch?'attached':'visible'});
      await p.evaluate(()=>location.hash='#/');
      await p.locator('.cosmos-page').waitFor({state:'attached'});
      assert.equal(await p.locator('#pixy,#pixy-panel,[data-call-pixy]').count(),0);
      await p.goto(origin+'/?pixy=grove#/realm/ariela');
      await panel.locator('[data-pool]').waitFor();
      if (!touch) {
        await tap('#pixy-panel [data-motion]');
        await p.waitForTimeout(400);
        const start=await p.locator('[data-pet]').boundingBox();
        await p.mouse.move(start.x+start.width/2,start.y+start.height/2);
        await p.mouse.down();
        for (const i of [1,3,4]) {
          const b=await p.locator('[data-star="'+i+'"]').boundingBox();
          await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:8});
        }
        await p.mouse.up();
        assert.ok(await panel.locator('[aria-pressed=true]').count()>=3);
        await shot('motion');
        await p.emulateMedia({reducedMotion:'reduce'});
        await panel.locator('[data-motion]').waitFor({state:'hidden'});
      }
      await tap('#pixy-panel [data-close]');
      await invite();
      await tap('[data-rest]');
      assert.equal(await pet.count(),0);
      await p.reload();
      await p.locator('#red-thread').waitFor();
      assert.equal(await pet.count(),0);
      assert.deepEqual(errors,[]);
      await p.close();
      console.log(engine.name(),width,'reading, play, stars, reset, doors, frozen home, rest passed');
    }
  } finally { await browser.close(); }
}
