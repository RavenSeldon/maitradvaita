import assert from 'node:assert/strict';
import {realms} from '../src/app/realms.js';
import {readFile} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const {chambers}=JSON.parse(await readFile('dist/data.json','utf8'));
const origin=process.env.PALACE_URL||'http://127.0.0.1:4387';
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https:/,r=>r.abort());
  p.setDefaultTimeout(5000);
  await p.goto(origin+'/?dojo=2d#/realm/research');
  await p.locator('[data-gallery]').waitFor();
  await p.evaluate(()=>document.fonts.ready);
  assert.ok(await p.locator('#still').evaluate(el=>{
    const range=document.createRange();
    range.selectNodeContents(el.firstChild);
    return range.getClientRects().length===1;
  }), 'The English stillness label should fit on one line.');
  for(const r of realms){
    if(!p.url().endsWith('realm/'+r.id))await p.locator('.realm-neighbors a[href="#/realm/'+r.id+'"]').tap();
    await p.locator('[data-gallery="'+r.id+'"]').waitFor();
    assert.equal(await p.locator('.realm-work').count(),r.works.length);
    const heading=p.locator('.realm-heading h1');
    assert.ok(await heading.evaluate(el=>el.scrollWidth<=el.clientWidth+1 && document.documentElement.scrollWidth<=innerWidth+1));
    if(r.works.length){
      await p.locator('.realm-to-map').tap();
      const selected=p.locator('.realm-ribbon [aria-current]');
      await selected.waitFor();
      assert.equal(await selected.getAttribute('href'),'#/systems/'+r.id);
      await selected.press('ArrowRight');
      assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('href')),'#/systems/'+realms[(realms.indexOf(r)+1)%realms.length].id);
      await p.goBack();
      await p.locator('[data-gallery="'+r.id+'"]').waitFor();
    }
  }
  for(const c of chambers.filter(c=>c.rooms)){
    await p.goto(origin+'/#/chamber/'+c.work);
    const links=p.locator('.chamber-rooms-nav a');
    await links.first().tap();
    for(const [index,r] of c.rooms.entries()){
      const current=p.locator('#room-'+r.id);
      await p.waitForURL('**/#/chamber/'+c.work+'/'+r.id);
      await p.locator('[data-room-link="'+r.id+'"][aria-current=location]').first().waitFor({state:'attached'});
      assert.ok(await current.evaluate(e=>e.contains(document.activeElement)),r.id+' '+await p.evaluate(()=>document.activeElement.outerHTML.slice(0,110)));
      if(index<c.rooms.length-1)await current.locator('a[rel=next]').tap();
    }
    await p.locator('#room-'+c.rooms.at(-1).id+' a[rel=prev]').tap();
    await p.waitForURL('**/#/chamber/'+c.work+'/'+c.rooms.at(-2).id);
  }
  await p.keyboard.press('/');
  const q=p.locator('#search-input');
  await q.fill("manjusri's blade");
  await q.press('ArrowDown');
  assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('href')),'#/node/motif-manjushri');
  await p.keyboard.press('ArrowUp');await q.press('Enter');
  await p.locator('.echo-door').waitFor();
  await p.locator('#explorer-toggle').tap();
  await p.keyboard.press('Escape');
  assert.equal(await p.locator('#explorer-toggle').getAttribute('aria-expanded'),'false');
  await p.setViewportSize({width:320,height:667});
  for(const i of ['sidus-e1','motif-honest-mirror','bookworm','sidus-e0a','motif-manjushri']){
    await p.goto(origin+'/?dojo=2d#/node/'+i);
    await p.locator('.workspace-tab.active [href="#/node/'+i+'"]').waitFor();
    const tab=p.locator('.workspace-tab.active');
    assert.ok(await tab.evaluate(el=>{const b=el.getBoundingClientRect(),s=el.parentNode.getBoundingClientRect();return b.left>=s.left-1&&b.right<=s.right+1;}));
  }
  await p.goto(origin+'/?dojo=2d#/node/motif-stillpoint-dojo');
  for (const n of [1,2,3]){
    const rival=p.locator('[data-study="'+n+'"]');
    await rival.tap();
    const range=p.locator('#dojo-study-controls input');
    await range.press('Home');assert.match(await range.getAttribute('aria-valuetext'),/Wait/);
    await range.press('End');assert.match(await range.getAttribute('aria-valuetext'),/Perfect guard/);
    await p.locator('[data-study-close]').tap();
    assert.ok(await rival.evaluate(el=>el===document.activeElement));
  }
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'All galaxies, map ribbon, room turns, keyboard search, tab tracking and three rival studies pass.');
 }finally{await browser.close();}
}
