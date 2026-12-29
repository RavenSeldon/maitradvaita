import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = process.env.PALACE_URL || 'http://127.0.0.1:4387';
const shots = process.env.SHOTS || '../home';
await mkdir(shots,{recursive:true});
for (const engine of [chromium,webkit]) {
  const browser=await engine.launch();
  try {
    for(const [width,height] of [[390,844],[1440,950],[320,667],[768,1024],[1280,720],[850,390]]) {
      const errors=[];
      const p=await browser.newPage({viewport:{width,height},hasTouch:width<900});
      p.on('pageerror',e=>errors.push(e.message));
      p.setDefaultTimeout(6000);
      await p.route(/^https:/,r=>r.abort());
      const capture=async state=>{
        await p.evaluate(()=>document.fonts.ready);
        await p.waitForTimeout(260);
        await p.screenshot({path:shots+'/'+engine.name()+'-'+width+'-'+state+'.png'});
      };
      const tap=async l=>width<900?l.tap():l.click();
      await p.goto(url);
      const top=p.locator('.threshold-mobile-entry');
      await top.waitFor();
      await capture('entry');
      assert.equal(await p.locator('.threshold').evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
      assert.ok(await top.locator('button').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight));
      await p.keyboard.press('/');
      assert.equal(await p.locator('#search-dialog').isVisible(),false);
      await tap(top.locator('[data-knock]'));
      await p.locator('.threshold-answer').waitFor();
      await capture('paths');
      assert.ok(await p.locator('.threshold-answer').evaluate(e=>e.getBoundingClientRect().top<innerHeight/2));
      await tap(top.locator('button'));
      await p.locator('.threshold').waitFor({state:'detached'});
      await capture('land');
      assert.equal(await p.evaluate(()=>document.activeElement.id),'cosmos-title');
      const field=p.locator('.cosmos-field');
      await field.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
      await capture('map');
      assert.equal(await p.locator('.realm-star').count(),7);
      for(const a of await p.locator('.realm-star,.sanctum').all()){
        await a.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
        assert.ok(await a.evaluate(e=>{
          const r=e.getBoundingClientRect();
          return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }),await a.getAttribute('href'));
      }
      await p.locator('.author-wheel-controls').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
      await capture('wheel');
      const wheel=p.locator('.cosmos-intro .author-wheel');
      assert.equal(await wheel.locator('.author-star').count(),22);
      const next=wheel.getByRole('button',{name:'Next constellation portrait'});
      await tap(next);
      assert.equal(await wheel.getAttribute('data-wheel-index'),'1');
      await tap(wheel.locator('[data-portrait-enlarge]'));
      await p.locator('.author-portrait-focus[open]').waitFor();
      await p.keyboard.press('Escape');
      await p.locator('.author-portrait-focus[open]').waitFor({state:'detached'});
      await tap(p.locator('[data-map]'));
      assert.equal(await p.evaluate(()=>document.activeElement.id),'cosmos-title');
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      assert.deepEqual(errors,[]);
      console.log(engine.name(),width,'pass');
      await p.close();
    }
  } finally {await browser.close();}
}
