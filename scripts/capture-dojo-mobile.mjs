import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4392';
const out='/private/tmp/dojo-mobile-motion';await mkdir(out,{recursive:true});
const browser=await chromium.launch();
try{
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,recordVideo:{dir:out,size:{width:390,height:844}}});
 const recordedAt=Date.now(),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
 await page.goto(origin+'/#/node/motif-stillpoint-dojo');
 await page.waitForFunction(()=>document.querySelector('.dojo-stage')?.dataset.skyline==='ready');
 const start=(Date.now()-recordedAt)/1000;
 await page.locator('[data-dojo-begin]').tap();
 // Use visible game cues, not wall-clock guesses, to respect actual recovery.
 // All actions go through real controls; no state injection or choreography hook.
 const ready=()=>page.waitForFunction(()=>document.querySelector('[data-move-hint="strike"]')?.textContent==='15 BREATH'&&document.querySelector('.dojo')?.dataset.phase==='playing',null,{timeout:6000});
 const recovering=()=>page.waitForFunction(()=>document.querySelector('[data-move-hint="strike"]')?.textContent==='RECOVER',null,{timeout:3000});
 await page.keyboard.down('ArrowRight');
 await page.waitForFunction(()=>Number(document.querySelector('[data-dojo-readout]')?.textContent.match(/Rival ([\d.]+) units/)?.[1])<=100,null,{timeout:6000});
 await page.keyboard.up('ArrowRight');await ready();await page.keyboard.press('j');await recovering();
 await ready();await page.keyboard.down('ArrowRight');await page.keyboard.press('Space');await page.keyboard.up('ArrowRight');await recovering();
 await page.locator('.dojo-stage').screenshot({path:out+'/dodge.png'});
 await ready();await page.keyboard.press('j');await recovering();
 await page.locator('.dojo-stage').screenshot({path:out+'/strike.png'});
 await ready();await page.keyboard.down('k');await page.waitForTimeout(550);await page.keyboard.up('k');
 await page.keyboard.down('ArrowUp');await page.keyboard.press('Space');await page.keyboard.up('ArrowUp');await recovering();
 await ready();await page.waitForTimeout(500);
 assert.deepEqual(errors,[]);const duration=(Date.now()-recordedAt)/1000-start;
 const video=page.video();await context.close();await video.saveAs(out+'/mobile-raw.webm');
 await writeFile(out+'/timing.json',JSON.stringify({start,duration}));console.log(JSON.stringify({out,start,duration}));
}finally{await browser.close();}
