// Local static routing: no server required. Real browser layout and keyboard checks.
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const dist=resolve('dist'), shots=resolve(process.env.PALACE_GUIDE_SHOTS||'/tmp/palace-interior-guide');
await mkdir(shots,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.md':'text/plain'};
async function bind(page){
  await page.route('https://palace.test/**',async route=>{
    const path=new URL(route.request().url()).pathname;
    const file=resolve(dist,'.'+(path.endsWith('/')?path+'index.html':path));
    if(!file.startsWith(dist+'/')) return route.abort();
    try{await route.fulfill({status:200,contentType:mime[extname(file)]||'application/octet-stream',body:await readFile(file)});}
    catch{await route.fulfill({status:404,body:'Not found'});}
  });
}
for(const [name,engine] of Object.entries({chromium,webkit})){
  if(process.env.PALACE_BROWSER&&process.env.PALACE_BROWSER!==name)continue;
  const browser=await engine.launch({headless:true});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{localStorage.setItem('palace-welcomed-v1','yes');localStorage.setItem('palace-dojo-calm-v1','yes');});
    await bind(page);
    await page.goto('https://palace.test/#/');
    await page.locator('.cosmos-page').waitFor();
    assert.equal(await page.locator('.interior-guide').count(),0);
    await page.goto('https://palace.test/#/node/sidus');
    const guide=page.locator('.interior-guide');
    await guide.waitFor();
    assert.match(await guide.locator('.guide-location').innerText(),/Sīdus/i);
    for(const width of [320,390,1280]){
      await page.setViewportSize({width,height:844});
      assert.ok(await guide.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'guide fits width');
      for(const control of await guide.locator('.guide-direct a:visible,.guide-quick button,.guide-clock,.guide-details summary').all()){
        assert.ok(await control.evaluate(el=>el.getBoundingClientRect().height)>=44,'phone-sized jump target');
      }
      await guide.locator('summary').click();
      for (const link of await guide.locator('.guide-shortcuts a:visible').all()) {
        assert.ok(await link.evaluate(el=>el.getBoundingClientRect().height)>=44);
      }
      assert.ok(await guide.locator('.guide-passage').count()===4);
      assert.ok(await guide.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'opened guide fits width');
      await guide.screenshot({path:resolve(shots,`${name}-guide-${width}.png`)});
      await guide.locator('summary').click();
    }
    await guide.locator('[data-guide-read]').click();
    assert.equal(await page.evaluate(()=>document.activeElement.tagName),'H1');
    await guide.locator('summary').click();
    await guide.locator('.guide-blade').click();
    await page.locator('.interior-tone-blade').waitFor();
    assert.ok(page.url().endsWith('#/node/motif-manjushri'));
    await page.locator('#layers-open').click();
    await page.locator('#layers-panel input[value="myth"]').uncheck();
    await page.locator('.interior-guide').waitFor();
    assert.equal(await page.locator('.guide-passage').count(),0,'no hidden myth links');
    await page.goto('https://palace.test/#/reading');
    await page.locator('.archive-summary a[href="./reading/index.html"]').waitFor();
    await page.goto('https://palace.test/#/reading/connections');
    await page.locator('.connection-lens').waitFor();
    await guide.locator('summary').click();
    await page.evaluate(()=>window.scrollTo(0, document.documentElement.scrollHeight));
    assert(await guide.locator('.guide-plain').evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector('.wayfinder').getBoundingClientRect().top),'final link clears dock');
    assert.deepEqual(errors,[]);
    // Independent pages are usable even with all scripts disabled.
    const plain=await browser.newPage({viewport:{width:320,height:844},javaScriptEnabled:false});
    await bind(plain);
    await plain.goto('https://palace.test/reading/index.html');
    await plain.locator('h1').waitFor();
    assert.match(await plain.locator('h1').innerText(),/Read the palace/);
    await plain.locator('a[href="records/sidus.html"]').click();
    await plain.locator('h1').waitFor();
    assert.ok(plain.url().endsWith('/reading/records/sidus.html'));
    assert.match(await plain.locator('h1').innerText(),/Sīdus/i);
    assert.equal(await plain.locator('script').count(),0);
    await plain.screenshot({path:resolve(shots,`${name}-plain-reading-320.png`)});
    console.log(`PASS ${name}: frozen home, 320/390/1280 wayfinder, 44px targets, focus, layer safety, real room routes, no-JS archive.`);
  }finally{await browser.close();}
}
