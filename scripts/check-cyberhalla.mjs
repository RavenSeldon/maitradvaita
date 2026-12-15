import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4393',out='/tmp/cyberhalla-review';await mkdir(out,{recursive:true});
for(const [name,engine]of Object.entries({chromium,webkit})){
 const b=await engine.launch();try{
  const p=await b.newPage({viewport:{width:320,height:568},hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
  await p.goto(`${origin}/#/node/motif-nirvana`);const hero=p.locator('[data-wakanda-dojo]');await hero.waitFor();
  for(const [width,height]of [[320,568],[390,844],[844,390],[1440,900]]){
   await p.setViewportSize({width,height});await p.evaluate(()=>document.fonts.ready);
   assert.equal(await hero.locator('h1').textContent(),'CYBERHALLA');assert.equal(await p.locator('.cyberhalla-aliases').textContent(),'0 SAMSARA · VALHALLA');
   assert.equal(await hero.evaluate(el=>/nirvana/i.test(el.innerText)),false);
   const bounds=await hero.locator('h1').evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);return{box:el.getBoundingClientRect().toJSON(),glyphs:[...r.getClientRects()].map(r=>r.toJSON())};});
   assert.equal(bounds.glyphs.length,1,'room name stays on one line');assert(bounds.glyphs[0].right<=bounds.box.right+1);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${out}/${name}-${width}.png`});
  }
  for(const code of ['fr','zh-Hans','ja','nl','yo','en']){
   await p.locator('#lang-select').selectOption(code);assert.equal(await hero.locator('h1').textContent(),'CYBERHALLA');
  }
  await p.goto(`${origin}/#/expansions`);await p.locator('.expansions-page').waitFor();
  assert.match(await p.locator('#expansion-nirvana h2').textContent(),/CYBERHALLA.*0 SAMSARA · VALHALLA/);
  assert.equal(await p.locator('.expansions-page').evaluate(el=>/nirvana/i.test(el.innerText)),false);
  await p.locator('.realm-system-entry[href="#/node/motif-nirvana"]').click();await hero.waitFor();
  await hero.locator('.wakanda-spar-link').click();await p.locator('.dojo').waitFor();
  assert.equal(await p.locator('.dojo-breadcrumb a').first().textContent(),'← CYBERHALLA');await p.locator('.dojo-breadcrumb a').first().click();await hero.waitFor();
  await p.goto(`${origin}/#/node/motif-council-threshold`);await p.locator('.council').waitFor();
  assert.match(await p.locator('.council-eyebrow').textContent(),/CYBERHALLA/);
  assert.deepEqual(errors,[]);console.log(`${name}: CYBERHALLA title/subtitle, phone/desktop glyph bounds, six language settings, expansions, Council and sparring links pass.`);
 }finally{await b.close();}
}
