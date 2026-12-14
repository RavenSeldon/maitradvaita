import assert from 'node:assert/strict';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4393';
const hook=`
window.__inputReview={freeze:pause,
 state:()=>({move:stick.id,mag:stick.mag,look:look.id,keys:[...keys],yaw:cam.yaw,pitch:cam.pitch,running,paused,ring:document.querySelector('#ring').classList.contains('on'),knob:document.querySelector('#knob').style.transform}),
 release:selector=>{const id=selector==='#pad'?stick.id:look.id;document.querySelector(selector).releasePointerCapture(id);},
 visibility:hidden=>{Object.defineProperty(document,'hidden',{configurable:true,value:hidden});document.dispatchEvent(new Event('visibilitychange'));}
};`;
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/3d/persephone.js',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text())+hook});});
  await p.goto(origin+'/xi/3d/');await p.locator('#begin').tap();await p.evaluate(()=>__inputReview.freeze());await p.waitForFunction(()=>document.querySelector('#title').hidden);
  for(const surface of ['#pad','#look'])for(const reason of ['blur','capture','cancel','hidden']){
   const x=surface==='#pad'?50:300,y=surface==='#pad'?650:400;
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+10,y-35);
   let state=await p.evaluate(()=>__inputReview.state());assert(surface==='#pad'?state.mag>.5:state.look!==null,`${surface}: real drag started`);
   if(reason==='blur'||reason==='hidden')await p.keyboard.down('w');
   if(reason==='blur')await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
   if(reason==='capture')await p.evaluate(selector=>__inputReview.release(selector),surface);
   if(reason==='cancel')await p.locator(surface).dispatchEvent('pointercancel',{pointerId:surface==='#pad'?state.move:state.look});
   if(reason==='hidden')await p.evaluate(()=>__inputReview.visibility(true));
   await p.mouse.move(x+11,y-34);
   state=await p.evaluate(()=>__inputReview.state());
   if(surface==='#pad'){assert.equal(state.move,null);assert.equal(state.mag,0);assert.equal(state.ring,false);assert.equal(state.knob,'');}
   else {assert.equal(state.look,null);const {yaw,pitch}=state;await p.mouse.move(x+20,y-20);state=await p.evaluate(()=>__inputReview.state());assert.equal(state.yaw,yaw);assert.equal(state.pitch,pitch);}
   if(reason==='blur'||reason==='hidden'){assert.deepEqual(state.keys,[]);assert.equal(state.move,null);assert.equal(state.look,null);}
   if(reason==='hidden'){
    assert.equal(state.running,false);await p.evaluate(()=>__inputReview.visibility(false));assert.equal(await p.evaluate(()=>__inputReview.state().running),true);
    await p.evaluate(()=>__inputReview.freeze());
   }
   await p.mouse.up();await p.keyboard.up('w');
   // The next real gesture must work, with no stale pointer ownership.
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+10,y-35);
   state=await p.evaluate(()=>__inputReview.state());assert(surface==='#pad'?state.mag>.5:state.look!==null);
   await p.mouse.up();
  }
  await p.mouse.move(300,400);await p.mouse.down();const owner=await p.evaluate(()=>__inputReview.state().look);
  await p.locator('#look').dispatchEvent('pointerdown',{pointerId:999,clientX:320,clientY:400});
  await p.locator('#look').dispatchEvent('pointerup',{pointerId:999});assert.equal(await p.evaluate(()=>__inputReview.state().look),owner,'second finger cannot steal or release the look gesture');await p.mouse.up();
  await p.locator('#btn-pause').tap();await p.evaluate(()=>{__inputReview.visibility(true);__inputReview.visibility(false);});
  assert.equal(await p.evaluate(()=>__inputReview.state().running),false);assert(await p.locator('#pause').isVisible(),'app return does not dismiss an explicit pause');
  await p.locator('#resume').tap();await p.evaluate(()=>__inputReview.freeze());
  // Desktop keys must be released on the same interruptions.
  await p.setViewportSize({width:1440,height:900});await p.keyboard.down('w');await p.keyboard.down('d');await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
  assert.deepEqual(await p.evaluate(()=>__inputReview.state().keys),[]);await p.keyboard.up('w');await p.keyboard.up('d');
  assert.deepEqual(errors,[]);console.log(`PASS ${name}: move/look interruption, released visuals and keys, real next-gesture recovery, camera ownership, explicit pause and desktop blur`);
 }finally{await browser.close();}
}
