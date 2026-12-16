import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4393';
const out=process.env.TRAVEL_REVIEW_DIR||'/private/tmp/city-travel';await mkdir(out,{recursive:true});
// Test-only simulation stepping: no debug hooks or baseline switch ship in the game.
const hook=`
let reviewedHeroState=null;const originalHeroUpdate=hero.update;hero.update=state=>{reviewedHeroState=state;originalHeroUpdate(state);};
window.__travelReview={
 presentation(){return reviewedHeroState;},
 reset(){pause();running=true;keys.clear();clock+=2;dash=pull=null;hitstop=0;stepCd=0;kata=freshKata();
 Object.assign(me,{x:city.spawn.x*S,y:0,z:city.spawn.y*S,vx:0,vy:0,vz:0,onGround:true,airJumps:0,airStep:false,chain:0,chainT:0,coyote:0,jumpBuf:0,speed:0,step:0,yaw:Math.PI,face:Math.PI,lean:0,shake:0});
 cam.yaw=0;progress.ase=60;animate(0);},
 advance(n=1,dt=1/60){const trace=[];for(let i=0;i<n;i++){update(dt);animate(dt);trace.push([me.x,me.y,me.z,me.vx,me.vy,me.vz,me.onGround,me.airJumps,progress.ase]);}post.render();return trace;},
 practice(){this.reset();const l=lanterns[0];me.x=l.x*S;me.z=l.y*S+2.4;me.yaw=me.face=Math.PI;animate(0);return l.hits;},
 intent:moveDir,freeze:pause,
 pose(){const result={};for(const name of ['head','chest','left hip','right hip','left shoulder','right shoulder'])result[name]=hero.root.getObjectByName(name).rotation.toArray();result.lower=hero.root.getObjectByName('articulated silhouette').position.y;return result;}
};`;
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();
 try{
  let expected;
  for(const baseline of [true,false]){
   const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
   await p.route('**/3d/persephone.js',async route=>{const response=await route.fetch();let body=await response.text();if(baseline)body=body.replace('flowingTravel: true','flowingTravel: false');await route.fulfill({response,body:body+hook});});
   await p.goto(origin+'/xi/3d/');await p.locator('#begin').tap();await p.evaluate(()=>__travelReview.reset());
   await p.waitForFunction(()=>document.querySelector('#title').hidden);
   if(!baseline)await p.evaluate(()=>__p.cam.yaw=-.55);
   await p.locator('#btn-jump').tap();
   const trace=[];
   for(const [phase,frames] of [['rise',12],['apex',16],['fall',17],['landing',13],['recover',16]]){
    trace.push(...await p.evaluate(n=>__travelReview.advance(n),frames));
    if(!baseline)await p.screenshot({path:`${out}/${name}-${phase}.png`});
   }
   await p.evaluate(()=>__travelReview.reset());await p.locator('#btn-jump').tap();trace.push(...await p.evaluate(()=>__travelReview.advance(30)));
   await p.locator('#btn-jump').tap();trace.push(...await p.evaluate(()=>__travelReview.advance(120)));
   await p.evaluate(()=>{__travelReview.reset();__p.me.y=8;__p.me.onGround=false;});trace.push(...await p.evaluate(()=>__travelReview.advance(100)));
   // Grounded acceleration, diagonal turn and release also preserve physics.
   await p.evaluate(()=>__travelReview.reset());await p.keyboard.down('w');
   trace.push(...await p.evaluate(()=>__travelReview.advance(30)));
   if(!baseline)await p.screenshot({path:`${out}/${name}-ground-run.png`});
   await p.keyboard.down('d');trace.push(...await p.evaluate(()=>__travelReview.advance(20)));
   await p.keyboard.up('w');trace.push(...await p.evaluate(()=>__travelReview.advance(20)));
   if(!baseline)await p.screenshot({path:`${out}/${name}-ground-turn.png`});
   await p.keyboard.up('d');trace.push(...await p.evaluate(()=>__travelReview.advance(5)));
   if(!baseline)await p.screenshot({path:`${out}/${name}-ground-brake.png`});
   trace.push(...await p.evaluate(()=>__travelReview.advance(60)));
   // Enter LIGHT from a running turn, then check all three real target contacts.
   await p.evaluate(()=>__travelReview.reset());await p.keyboard.down('w');
   trace.push(...await p.evaluate(()=>__travelReview.advance(20)));await p.keyboard.down('d');
   trace.push(...await p.evaluate(()=>__travelReview.advance(4)));await p.keyboard.up('w');await p.keyboard.up('d');
   const entryFace=await p.evaluate(()=>__p.me.face);
   await p.locator('#btn-kata').tap();assert.equal(await p.evaluate(()=>__p.ase),52);assert.equal(await p.evaluate(()=>__p.me.face),entryFace,'input must not snap the body heading');
   trace.push(...await p.evaluate(()=>__travelReview.advance(1)));
   if(!baseline)await p.screenshot({path:`${out}/${name}-turn-to-light.png`});
   trace.push(...await p.evaluate(()=>__travelReview.advance(45)));
   const hits=await p.evaluate(()=>__travelReview.practice());
   for(const [stage,cost] of [[0,52],[1,42],[2,28]]){
    await p.locator('#btn-kata').tap();assert.equal(await p.evaluate(()=>__p.ase),cost);
    await p.locator('#btn-kata').tap();assert.equal(await p.evaluate(()=>__p.ase),cost,'held recovery rejects a second charge');
    trace.push(...await p.evaluate(()=>__travelReview.advance(1)));
    if(!baseline)await p.screenshot({path:`${out}/${name}-kata-${stage}-entry.png`});
    trace.push(...await p.evaluate(n=>__travelReview.advance(n),[8,10,14][stage]));
    assert.equal(await p.evaluate(()=>__p.lanterns[0].hits),hits+stage+1);
    assert.equal(await p.evaluate(()=>__travelReview.presentation().kata.landed),true,'confirmed target contact reaches animation');
    assert(await p.evaluate(()=>Math.abs(Math.atan2(Math.sin(__p.me.face-__p.me.yaw),Math.cos(__p.me.face-__p.me.yaw)))<1e-8),'body aligns before contact');
    if(!baseline)await p.screenshot({path:`${out}/${name}-kata-${stage}-contact.png`});
    trace.push(...await p.evaluate(()=>__travelReview.advance(30)));
    assert.equal(await p.evaluate(()=>__p.kata.active),false);
    if(!baseline){assert(await p.evaluate(()=>__p.hero.root.getObjectByName('left shoulder').rotation.x<-.65),'phone combo retains its guard');await p.screenshot({path:`${out}/${name}-kata-${stage}-guard.png`});}
   }
   // Touch-driven ground chains and an air step retain their real travel and Àṣẹ.
   await p.evaluate(()=>__travelReview.reset());
   for(let chain=1;chain<=3;chain++){
    await p.locator('#btn-step').tap();assert.equal(await p.evaluate(()=>__p.me.chain),chain);
    trace.push(...await p.evaluate(()=>__travelReview.advance(3)));
    if(!baseline&&chain===1)await p.screenshot({path:`${out}/${name}-step-launch.png`});
    trace.push(...await p.evaluate(()=>__travelReview.advance(4)));
    trace.push(...await p.evaluate(()=>__travelReview.advance(6)));
    if(!baseline&&chain===1)await p.screenshot({path:`${out}/${name}-step-settle.png`});
   }
   assert.equal(await p.evaluate(()=>__p.ase),72,'chain gains stay 2 + 2 + 8');
   trace.push(...await p.evaluate(()=>__travelReview.advance(60)));
   await p.evaluate(()=>{__travelReview.reset();__p.me.y=8;__p.me.vy=-8;__p.me.onGround=false;});
   await p.locator('#btn-step').tap();assert(await p.evaluate(()=>__p.me.airStep));
   trace.push(...await p.evaluate(()=>__travelReview.advance(7)));
   if(!baseline)await p.screenshot({path:`${out}/${name}-air-step.png`});
   trace.push(...await p.evaluate(()=>__travelReview.advance(100)));
   if(baseline){expected=trace;assert.deepEqual(errors,[]);await p.close();continue;}
   assert.deepEqual(trace,expected,`${name}: visual travel must not change ground, jump, drop or chained/air-step physics/costs`);
   // Real pointer events exercise the phone thumbstick, including pointer capture.
   await p.evaluate(()=>__travelReview.reset());await p.mouse.move(50,650);await p.mouse.down();
   const speeds=[];
   for(const distance of [26,44,45,52]){
    await p.mouse.move(50,650-distance);assert(await p.evaluate(()=>__travelReview.intent()?.analog));
    await p.evaluate(()=>__travelReview.advance(30));speeds.push(await p.evaluate(()=>__p.me.speed));
   }
   assert(speeds[0]>4&&speeds[0]<6);assert(speeds[2]-speeds[1]<1);assert(Math.abs(speeds[3]-17)<.01);
   await p.mouse.up();await p.evaluate(()=>__travelReview.advance(60));assert.equal(await p.evaluate(()=>__p.me.speed),0);
   // Cancelling a captured pointer must release movement too.
   await p.mouse.move(50,650);await p.mouse.down();await p.mouse.move(50,610);
   await p.locator('#pad').dispatchEvent('pointercancel',{pointerId:1});await p.mouse.up();
   assert.equal(await p.evaluate(()=>__travelReview.intent()),null);
   for(const [width,height] of [[320,568],[844,390],[1440,900]]){
    await p.setViewportSize({width,height});await p.evaluate(()=>__travelReview.reset());
    await p.keyboard.down('w');await p.evaluate(()=>__travelReview.advance(20));await p.keyboard.up('w');
    assert(await p.evaluate(()=>__p.me.speed>10));
    await p.locator('#btn-jump').tap();await p.evaluate(()=>__travelReview.advance(12));
    await p.screenshot({path:`${out}/${name}-${width}-moving-jump.png`});
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    for(const button of await p.locator('#btn-jump,#btn-step,#btn-pause,#btn-kata').all()){
     const box=await button.boundingBox();assert(box.width>=44&&box.height>=44&&box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1);
    }
   }
   await p.locator('#btn-pause').tap();const frozen=await p.evaluate(()=>__travelReview.pose());await p.waitForTimeout(150);assert.deepEqual(await p.evaluate(()=>__travelReview.pose()),frozen);
   await p.locator('#resume').tap();await p.evaluate(()=>__travelReview.freeze());
   assert.deepEqual(errors,[]);await p.close();
   console.log(`PASS ${name}: identical run/turn/stop/jump/double-jump/drop/ground-chain/air-step physics, analog walk/sprint/release/cancel, turn-to-LIGHT and three real kata contacts/costs, desktop movement, 320/390/844/1440 controls, paused pose, no page/shader errors`);
  }
 }finally{await browser.close();}
}
console.log(`Frames: ${out}`);
