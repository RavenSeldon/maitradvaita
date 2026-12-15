import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {VOWS} from '../src/core/dojo.js';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4393';
const out=process.env.DOJO_SHOTS||'/tmp/dojo-pause-terms';await mkdir(out,{recursive:true});
for(const [name,engine] of Object.entries({chromium,webkit})){
 const b=await engine.launch({headless:true});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
  await p.route('**/src/app/dojo.js',async route=>{
   const response=await route.fetch();
   const body=(await response.text()).replace('  select();\n  if(new URLSearchParams','  window.inspectPausedBout=()=>structuredClone(s);\n  select();\n  if(new URLSearchParams');
   await route.fulfill({response,body});
  });
  await p.goto(`${origin}/#/node/motif-stillpoint-dojo`);await p.locator('.dojo-stage[data-renderer="3d"]').waitFor();
  const recap=p.locator('.dojo-pause-terms'),pause=p.locator('[data-dojo-pause]');
  assert.equal(await recap.isVisible(),false);
  for(const vow of VOWS){
   if((await p.locator('.dojo').getAttribute('data-phase'))!=='ready')await p.locator('[data-dojo-revise]').click();
   await p.locator(`[name=dojo-vow][value=${vow.id}]`).check();
   await p.locator('[data-dojo-pace]').selectOption('step');await p.locator('[data-dojo-begin]').click();
   await p.locator('[data-move=right]').tap();await p.locator('[data-dojo-beat]').tap();
   assert.equal(await recap.isVisible(),false);
   await pause.tap();assert.equal(await recap.isVisible(),true);
   assert.equal(await p.locator('[data-dojo-paused-vow]').textContent(),vow.name);
   assert.equal(await p.locator('[data-dojo-paused-gain]').textContent(),vow.gain);
   assert.equal(await p.locator('[data-dojo-paused-cost]').textContent(),vow.cost);
   assert.match(await p.locator('[data-dojo-paused-controls]').textContent(),/One beat at a time.*Guard toggles/);
   const frozen=await p.evaluate(()=>inspectPausedBout());
   for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
    await p.setViewportSize({width,height});
    assert.equal(await recap.isVisible(),width<=900);
    assert.equal(await p.locator('.dojo-contract').isVisible(),width>900);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    if(width<=900){
     await recap.scrollIntoViewIfNeeded();
     const box=await recap.boundingBox();assert(box.x>=0&&box.x+box.width<=width+1);
     assert.equal(await recap.evaluate(el=>el.scrollWidth>el.clientWidth),false);
     if(vow.id==='anchor')await p.screenshot({path:`${out}/${name}-${width}.png`});
    }
   }
   assert.deepEqual(await p.evaluate(()=>inspectPausedBout()),frozen,'reading and resizing cannot advance the bout');
   await p.setViewportSize({width:390,height:844});await pause.tap();
   assert.equal(await recap.isVisible(),false);
   const resumed=await p.evaluate(()=>inspectPausedBout());
   assert.equal(resumed.phase,'playing');assert.equal(resumed.time,frozen.time);assert.equal(resumed.round,frozen.round);
   assert.deepEqual(resumed.player,frozen.player);assert.deepEqual(resumed.enemy,frozen.enemy);
  }
  for(const footwork of ['stick','arrows']){
   await p.locator('[data-dojo-revise]').click();assert.equal(await recap.isVisible(),false);
   await p.locator('[data-dojo-pace]').selectOption('live');await p.locator('[data-dojo-footwork]').selectOption(footwork);
   await p.locator('[data-dojo-begin]').click();await p.locator('.dojo-stage').focus();await p.keyboard.press('p');
   assert.equal(await recap.isVisible(),true);
   assert.match(await p.locator('[data-dojo-paused-controls]').textContent(),footwork==='stick'?/Drag the thumbstick/:/Hold a direction/);
   const frozen=await p.evaluate(()=>inspectPausedBout());await p.waitForTimeout(120);
   assert.deepEqual(await p.evaluate(()=>inspectPausedBout()),frozen);
   await p.keyboard.press('p');assert.equal(await recap.isVisible(),false);
  }
  assert.deepEqual(errors,[]);
  console.log(`${name}: all three vows use exact terms; phone/landscape recap, desktop sidebar, frozen state, resume continuity, rewrite and both live control modes pass.`);
 }finally{await b.close();}
}
