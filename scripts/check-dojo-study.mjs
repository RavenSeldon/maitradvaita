import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'../../stillpoint-chess/node_modules/playwright/index.mjs');
const shots=process.env.DOJO_SHOTS||'/tmp/dojo-study';await mkdir(shots,{recursive:true});
for(const engine of [chromium,webkit]){
  const browser=await engine.launch();
  try{
    const page=await browser.newPage({viewport:{width:1280,height:850}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
    for(const mode of ['3d','2d']){
      await page.goto((process.env.PALACE_ORIGIN||'http://127.0.0.1:4387')+'/?dojo='+mode+'#/node/motif-stillpoint-dojo');
      if(mode==='3d')await page.locator('[data-skyline=ready]').waitFor();
      await page.locator('[data-dojo-pace]').selectOption('step');
      const slider=page.getByRole('slider',{name:'Wind-up frame'});
      for(const round of [1,2,3]){
        const button=page.locator('[data-study="'+round+'"]');
        await button.click();
        assert.equal(await button.getAttribute('aria-pressed'),'true');
        assert.equal(await page.locator('.dojo-curtain').isVisible(),false);
        await slider.press('Home');assert.match(await slider.getAttribute('aria-valuetext'),/Wait/);
        await slider.press('End');assert.match(await slider.getAttribute('aria-valuetext'),/Perfect guard/);
        if(mode==='3d')await page.screenshot({path:shots+'/'+engine.name()+'-study-'+round+'.png'});
        if(round===2){
          await page.getByText('Close study').click();assert.equal(await slider.isVisible(),false);
          assert(await button.evaluate(el=>el===document.activeElement));
        }
      }
      for(const width of [390,320]){
        await page.setViewportSize({width,height:width===390?844:568});
        await page.locator('[data-study="2"]').click();
        if(!await slider.isVisible())await page.locator('[data-study="2"]').click();
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        if(mode==='3d')await page.screenshot({path:shots+'/'+engine.name()+'-study-'+width+'.png'});
      }
      await page.setViewportSize({width:1280,height:800});
      await page.locator('[data-dojo-begin]').click();assert.equal(await slider.isVisible(),false);
      assert.match(await page.locator('[data-dojo-round]').innerText(),/01/);
      assert.equal(await page.locator('[data-dojo-breath]').getAttribute('value'),'100');
      const pause=page.locator('[data-dojo-pause]');
      const box=await pause.boundingBox();if(mode==='3d')assert(box.y+box.height<=800);
      await pause.click();assert.equal(await page.locator('.dojo').getAttribute('data-phase'),'paused');
      assert.deepEqual(errors,[]);
      console.log(engine.name(),mode,'study, keyboard, close, phone layout, untouched round 1 and pause pass');
    }
  }finally{await browser.close();}
}
