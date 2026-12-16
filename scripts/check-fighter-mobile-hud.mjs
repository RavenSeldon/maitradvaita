import assert from 'node:assert/strict';import {mkdir} from 'node:fs/promises';
import {chromium,webkit} from '/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs';
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4393',out=process.env.FIGHTER_REVIEW_DIR||'/tmp/fighter-hud';await mkdir(out,{recursive:true});
for(const [name,engine] of Object.entries({chromium,webkit})){
 const b=await engine.launch();try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'/xi/3d/');await p.locator('#begin').tap();
  await p.locator('.city-caption-read').tap();await p.locator('#resume').tap();
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
   await p.setViewportSize({width,height});
   const tools=p.locator('#btn-city-tools'),mobile=width<=640||(width<=900&&height<=500);
   if(mobile){
    assert(await tools.isVisible());assert.equal(await tools.getAttribute('aria-expanded'),'false');assert(!await p.locator('.aura-arts').isVisible());assert(!await p.locator('.trial-door').isVisible());
    for(const id of ['btn-kata','btn-laser','btn-step','btn-jump','btn-city-tools','btn-pause']){
     const box=await p.locator('#'+id).boundingBox();assert(box.width>=44&&box.height>=44,id+' touch target');assert(box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=height+1,id+' screen bounds');
    }
    await p.screenshot({path:`${out}/${name}-city-${width}.png`});
    await tools.focus();const before=await p.evaluate(()=>__p.me.vy);await p.keyboard.press('Space');assert.equal(await tools.getAttribute('aria-expanded'),'true');assert.equal(await p.evaluate(()=>__p.me.vy),before,'Space on Tools must not jump');
    assert(await p.locator('.aura-arts').isVisible());assert(await p.locator('.trial-door').isVisible());assert(await p.locator('.hud-threads').isVisible());
    const previousArt=await p.locator('#btn-art').textContent();await p.locator('#btn-art').tap();assert.notEqual(await p.locator('#btn-art').textContent(),previousArt);
    await p.keyboard.press('Escape');assert.equal(await tools.getAttribute('aria-expanded'),'false');assert(!await p.locator('#pause').isVisible(),'Escape closes Tools before pausing');
    await tools.tap();await p.locator('#btn-pause').tap();assert.equal(await tools.getAttribute('aria-expanded'),'false');await p.locator('#resume').tap();
   }else{assert(!await tools.isVisible());assert(await p.locator('.aura-arts').isVisible());assert(await p.locator('.trial-door').isVisible());}
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  await p.goto(origin+'/#/node/motif-stillpoint-dojo');await p.locator('[data-dojo-pace]').selectOption('step');await p.locator('[data-dojo-begin]').tap();
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
   await p.setViewportSize({width,height});
   if(width<=600){assert.equal(await p.locator('.dojo-lineup>span:visible').count(),1);assert(!await p.locator('.dojo-corner').isVisible());}
   else assert.equal(await p.locator('.dojo-lineup>span:visible').count(),3);
   assert(await p.locator('[data-dojo-breath]').isVisible());assert(await p.locator('[data-dojo-health]').isVisible());
   await p.locator('[data-action=strike]').tap();await p.locator('[data-dojo-pause]').tap();assert.equal(await p.locator('.dojo-lineup>span:visible').count(),3,'pause restores the full lineup');await p.locator('[data-dojo-pause]').tap();
   if(width===390)await p.screenshot({path:`${out}/${name}-dojo-phone.png`});
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  assert.deepEqual(errors,[]);console.log(`PASS ${name}: compact city tools, input isolation, reachable controls, desktop parity and Dojo vital status`);
 }finally{await b.close();}
}
