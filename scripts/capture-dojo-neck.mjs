// Review the neck change through actual controls; the before variant removes only the lift.
import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4393';
const out=process.env.DOJO_REVIEW_DIR||'/private/tmp/dojo-neck-finish';await mkdir(out,{recursive:true});
const browser=await chromium.launch();
try {
 for(const variant of ['before','after']) {
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'no-preference'});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  if(variant==='before')await p.route('**/src/app/dojo-rig.js',async route=>{const response=await route.fetch(),source=await response.text();assert(source.includes('head.position.y=.75+hipLoad*.020;'));await route.fulfill({response,body:source.replace('head.position.y=.75+hipLoad*.020;','head.position.y=.75;')});});
  await p.addInitScript(()=>{localStorage.setItem('palace-dojo-calm-v1','yes');localStorage.setItem('palace-still','false');});
  await p.goto(origin+'/#/node/motif-stillpoint-dojo');await p.locator('.dojo-stage[data-renderer="3d"]').waitFor();
  assert.equal(await p.locator('body').evaluate(el=>el.classList.contains('still')),false);
  await p.locator('[data-dojo-pace]').selectOption('step');await p.locator('[data-dojo-begin]').tap();
  for(let i=0;i<10;i++){const text=await p.locator('[data-dojo-readout]').textContent();if(Number(text.match(/Rival ([\d.]+) units/)?.[1])<=125)break;await p.locator('[data-move="right"]').tap();}
  await p.locator('.dojo-stage').focus();await p.keyboard.down('ArrowLeft');await p.keyboard.press('Space');await p.keyboard.up('ArrowLeft');await p.locator('[data-dojo-beat]').tap();
  assert.equal(await p.locator('.dojo').getAttribute('data-phase'),'playing');
  await p.screenshot({path:`${out}/mobile-${variant}-dodge.jpg`});await p.locator('.dojo-stage').screenshot({path:`${out}/floor-${variant}-dodge.png`});
  for(let i=0;i<8;i++)await p.locator('[data-dojo-beat]').tap();
  await p.screenshot({path:`${out}/mobile-${variant}-recovery.jpg`});
  if(variant==='after'){await p.locator('[data-action="strike"]').tap();await p.screenshot({path:`${out}/mobile-after-strike.jpg`});}
  assert.deepEqual(errors,[]);await p.close();
 }
 assert.notDeepEqual(await readFile(`${out}/floor-before-dodge.png`),await readFile(`${out}/floor-after-dodge.png`),'the motion capture must expose the neck adjustment');
 console.log(`Before/after real-control dodge, recovery and strike captures: ${out}`);
} finally {await browser.close();}
