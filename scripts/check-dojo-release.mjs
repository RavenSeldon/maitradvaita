import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4387';await mkdir('/tmp/palace-release',{recursive:true});
const b=await chromium.launch();
try{
 const p=await b.newPage({viewport:{width:1440,height:1000}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
 await p.goto(`${origin}/#/`);await p.locator('.night-doors').waitFor();
 for(const width of [1440,768,390,320]){await p.setViewportSize({width,height:900});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`home overflow ${width}`);assert.equal(await p.locator('.night-doors a').count(),2);await p.screenshot({path:`/tmp/palace-release/home-${width}.png`});}
 await p.locator('.night-roof').click();await p.locator('.dojo').waitFor();await p.locator('[data-dojo-pace]').selectOption('step');await p.locator('[data-dojo-begin]').click();assert.equal(await p.locator('[data-action="release"]').isDisabled(),true);
 for(let i=0;i<200;i++){
  if((await p.locator('[data-dojo-charge]').getAttribute('aria-label')).startsWith('3'))break;
  const read=await p.locator('[data-dojo-readout]').textContent(),wind=read.match(/Wind-up: ([\d.]+)s/),guarding=await p.locator('[data-action="guard"]').getAttribute('aria-pressed')==='true';
  if(wind&&Number(wind[1])<=.22&&!guarding)await p.locator('[data-action="guard"]').click();
  else if(read.includes('Opening.')&&guarding)await p.locator('[data-action="guard"]').click();
  else await p.locator('[data-dojo-beat]').click();
 }
 assert.equal(await p.locator('[data-dojo-charge]').getAttribute('aria-label'),'3 of 3 charge');assert.equal(await p.locator('[data-action="release"]').isDisabled(),false);assert.equal(await p.locator('[data-action="release"]').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(217, 189, 140)');
 await p.screenshot({path:'/tmp/palace-release/charged-phone.png'});await p.locator('[data-action="release"]').click();assert.equal(await p.locator('[data-dojo-charge]').getAttribute('aria-label'),'0 of 3 charge');assert.equal(await p.locator('.dojo-impact').textContent(),'RELEASE');assert.equal(await p.locator('[data-action="release"]').isDisabled(),true);await p.screenshot({path:'/tmp/palace-release/release-phone.png'});
 for(let i=0;i<13;i++)await p.locator('[data-dojo-beat]').click();assert.equal(await p.locator('.dojo').getAttribute('data-round'),'2');
 await p.locator('[data-dojo-revise]').click();assert.equal(await p.locator('[data-dojo-charge]').getAttribute('aria-label'),'0 of 3 charge');
 await p.goto(`${origin}/#/`);await p.locator('.night-doors').waitFor();await p.locator('#layers-open').click();await p.locator('#layers-panel input[value="myth"]').uncheck();assert.equal(await p.locator('.night-doors').count(),0);await p.locator('#layers-panel input[value="myth"]').check();await p.locator('#layers-close').click();await p.locator('.night-city').click();await p.locator('#begin').click();await p.locator('#btn-pause').click();assert.equal(await p.locator('#pause').isVisible(),true);assert.deepEqual(errors,[]);
 console.log('Featured doors, narrow layouts, Myth filtering, city entry and earned Release/reset pass through visible controls.');
}finally{await b.close();}
