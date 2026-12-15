import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4392';
const shots='/private/tmp/dojo-refined-review';await mkdir(shots,{recursive:true});
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
  // Read actual deformed geometry against the real combat camera. This hook is
  // injected only by the test; there is no debug surface in the shipped app.
  await page.route('**/src/app/dojo-three.js',async route=>{
   const response=await route.fetch(),source=await response.text();
   const hook=`window.dojoKickReview=t=>{
    const state={...latest,time:t,round:3,stepped:false,phase:'playing',player:{...latest.player,slash:0},enemy:{...latest.enemy,flash:0,phase:t<.66?'windup':'recover',timer:t<.66?.66-t:.64-(t-.66)}};
    draw(state,true,false);
   };window.dojoReview=()=>{
    const bounds={minX:Infinity,maxX:-Infinity,minY:Infinity,maxY:-Infinity},v=new THREE.Vector3();
    scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
    for(const rig of [player,rival])if(rig.root.visible)rig.root.traverse(o=>{
      if(!o.isMesh)return;
      for(let i=0;i<o.geometry.attributes.position.count;i++){
       o.getVertexPosition(i,v);v.applyMatrix4(o.matrixWorld).project(camera);
       bounds.minX=Math.min(bounds.minX,v.x);bounds.maxX=Math.max(bounds.maxX,v.x);
       bounds.minY=Math.min(bounds.minY,v.y);bounds.maxY=Math.max(bounds.maxY,v.y);
      }
    });
    const buffer=renderer.getDrawingBufferSize(new THREE.Vector2());
    return {...bounds,pixels:renderer.getPixelRatio(),shadow:key.shadow.mapSize.x,buffer:buffer.toArray()};
   };renderer.render(scene,camera);`;
   assert(source.includes('renderer.render(scene,camera);'));await route.fulfill({response,body:source.replace('renderer.render(scene,camera);',hook)});
  });
  await page.goto(origin+'/#/node/motif-stillpoint-dojo');
  await page.waitForFunction(()=>document.querySelector('.dojo-stage')?.dataset.skyline==='ready');
  await page.locator('[data-dojo-pace]').selectOption('step');await page.locator('[data-dojo-begin]').click();
  const check=async label=>{
   const b=await page.evaluate(()=>dojoReview());
   assert(b.minX>-.98&&b.maxX<.98&&b.minY>-.98&&b.maxY<.98,`${name} ${label}: complete fighters fit ${JSON.stringify(b)}`);
   assert(b.pixels>0&&b.pixels<=2);assert(b.buffer[0]*b.buffer[1]<=2400000);assert.equal(b.shadow,1024);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   const cue=await page.locator('.dojo-cue').boundingBox(),stage=await page.locator('.dojo-stage').boundingBox();
   assert(cue&&stage);
   assert(cue.y+cue.height<=stage.y+1||cue.y>=stage.y+stage.height-1,'timing cue must not cover the fighters or floor');
   assert(cue.y>=0&&cue.y+cue.height<=await page.evaluate(()=>innerHeight),'cue stays visible at every tested size');
  };
  await check('separated stance');
  for(let i=0;i<100;i++){
   const read=await page.locator('[data-dojo-readout]').textContent(),wind=read.match(/Wind-up: ([\d.]+)s/);
   if(wind&&Number(wind[1])<=.22)break;
   await page.locator('[data-dojo-beat]').click();
  }
  for(const [width,height,label]of [[390,844,'phone'],[320,568,'small-phone'],[844,390,'landscape'],[1440,1000,'desktop']]){
   await page.setViewportSize({width,height});await page.waitForTimeout(100);await check(label);
   if(name==='chromium'){
    await page.locator('.dojo-stage').screenshot({path:`${shots}/${label}-scene.png`});
    if(label==='phone')await page.screenshot({path:`${shots}/phone-controls.png`});
   }
  }
  for(const [width,height]of [[390,844],[320,568],[844,390],[1440,1000]]){
   await page.setViewportSize({width,height});await page.waitForTimeout(100);
   const frames=await page.evaluate(()=>{
    const bounds=[];for(let i=0;i<=144;i++){dojoKickReview(i/120);if(i%6===0)bounds.push(dojoReview());}return bounds;
   });
   for(const b of frames)assert(b.minX>-.98&&b.maxX<.98&&b.minY>-.98&&b.maxY<.98,`${name} kick at ${width}: ${JSON.stringify(b)}`);
  }
  assert.deepEqual(errors,[]);console.log(`PASS ${name}: full kick chamber/contact/recoil plus separated/close combat fits all four layouts at up to 2 DPR within the 2.4-megapixel budget; ${shots}`);
 }finally{await browser.close();}
}
