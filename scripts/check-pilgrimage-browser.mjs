import assert from 'node:assert/strict';
import { passages, influences } from '../src/app/pilgrimage.js';
const playwright = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4387';
for (const name of process.env.PALACE_BROWSER ? [process.env.PALACE_BROWSER] : ['chromium', 'webkit']) {
  const browser = await playwright[name].launch();
  try {
    for (const width of [320,390,1360]) {
      const page = await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
      page.setDefaultTimeout(9000);
      const errors = [];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{ if (m.type()==='error') errors.push(m.text()); });
      await page.addInitScript(()=>{
        localStorage.setItem('palace-welcomed-v1','yes');
        localStorage.setItem('palace-dojo-calm-v1','yes');
      });
      await page.goto(origin+'/#/cyberhalla',{waitUntil:'domcontentloaded'});
      const path = page.locator('.cyberhalla-pilgrimage');
      const doors = path.getByRole('link');
      await path.waitFor();
      await page.evaluate(()=>document.fonts.ready);
      assert.equal(await doors.count(),4);
      assert.equal(await page.locator('#still').getAttribute('aria-pressed'),'true');
      const fits = async () => assert.ok(await path.evaluate(el=>
        el.scrollWidth<=el.clientWidth+1 && el.getBoundingClientRect().right<=innerWidth+1 &&
        document.documentElement.scrollWidth<=innerWidth+1),'overflows at '+width);
      await fits();
      if (process.env.PALACE_SHOTS) await path.screenshot({path:process.env.PALACE_SHOTS+'/'+name+width+'.png'});
      await path.locator('summary').click();
      await fits();
      assert.equal(await path.getByRole('listitem').count(),influences.flatMap(g=>g.names).length);
      assert.equal(await path.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.playState==='running').length),0);
      await path.locator('summary').click();
      for (const [i,room] of passages.entries()) {
        const door = path.getByRole('link',{name:new RegExp(room.name,'i')});
        await door.focus();
        // macOS WebKit uses Option-Tab to include links in sequential navigation.
        const tab = name==='webkit' ? 'Alt+Tab' : 'Tab';
        await page.keyboard.press(tab);
        await page.keyboard.press('Shift+'+tab);
        assert.ok(await door.evaluate(a=>a===document.activeElement && getComputedStyle(a).outlineStyle!=='none'),room.name+' focus: '+await page.evaluate(()=>document.activeElement.outerHTML.slice(0,110)));
        if(i%2) await page.keyboard.press('Enter');
        else await door.click();
        await page.locator('article[data-node="'+room.id+'"]').waitFor();
        assert.equal(new URL(page.url()).hash,room.href);
        await page.goBack();
        await path.waitFor();
      }
      await page.locator('#layers-open').click();
      await page.locator('#layers-panel input[value="myth"]').uncheck();
      await path.waitFor({state:'detached'});
      assert.deepEqual(errors,[]);
      console.log(name,width,'passed',origin);
      await page.close();
    }
  } finally { await browser.close(); }
}
