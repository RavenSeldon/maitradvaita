// Exercise the same slow pull, fast flick and reversal in both phone engines.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base=process.env.PALACE_URL || 'http://127.0.0.1:4486';
const dir=process.env.SHOTS || '../pixy-drift-checks';
await mkdir(dir,{recursive:true});
async function test(engine) {
  const b=await engine.launch();
  try {
    const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(9000);
    await p.goto(base+'/?pixy=guide#/node/bookworm');
    await p.tap('[data-accompany]');
    await p.waitForTimeout(1040);
    const pet=p.locator('#pixy');
    const trace=await pet.evaluate(el=>new Promise(resolve=>{
      const start=performance.now(), samples=[];
      function tick(now) {
        const ms=now-start;
        let top=0;
        for (const [at,duration,distance] of [[100,1400,380],[2300,480,600],[2900,680,-415],[4200,580,-390]]) {
          const f=Math.min(1,Math.max(0,(ms-at)/duration));
          top+=distance*(1-Math.cos(Math.PI*f))/2;
        }
        window.scrollTo(0,top);
        const r=el.getBoundingClientRect();
        samples.push({ms,scroll:scrollY,x:r.x+24,y:r.y+24,visible:!!r.width && !el.hidden});
        if (ms<7100) requestAnimationFrame(tick);
        else resolve(samples);
      }
      requestAnimationFrame(tick);
    }));
    const name=dir+'/'+engine.name();
    await writeFile(name+'.json',JSON.stringify(trace));
    await p.screenshot({path:name+'.png',scale:'css'});
    assert.ok(trace.every(s=>s.visible && s.x>300 && s.x<=366 && s.y>=24 && s.y<715));
    assert.ok(Math.max(...trace.map(s=>s.scroll))>930);
    const initial=trace[0].y;
    assert.ok(trace.some(s=>s.ms<1500 && s.y<initial-12));
    let largest=0;
    for(let i=1;i<trace.length;i++){
      const a=trace[i-1],c=trace[i];
      const step=Math.hypot(a.x-c.x,a.y-c.y);
      largest=Math.max(largest,step);
      assert.ok(step<5+.95*(c.ms-a.ms),JSON.stringify({a,c}));
    }
    assert.ok(Math.abs(trace.at(-1).y-trace.at(-4).y)<.1);
    const animations=()=>pet.evaluate(el=>el.getAnimations({subtree:true}).map(a=>a.animationName));
    assert.ok((await animations()).includes('pixy-hover'));
    const offset=await pet.evaluate(el=>{
      const box=el.getBoundingClientRect(), ink=el.querySelector('canvas').getBoundingClientRect();
      return Math.hypot(ink.left+ink.width/2-box.left-24,ink.top+ink.height/2-box.top-24);
    });
    assert.ok(offset<5,'core too far from touch centre: '+offset);
    const menu=async()=>{await p.tap('#red-thread');await p.tap('[data-call-pixy]');};
    await menu();
    if (await p.locator('[data-motion]').textContent()==='Wake wings') await p.tap('[data-motion]');
    await p.tap('[data-motion]');
    await p.tap('#pixy-panel [data-close]');
    await p.waitForTimeout(650);
    assert.deepEqual(await animations(),[]);
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.tap('#pixy');
    await p.evaluate(()=>scrollBy(0,500));
    await p.locator('#pixy[data-mobile=perched]').waitFor();
    await p.waitForTimeout(350);
    const resting=await pet.boundingBox();
    await p.waitForTimeout(400);
    assert.deepEqual(await pet.boundingBox(),resting);
    assert.deepEqual(await animations(),[]);
    await p.goto(base+'/#/');
    await p.locator('.cosmos-page').waitFor({state:'attached'});
    assert.equal(await pet.count(),0);
    assert.deepEqual(errors,[]);
    console.log(engine.name(),trace.length,'frames, largest step',largest.toFixed(1),'px. Margin, reversal, hover, still wings, reduced motion and home passed.');
  } finally {await b.close();}
}
await Promise.all([test(chromium),test(webkit)]);
