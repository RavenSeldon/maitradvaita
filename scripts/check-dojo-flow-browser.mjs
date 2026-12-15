import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4395';
const shots=process.env.DOJO_SHOTS||'/tmp/dojo-flow-fidelity';await mkdir(shots,{recursive:true});
for(const [name,engine] of Object.entries({chromium,webkit})){
 if(process.env.DOJO_BROWSER&&process.env.DOJO_BROWSER!==name)continue;
 const browser=await engine.launch();
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:2});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))errors.push(m.text());});
  await page.addInitScript(()=>{localStorage.setItem('palace-welcomed-v1','yes');localStorage.setItem('palace-dojo-calm-v1','yes');localStorage.setItem('palace-still','false');window.flowFrames=[];});
  await page.route('**/src/app/dojo.js',async route=>{
   const response=await route.fetch(),source=await response.text();
   const hook=`window.flowState=()=>({...structuredClone(s),queued:combatInput.queuedAction});
    window.primeRecovery=()=>{s.player.cooldown=.08;s.player.exposed=s.player.dodge=s.player.slash=0;s.player.breath=90;};
    select();\n  if(new URLSearchParams`;
   await route.fulfill({response,body:source.replace('select();\n  if(new URLSearchParams',hook)});
  });
  await page.route('**/src/app/dojo-three.js',async route=>{
   const response=await route.fetch(),source=await response.text();
   const hook=`const before=performance.now();renderer.render(scene,camera);
    window.flowFrames.push({time:s.time,round:s.round,phase:s.phase,x:s.player.x,wall:performance.now(),draw:performance.now()-before});
    if(window.flowFrames.length>1000)window.flowFrames.shift();
    window.flowQuality={ratio:renderer.getPixelRatio(),buffer:renderer.getDrawingBufferSize(new THREE.Vector2()).toArray(),shadow:key.shadow.mapSize.x,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,quiet:quietMode,reduced:reducedMode,motes:motes.visible};`;
   await route.fulfill({response,body:source.replace('renderer.render(scene,camera);',hook)});
  });
  await page.goto(origin+'/#/node/motif-stillpoint-dojo');await page.locator('.dojo-stage[data-renderer="3d"]').waitFor();
  await page.waitForFunction(()=>document.querySelector('.dojo-stage').dataset.skyline!=='loading');
  await page.locator('[data-dojo-begin]').click();await page.locator('.dojo-stage').focus();
  await page.keyboard.down('ArrowRight');await page.waitForTimeout(350);await page.keyboard.up('ArrowRight');
  const queued=await page.evaluate(()=>{primeRecovery();document.querySelector('.dojo-stage').dispatchEvent(new KeyboardEvent('keydown',{key:'j',bubbles:true}));return flowState();});
  assert.equal(queued.queued,'strike');assert.equal(queued.player.breath,90);
  await page.waitForFunction(()=>flowState().queued===null&&flowState().player.slash>0);
  const fired=await page.evaluate(()=>flowState());assert(fired.player.breath<90);assert(fired.player.cooldown>.2);
  if((await page.evaluate(()=>flowState())).phase==='playing')await page.locator('[data-dojo-pause]').click();
  assert.equal((await page.evaluate(()=>flowState())).phase,'paused');
  const samples=await page.evaluate(()=>flowFrames.slice());
  for(let i=1;i<samples.length;i++)if(samples[i].round===samples[i-1].round)assert(samples[i].time>=samples[i-1].time,'input painting must not rewind any live rig frame');
  const count=await page.evaluate(()=>flowFrames.length);await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>flowFrames.length),count,JSON.stringify(await page.evaluate(()=>({phase:flowState().phase,frames:flowFrames.slice(-14)}))));
  const quality=await page.evaluate(()=>flowQuality);assert.equal(quality.shadow,2048);assert(quality.ratio>1.5&&quality.ratio<=2);assert(quality.buffer[0]*quality.buffer[1]<=2400000);
  await page.locator('.dojo-stage').screenshot({path:`${shots}/${name}-desktop.png`});
  await page.locator('[data-dojo-pause]').click();
  const stopped=await page.evaluate(()=>{primeRecovery();const stage=document.querySelector('.dojo-stage');stage.dispatchEvent(new KeyboardEvent('keydown',{key:'j',bubbles:true}));stage.dispatchEvent(new KeyboardEvent('keydown',{key:'p',bubbles:true}));return flowState();});
  assert.equal(stopped.phase,'paused');assert.equal(stopped.queued,null);await page.waitForTimeout(180);assert.deepEqual(await page.evaluate(()=>flowState()),stopped);
  await page.locator('[data-dojo-paused-pace]').selectOption('step');await page.locator('[data-dojo-pause]').click();
  await page.evaluate(()=>{localStorage.setItem('palace-still','true');document.querySelector('#still').click();});
  assert.equal(await page.evaluate(()=>flowQuality.quiet),true);assert.equal(await page.evaluate(()=>flowQuality.reduced),false);assert.equal(await page.evaluate(()=>flowQuality.motes),false);
  const stepped=await page.evaluate(()=>{primeRecovery();document.querySelector('.dojo-stage').dispatchEvent(new KeyboardEvent('keydown',{key:'j',bubbles:true}));return flowState();});
  assert.equal(stepped.queued,null);assert.equal(stepped.player.slash,0,'step mode cannot defer the strike into a later beat');
  for(const [width,height]of [[390,844],[320,568],[844,390]]){
   await page.setViewportSize({width,height});await page.waitForTimeout(100);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.locator('.dojo-stage').screenshot({path:`${shots}/${name}-${width}.png`});
  }
  const durations=samples.filter(f=>f.phase==='playing').map(f=>f.draw).sort((a,b)=>a-b);
  console.log(`${name}: buffered keyboard strike, cost/timing, pause cancellation, one-beat isolation, monotonic rendered time and 2x/2048 detail pass. CPU render p50=${durations[Math.floor(durations.length*.5)]?.toFixed(1)}ms p95=${durations[Math.floor(durations.length*.95)]?.toFixed(1)}ms; ${quality.calls} calls, ${quality.triangles} triangles. These are headless measurements, not device FPS.`);
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
}
