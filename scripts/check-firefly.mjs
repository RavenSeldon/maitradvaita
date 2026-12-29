import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const {chromium,webkit} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4387';
const dir = process.env.SHOTS || '../firefly';
await mkdir(dir,{recursive:true});
for (const engine of [chromium,webkit]) {
  const browser = await engine.launch();
  try {
    for (const [width,height] of [[390,844],[1366,850],[320,667]]) {
      const p = await browser.newPage({viewport:{width,height},hasTouch:width<800,reducedMotion:'reduce'});
      const errors=[], failures=[];
      p.on('pageerror', e=>errors.push(e.message));
      p.on('response',r=>{if(r.status()>=400) failures.push(r.url());});
      p.setDefaultTimeout(10000);
      const tap = selector => width<800 ? p.locator(selector).tap() : p.locator(selector).click();
      const shot = async tag=>{
        await p.evaluate(()=>document.fonts.ready);
        await p.waitForTimeout(130);
        await p.screenshot({path:dir+'/'+engine.name()+'-'+width+'-'+tag+'.png'});
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      };
      const marker = p.locator('#reading-firefly');
      const quote = p.locator('.echo-reading blockquote').first();
      const lines = () => quote.evaluate(el=>{
        const range = document.createRange();
        range.selectNodeContents(el.firstChild);
        return Array.from(range.getClientRects(),r=>({y:r.top+r.height/2,x:r.left+r.width/2}));
      });
      const index = async ()=>{
        const box=await marker.boundingBox();
        return (await lines()).findIndex(r=>Math.abs(r.y-box.y-box.height/2)<3);
      };
      await p.goto(origin+'/#/reading/motif-manjushri/motif-honest-mirror/all');
      await quote.waitFor();
      await p.evaluate(()=>document.fonts.ready);
      await tap('#red-thread');
      await shot('switch');
      assert.ok(await p.locator('#firefly-hint').evaluate(e=>
        e.clientHeight<=2*parseFloat(getComputedStyle(e).lineHeight)+1 && e.scrollWidth<=e.clientWidth+1
      ),'The two lines of guidance should fit even at 320px');
      assert.equal(await marker.count(),0);
      const text = await quote.textContent();
      await tap('[data-firefly-switch]');
      await marker.waitFor();
      await quote.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      const row = (await lines())[1];
      assert.ok(row);
      if (width<800) await p.touchscreen.tap(row.x,row.y); else await p.mouse.click(row.x,row.y);
      await shot('marked');
      assert.equal(await index(),1);
      assert.equal(await quote.textContent(),text);
      assert.equal(await marker.evaluate(e=>e.getAnimations({subtree:true}).length),0);
      // Selection and copy must leave the marker in place.
      await quote.evaluate(el=>{
        const selection=window.getSelection();
        selection.selectAllChildren(el);
      });
      await p.keyboard.press('j');
      assert.equal(await index(),1);
      await p.evaluate(()=>window.getSelection().removeAllRanges());
      await p.keyboard.press('k');
      assert.equal(await index(),0);
      await p.keyboard.press('j');
      assert.equal(await index(),1);
      await p.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}));
      await tap('#red-thread');
      await shot('find');
      await tap('[data-firefly-return]');
      assert.equal(await index(),1);
      assert.ok(await marker.evaluate(el=>el.getBoundingClientRect().bottom<document.querySelector('.wayfinder').getBoundingClientRect().top));
      assert.equal(await marker.evaluate(e=>e.getAnimations({subtree:true}).length),0);
      if (width===390) {
        await p.emulateMedia({reducedMotion:'no-preference'});
        if (await p.locator('body.still').count()) await tap('#still');
        await tap('#red-thread');
        await tap('[data-firefly-return]');
        assert.equal(await marker.evaluate(e=>getComputedStyle(e,'::before').animationName),'firefly-return');
        await p.waitForTimeout(820);
        assert.equal(await marker.evaluate(e=>e.getAnimations({subtree:true}).length),0);
        await tap('#still');
        await p.emulateMedia({reducedMotion:'reduce'});
      }
      await tap('#search-open');
      await p.locator('#search-input').pressSequentially('jk');
      assert.equal(await p.locator('#search-input').inputValue(),'jk');
      await p.keyboard.press('Escape');
      assert.equal(await index(),1);
      await p.setViewportSize({width:width===1366?390:760,height});
      await p.waitForTimeout(160);
      assert.ok(await index()>=0);
      await p.setViewportSize({width,height});
      await p.waitForTimeout(160);
      assert.equal(await index(),1);
      await tap('.echo-reading figure:first-child figcaption a');
      await p.locator('.lore-verse').waitFor();
      await tap('.lore-verse p:first-child');
      assert.equal(await p.locator('.lore-verse #reading-firefly').count(),1);
      await shot('blade');
      await p.goBack();
      await marker.waitFor();
      assert.equal(await index(),1);
      await tap('#red-thread');
      await tap('[data-firefly-switch]');
      assert.equal(await marker.count(),0);
      await quote.click();
      assert.equal(await marker.count(),0);
      await tap('#red-thread');
      await tap('#thread-panel a[href="#/"]');
      await p.locator('.threshold-mobile-entry').waitFor();
      assert.equal(await p.locator('#reading-firefly,#thread-panel,#red-thread').count(),0);
      assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);
      console.log(engine.name(),width,'Firefly, steps, return, resize, search, Back, off and frozen entrance passed');
      await p.close();
    }
  } finally {await browser.close();}
}
