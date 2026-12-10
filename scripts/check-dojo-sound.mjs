import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4387';const browser=await chromium.launch();
try{
 const p=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  localStorage.setItem('palace-welcomed-v1','yes');window.audioProbe={contexts:[],starts:0};
  const Native=window.AudioContext;window.AudioContext=class extends Native{constructor(...args){super(...args);audioProbe.contexts.push(this);}};
  const start=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...args){audioProbe.starts++;return start.apply(this,args);};
 });
 await p.goto(`${origin}/#/node/motif-stillpoint-dojo`);await p.locator('.dojo').waitFor();assert.equal(await p.evaluate(()=>audioProbe.contexts.length),0);
 await p.locator('[data-dojo-begin]').click();await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>audioProbe.contexts.length),0,'begin is silent');
 await p.locator('[data-dojo-sound]').click();await p.waitForTimeout(250);assert.equal(await p.locator('[data-dojo-sound]').getAttribute('aria-pressed'),'true');assert.ok(await p.evaluate(()=>audioProbe.starts)>0);
 await p.locator('[data-dojo-pause]').click();const n=await p.evaluate(()=>audioProbe.starts);await p.waitForTimeout(450);assert.equal(await p.evaluate(()=>audioProbe.starts),n,'paused sound schedules nothing');
 await p.locator('[data-dojo-pause]').click();await p.waitForTimeout(150);assert.ok(await p.evaluate(()=>audioProbe.starts)>n,'resume starts beat');
 await p.locator('[data-dojo-sound]').click();const off=await p.evaluate(()=>audioProbe.starts);await p.waitForTimeout(450);assert.equal(await p.evaluate(()=>audioProbe.starts),off,'muted sound schedules nothing');
 await p.locator('[data-dojo-sound]').click();await p.evaluate(()=>{const a=document.createElement('audio');a.id='palace-audio';document.body.append(a);a.dispatchEvent(new Event('play'));});assert.equal(await p.locator('[data-dojo-sound]').getAttribute('aria-pressed'),'false','palace music has priority when selected');
 await p.locator('[data-dojo-sound]').click();await p.evaluate(()=>location.hash='#/about');await p.locator('.dojo').waitFor({state:'detached'});assert.equal(await p.evaluate(()=>audioProbe.contexts[0].state),'closed');assert.deepEqual(errors,[]);
 console.log('Audio: silent by default; opt-in beat, pause/resume, mute, soundtrack handoff and route disposal pass.');
}finally{await browser.close();}
