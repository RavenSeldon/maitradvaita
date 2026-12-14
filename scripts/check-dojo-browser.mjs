import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4387';
const output=process.env.DOJO_SHOTS||'/tmp/dojo-browser';await mkdir(output,{recursive:true});
const errors=[];const browser=await chromium.launch({headless:true});
async function makePage(options={}){const p=await browser.newPage({viewport:{width:1440,height:1000},...options});p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{localStorage.setItem('palace-welcomed-v1','yes');window.dojoDraws=0;const clear=CanvasRenderingContext2D.prototype.clearRect;CanvasRenderingContext2D.prototype.clearRect=function(...args){if(this.canvas.classList.contains('dojo-canvas'))window.dojoDraws++;return clear.apply(this,args);};});return p;}
async function open(p){await p.goto(`${origin}/#/node/motif-stillpoint-dojo`);await p.locator('.dojo').waitFor();}
async function press(p,key){await p.locator('.dojo-stage').focus();await p.keyboard.press(key);}
async function winStepped(p,vow){
 await p.locator(`[name="dojo-vow"][value="${vow}"]`).check();await p.locator('[data-dojo-pace]').selectOption('step');await p.locator('[data-dojo-begin]').click();
 for(let i=0;i<350;i++){
  const phase=await p.locator('.dojo').getAttribute('data-phase');if(phase==='won')return i;if(phase==='lost')throw Error(`${vow} lost`);
  const read=await p.locator('[data-dojo-readout]').textContent(),message=await p.locator('[data-dojo-message]').textContent();
  const wind=read.match(/Wind-up: ([\d.]+)s/);
  const guarding=await p.locator('[data-action="guard"]').getAttribute('aria-pressed')==='true';
  if(wind&&Number(wind[1])<=.22&&!guarding)await p.locator('[data-action="guard"]').click();
  else if(read.includes('Counter ready.')&&read.includes('Opening.'))await p.locator('[data-action="strike"]').click();
  else await p.locator('[data-dojo-beat]').click();
 }
 throw Error(`${vow}: no victory in 350 beats`);
}
try{
 const p=await makePage();await open(p);
 for(const width of [1440,1280,900,768,390,320]){
  await p.setViewportSize({width,height:900});await p.waitForTimeout(100);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`overflow ${width}`);
  assert.equal(await p.locator('.workspace-map').isVisible(),false);
  await p.screenshot({path:`${output}/ready-${width}.png`,fullPage:true});
 }
 await p.setViewportSize({width:1440,height:1000});
 for(const vow of ['feather','anchor','echo']){
  if(await p.locator('.dojo').getAttribute('data-phase')!=='ready')await p.locator('[data-dojo-revise]').click();
  const beats=await winStepped(p,vow);console.log(`${vow}: won via rendered controls in ${beats} beats`);
  await p.screenshot({path:`${output}/won-${vow}.png`,fullPage:true});
 }
 // Live time, pause, keyboard movement, laugh, and lifecycle.
 await p.locator('[data-dojo-revise]').click();await p.locator('[name="dojo-vow"][value="feather"]').check();await p.locator('[data-dojo-pace]').selectOption('live');await p.locator('[data-dojo-begin]').click();
 await press(p,'l');assert.match(await p.locator('[data-dojo-message]').textContent(),/35 breath/);
 await p.waitForTimeout(900);await p.locator('.dojo-stage').focus();await p.keyboard.down('ArrowRight');await p.waitForTimeout(800);await p.keyboard.up('ArrowRight');await press(p,'j');await press(p,'p');
 assert.equal(await p.locator('.dojo').getAttribute('data-phase'),'paused');const draw=await p.evaluate(()=>dojoDraws);await p.waitForTimeout(150);assert.equal(await p.evaluate(()=>dojoDraws),draw);
 await p.locator('[data-dojo-pause]').click();assert.equal(await p.locator('.dojo').getAttribute('data-phase'),'playing');
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')));assert.equal(await p.locator('.dojo').getAttribute('data-phase'),'paused');
 await p.locator('[data-dojo-pause]').click();await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});assert.equal(await p.locator('.dojo').getAttribute('data-phase'),'paused');
 await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});
 await p.locator('[data-dojo-revise]').click();assert.equal(await p.locator('.dojo').getAttribute('data-round'),'1');assert.match(await p.locator('[data-dojo-contract-note]').textContent(),/progress is gone/);
 await p.emulateMedia({reducedMotion:'reduce'});await p.locator('[data-dojo-begin]').click();await p.waitForTimeout(100);assert.equal(await p.locator('.dojo').getAttribute('data-phase'),'playing');
 await p.evaluate(()=>location.hash='#/about');await p.locator('.dojo').waitFor({state:'detached'});const gone=await p.evaluate(()=>dojoDraws);await p.waitForTimeout(150);assert.equal(await p.evaluate(()=>dojoDraws),gone,'disposed loop stops');
 await open(p);await p.locator('#layers-open').click();await p.locator('#layers-panel input[value="myth"]').uncheck();assert.equal(await p.locator('.dojo').count(),0);await p.locator('#layers-panel input[value="myth"]').check();await p.locator('#layers-close').click();assert.equal(await p.locator('.dojo').getAttribute('data-phase'),'ready');
 const phone=await makePage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});await open(phone);await phone.locator('[data-dojo-pace]').selectOption('step');await phone.locator('[data-dojo-begin]').tap();await phone.locator('[data-move="right"]').tap();await phone.locator('[data-action="guard"]').tap();assert.equal(await phone.locator('[data-action="guard"]').getAttribute('aria-pressed'),'true');await phone.locator('[data-action="guard"]').tap();assert.equal(await phone.locator('[data-action="guard"]').getAttribute('aria-pressed'),'false');await phone.screenshot({path:`${output}/phone-playing.png`,fullPage:true});
 await phone.locator('[data-dojo-revise]').tap();await phone.locator('[data-dojo-pace]').selectOption('live');await phone.locator('[data-dojo-footwork]').selectOption('arrows');await phone.locator('[data-dojo-begin]').tap();
 // Pointer capture: release outside the direction button must stop movement.
 const right=phone.locator('[data-move="right"]');const rb=await right.boundingBox();await phone.mouse.move(rb.x+rb.width/2,rb.y+rb.height/2);await phone.mouse.down();await phone.mouse.move(5,5);await phone.mouse.up();
 await phone.locator('[data-dojo-pause]').tap();assert.equal(await phone.locator('.dojo').getAttribute('data-phase'),'paused');
 await p.goto(`${origin}/#/`);await p.locator('.after-hours').waitFor();assert.equal(await p.locator('.after-hours a[href="#/node/motif-stillpoint-dojo"]').count(),1);
 // Existing collaborator's small-screen fix on the separate Nirvana room.
 await p.setViewportSize({width:320,height:740});await p.goto(`${origin}/#/node/motif-nirvana`);await p.locator('.encounter').waitFor();assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Nirvana at 320');
 assert.deepEqual(errors,[]);console.log('Chromium viewport, controls, complete bouts, pause, disposal, layers and mobile checks pass.');
}finally{await browser.close();}
const safari=await webkit.launch({headless:true});try{
 const p=await safari.newPage({viewport:{width:390,height:844},hasTouch:true});p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));await open(p);await p.locator('[data-dojo-pace]').selectOption('step');await p.locator('[data-dojo-begin]').click();await p.locator('[data-move="right"]').click();await p.locator('[data-action="guard"]').click();assert.equal(await p.locator('[data-action="guard"]').getAttribute('aria-pressed'),'true');assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:`${output}/webkit-phone.png`,fullPage:true});assert.deepEqual(errors,[]);console.log('WebKit phone smoke passes.');
}finally{await safari.close();}
