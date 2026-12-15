import assert from 'node:assert/strict';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4393';
for(const [name,engine]of Object.entries({chromium,webkit})){
 const b=await engine.launch();try{
  const p=await b.newPage({viewport:{width:320,height:568},reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
  const settle=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const go=async hash=>{await p.goto(origin+'/'+hash);await settle();};
  await go('#/node/motif-nirvana');await p.locator('[data-wakanda-dojo]').waitFor();
  await p.locator('[data-enter-sanctum]').click();await p.locator('[data-choice]').first().click();
  const saved=await p.evaluate(()=>sessionStorage.getItem('palace-encounter-v1-motif-nirvana'));assert(saved);
  await p.locator('.sanctum-record > summary').click();await p.locator('[data-save-place="motif-nirvana"]').click();
  await go('#/reading');assert.equal(await p.locator('.saved-places a[href="#/cyberhalla"]').count(),1);
  await p.locator('.saved-places a[href="#/cyberhalla"]').click();await settle();
  assert.equal(await p.evaluate(()=>location.hash),'#/cyberhalla');assert.equal(await p.locator('h1').textContent(),'CYBERHALLA');
  assert.equal(await p.locator('.sanctum-record').evaluate(el=>el.open),true,'existing disclosure state follows new route');
  assert.equal(await p.locator('[data-choice]').first().getAttribute('aria-pressed'),'true');
  assert.equal(await p.evaluate(()=>sessionStorage.getItem('palace-encounter-v1-motif-nirvana')),saved);
  assert.equal(await p.locator('[data-save-place="motif-nirvana"]').getAttribute('aria-pressed'),'true');
  await p.reload();await p.locator('[data-wakanda-dojo]').waitFor();assert.equal(await p.locator('[data-choice]').first().getAttribute('aria-pressed'),'true');
  await go('#/node/motif-nirvana');assert.equal(await p.locator('[data-save-place="motif-nirvana"]').getAttribute('aria-pressed'),'true');
  await go('#/cyberhalla/');assert.equal(await p.locator('h1').textContent(),'CYBERHALLA');
  await p.locator('#layers-open').click();await p.locator('#layers-panel input[value=myth]').uncheck();assert.equal(await p.locator('[data-wakanda-dojo]').count(),0);assert.equal(await p.locator('[data-save-place]').count(),0);
  await p.locator('#layers-panel input[value=myth]').check();await p.locator('#layers-close').click();await p.locator('[data-wakanda-dojo]').waitFor();
  await go('#/expansions');await p.locator('.realm-system-entry[href="#/cyberhalla"]').click();await settle();assert.equal(await p.locator('h1').textContent(),'CYBERHALLA');
  await p.locator('.wakanda-spar-link').click();await p.locator('.dojo').waitFor();assert.equal(await p.locator('.dojo-breadcrumb a').first().getAttribute('href'),'#/cyberhalla');await p.locator('.dojo-breadcrumb a').first().click();await settle();
  await p.locator('#search-open').click();await p.locator('#search-input').fill('CYBERHALLA');assert.equal(await p.locator('.search-result[href="#/cyberhalla"]').count(),1);await p.keyboard.press('Escape');
  await go('#/');assert.equal(await p.locator('.author-hel-point').getAttribute('href'),'#/node/motif-nirvana','frozen home link remains untouched');assert.equal(await p.locator('#still').isDisabled(),true);await p.locator('.author-hel-point').click();await p.locator('[data-wakanda-dojo]').waitFor();
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
  console.log(`${name}: clean/legacy/trailing-slash routes, choices across reload, one bookmark, shared reading state, Myth filtering, internal links/search and frozen-home doorway pass.`);
 }finally{await b.close();}
}
