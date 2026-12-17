import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const out=resolve(process.env.DOJO_REVIEW_SHOTS||'/tmp');
const dist=resolve('dist');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
for (const [name,engine] of [['chromium',chromium],['webkit',webkit]]) {
  const browser=await engine.launch({headless:true});
  try {
    for (const width of [320,1100]) {
      const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
      const errors=[]; p.on('pageerror',e=>errors.push(e.message));
      await p.route('https://palace.test/**',async route=>{
        const path=new URL(route.request().url()).pathname;
        let file=resolve(dist,'.'+(path.endsWith('/')?path+'index.html':path));
        if(!file.startsWith(dist+'/'))return route.abort();
        try{await route.fulfill({status:200,contentType:mime[extname(file)]||'application/octet-stream',body:await readFile(file)});}
        catch{await route.fulfill({status:404,body:'Not found'});}
      });
      await p.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
      await p.goto('https://palace.test/#/node/motif-stillpoint-dojo');
      await p.locator('.dojo').waitFor();
      assert.equal(await p.locator('.dojo-review').isVisible(),false);
      await p.locator('[data-dojo-pace]').selectOption('step');
      await p.locator('[data-dojo-begin]').click();
      await p.locator('[data-action="strike"]').click();
      assert.equal(await p.locator('.dojo-review').isVisible(),false);
      await p.locator('[data-dojo-pause]').click();
      const review=p.locator('.dojo-review'); await review.waitFor();
      assert.match(await review.innerText(),/0 \/ 1/);
      assert.match(await review.innerText(),/108 units/);
      await review.locator('summary').click();
      assert.match(await review.locator('ol').innerText(),/Strike missed/);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await review.screenshot({path:resolve(out,'dojo-review-'+name+'-'+width+'.png')});
      await p.locator('[data-dojo-pause]').click();
      assert.equal(await review.isVisible(),false);
      await p.locator('[data-dojo-revise]').click();
      assert.equal(await review.isVisible(),false);
      assert.deepEqual(errors,[]);
      await p.close();
    }
    console.log(name+' review visibility, actual miss, narrow/desktop layout and reset PASS');
  } finally {await browser.close();}
}
