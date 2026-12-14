import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4393';
const out=process.env.FLUID_REVIEW_DIR||'/private/tmp/fluid-city';await mkdir(out,{recursive:true});
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'no-preference'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.goto(origin+'/xi/3d/');await p.locator('#begin').tap();await p.waitForFunction(()=>window.__p?.hero);
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
   await p.setViewportSize({width,height});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${name} ${width}: overflow`);
   const buttons=p.locator('#btn-pause,#btn-duel,#btn-dance,.hud-buttons button');
   const boxes=[];
   for(const button of await buttons.all()){
    if(!await button.isVisible())continue;const box=await button.boundingBox();const id=await button.getAttribute('id');
    assert(box.width>=44&&box.height>=44,`${name} ${width}: ${id} is smaller than 44px: ${JSON.stringify(box)}`);
    assert(box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1,`${name} ${width}: clipped ${id}`);
    for(const other of boxes)assert(Math.min(other.x+other.width,box.x+box.width)-Math.max(other.x,box.x)<=1||Math.min(other.y+other.height,box.y+box.height)-Math.max(other.y,box.y)<=1,`${name} ${width}: overlapping controls`);
    boxes.push(box);
   }
   await p.screenshot({path:`${out}/${name}-${width}-city.png`});console.log(`PASS ${name} ${width}x${height}: visible 44px city controls, no overlap`);
  }
  await p.setViewportSize({width:390,height:844});
  const start=await p.evaluate(()=>({x:__p.me.x,z:__p.me.z}));await p.keyboard.down('w');await p.waitForTimeout(400);await p.keyboard.up('w');
  assert(await p.evaluate(s=>Math.hypot(__p.me.x-s.x,__p.me.z-s.z)>.2,start));
  await p.evaluate(()=>__p.ase=60);await p.locator('#btn-kata').tap();await p.waitForFunction(()=>!__p.kata.active);
  await p.locator('#btn-pause').tap();const frozen=await p.evaluate(()=>{__p.hero.root.updateMatrixWorld(true);return __p.hero.root.getObjectByName('left shoulder').matrixWorld.toArray();});
  await p.waitForTimeout(180);assert.deepEqual(await p.evaluate(()=>{__p.hero.root.updateMatrixWorld(true);return __p.hero.root.getObjectByName('left shoulder').matrixWorld.toArray();}),frozen);
  await p.locator('#resume').tap();await p.locator('#btn-step').tap();await p.waitForTimeout(220);
  await p.screenshot({path:`${out}/${name}-step-recovery.png`});
  assert.deepEqual(errors,[]);console.log(`PASS ${name}: actual movement, touch LIGHT/STEP, frozen pause pose and no shader/page errors`);
 }finally{await browser.close();}
}
console.log(`Review frames: ${out}`);
