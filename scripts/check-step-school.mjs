import assert from 'node:assert/strict';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4387';
const b=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(`${origin}/xi/3d/`);await p.locator('#begin-school').focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>__p.school.active);
 assert.equal(await p.evaluate(()=>__p.school.state.lesson),0);
 const orbit = await p.evaluate(()=>new Promise(resolve=>{const distances=[];__p.cam.yaw=Math.PI;const sample=()=>{distances.push(__p.inspect().cameraDistance);if(distances.length<20)requestAnimationFrame(sample);else{__p.cam.yaw=0;resolve(distances);}};requestAnimationFrame(sample);}));assert.ok(Math.min(...orbit)>2.5,'A fast orbit must remain outside the character');
 const savedProgress=()=>{const {ase,...progress}=JSON.parse(localStorage.getItem('xi.ilu.save.v1')||'{}');return progress;};
 const save=await p.evaluate(savedProgress);
 await p.screenshot({path:'/tmp/anime-school-desktop.png'});
 await p.keyboard.press('q');await p.waitForFunction(()=>__p.school.state.lesson===1);
 // The coach requires an actual airborne step; ordinary walking cannot skip it.
 await p.keyboard.press(' ');await p.waitForFunction(()=>!__p.me.onGround&&__p.me.y>.2);await p.keyboard.press('q');await p.waitForFunction(()=>__p.school.state.lesson===2);
 await p.waitForFunction(()=>__p.me.onGround&&__p.me.chainT===0);
 // Three successive releases/re-presses, each after collision-resolved travel.
 for(let i=1;i<=3;i++){await p.keyboard.press('q');if(i<3)await p.waitForFunction(n=>__p.school.state.chainProgress===n,i);else await p.waitForFunction(()=>__p.school.state.finished);}
 assert.deepEqual(await p.evaluate(savedProgress),save); // Normal movement now persists Àṣẹ; no lesson reward or collection progress is saved.
 await p.screenshot({path:'/tmp/anime-school-finish.png'});console.log('Keyboard lesson entry, actual dash, airborne dash, full verified chain and unchanged collection progress pass.');
 await p.locator('.step-school-again').click();assert.equal(await p.evaluate(()=>__p.school.state.lesson),0);
 await p.keyboard.press('Escape');assert.equal(await p.locator('.step-school').isVisible(),false);await p.locator('#resume').click();assert.equal(await p.locator('.step-school').isVisible(),true);
 await p.locator('#btn-duel').click();assert.equal(await p.evaluate(()=>__p.school.active),false);await p.evaluate(()=>__p.duel.stop());
 await p.evaluate(()=>{__p.me.x=148;__p.me.z=322;__p.me.y=0;__p.me.onGround=true;__p.me.vx=__p.me.vz=0;});await p.locator('.step-school-entry').click();await p.evaluate(()=>__p.awning.open());assert.equal(await p.evaluate(()=>__p.school.active),false);await p.keyboard.press('Escape');
 assert.deepEqual(errors,[]);console.log('Retry, pause/resume, duel and awning exclusion pass.');console.log(await p.evaluate(()=>__p.inspect()));await p.close();
 for(const width of [320,390,768]){
  const c=await b.newContext({viewport:{width,height:844},hasTouch:true,isMobile:width<500,reducedMotion:'reduce'}),phone=await c.newPage();phone.on('pageerror',e=>errors.push(e.message));await phone.goto(`${origin}/xi/3d/`);await phone.locator('#begin-school').tap();assert.equal(await phone.locator('.step-school').isVisible(),true);
  assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await phone.locator('#btn-step').tap();await phone.waitForFunction(()=>__p.school.state.lesson===1);await phone.screenshot({path:`/tmp/anime-school-${width}.png`});await phone.locator('.step-school-leave').tap();assert.equal(await phone.evaluate(()=>__p.school.active),false);await c.close();
 }
 assert.deepEqual(errors,[]);console.log('320/390/768px touch entry, actual step, reduced-motion layout and leaving pass.');
}finally{await b.close()}
const s=await webkit.launch({headless:true});try{const p=await s.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(`${origin}/xi/3d/`);await p.locator('#begin-school').click();await p.keyboard.press('q');await p.waitForFunction(()=>__p.school.state.lesson===1);assert.deepEqual(errors,[]);console.log('WebKit lesson entry and completed step pass.');}finally{await s.close()}
