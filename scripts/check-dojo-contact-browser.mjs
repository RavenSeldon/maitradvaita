import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4395';
const shots=process.env.DOJO_SHOTS||'/tmp/dojo-contact-review';await mkdir(shots,{recursive:true});
for(const [name,engine]of Object.entries({chromium,webkit})){
 const browser=await engine.launch();
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.addInitScript(()=>{localStorage.setItem('palace-welcomed-v1','yes');localStorage.setItem('palace-dojo-calm-v1','yes');});
  await page.route('**/src/app/dojo.js',async route=>{
   const response=await route.fetch(),source=await response.text();
   const hook=`window.prepareWeight=kind=>{
    s=createBout('feather',true);beginBout(s);s.time=0;
    Object.assign(s.player,{x:500,y:430,guard:kind==='early'||kind==='perfect',guardAt:kind==='early'?-1:0,dodge:kind==='dodge'?.2:0});
    Object.assign(s.enemy,{x:550,y:430,aimX:500,aimY:430,phase:'windup',timer:.008});paint();sync();
    if(kind==='strike'){act(s,'strike');paint();sync();}
   };window.advanceWeight=()=>{stepBout(s,1/60);paint();sync();};
   select();\n  if(new URLSearchParams`;
   assert(source.includes('select();\n  if(new URLSearchParams'));await route.fulfill({response,body:source.replace('select();\n  if(new URLSearchParams',hook)});
  });
  await page.route('**/src/app/dojo-three.js',async route=>{
   const response=await route.fetch(),source=await response.text();
   const hook=`renderer.render(scene,camera);window.weightFrame={time:s.time,contacts:structuredClone(contacts),bodies:[player,rival].map(r=>r.root.getObjectByName('body').position.toArray()),reduced:reducedMode};`;
   await route.fulfill({response,body:source.replace('renderer.render(scene,camera);',hook)});
  });
  await page.goto(origin+'/#/node/motif-stillpoint-dojo');await page.waitForFunction(()=>document.querySelector('.dojo-stage')?.dataset.skyline==='ready');
  for(const kind of ['early','perfect','hurt','dodge','strike']){
   await page.evaluate(kind=>prepareWeight(kind),kind);
   const before=await page.evaluate(()=>structuredClone(weightFrame));
   await page.evaluate(()=>{for(let i=0;i<5;i++)advanceWeight();});
   const impact=await page.evaluate(()=>structuredClone(weightFrame));
   if(kind==='dodge')assert.equal(impact.contacts.player,null);
   else if(kind==='strike')assert.equal(impact.contacts.enemy.kind,'hit');
   else{
    assert.equal(impact.contacts.player.kind,kind==='hurt'?'hit':'guard');
    assert(impact.bodies[0][1]<before.bodies[0][1]-.015,'rendered fighter must accept contact in the knees');
   }
   await page.waitForTimeout(100);assert.deepEqual(await page.evaluate(()=>weightFrame),impact,'step mode cannot animate on wall time');
   if(kind==='early')await page.locator('.dojo-stage').screenshot({path:`${shots}/${name}-guard-contact.png`});
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  // Wait for the actual media-change repaint before preparing another frame.
  await page.waitForFunction(()=>window.weightFrame?.reduced===true);
  await page.evaluate(()=>{prepareWeight('early');for(let i=0;i<5;i++)advanceWeight();});
  assert.equal(await page.evaluate(()=>weightFrame.reduced),true);
  assert.deepEqual(errors,[]);console.log(`PASS ${name}: actual guard/hit/dodge outcomes reach the rendered rigs; weighted stance, step pause and reduced motion.`);
 }finally{await browser.close();}
}
