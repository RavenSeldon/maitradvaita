// A reader should be able to find a motif, compare its lines and return to the same result.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4387';
const out = process.env.READING_OUTPUT;
if (out) await mkdir(out, {recursive:true});
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    for (const width of [320,390,1360]) {
      const page = await browser.newPage({viewport:{width,height:width === 320 ? 667 : 844}, reducedMotion:'reduce', hasTouch:width < 700});
      const errors = [];
      page.on('pageerror', err => errors.push(err.message));
      page.setDefaultTimeout(5000);
      const capture = async name => {
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth + 1),name);
        if (out) await page.screenshot({path:out+'/'+engine.name()+'-'+width+'-'+name+'.png'});
      };
      await page.goto(origin+'/#/reading');
      await page.locator('[data-archive-search]').click();
      const input = page.locator('#index-query');
      await input.fill('blade');
      await input.press('Enter');
      const blade = page.locator('.archive-record[data-node-id="motif-manjushri"]');
      assert.ok(await blade.evaluate(el=>el===document.activeElement));
      await capture('result');
      await page.keyboard.press('Enter');
      await page.locator('.echo-door').waitFor();
      await page.goBack();
      await blade.waitFor();
      assert.equal(await input.inputValue(),'blade');
      assert.ok(await blade.evaluate(el=>el===document.activeElement),'Back restores keyboard focus');
      await blade.click();
      await page.locator('.echo-door').waitFor();
      await page.locator('[data-guide-read]').click();
      await capture('blade');
      const door = page.locator('.echo-door');
      await door.evaluate(el=>el.scrollIntoView({block:'center'}));
      await capture('echo-door');
      if (width < 700) await door.tap(); else await door.click();
      const echo = page.locator('.echo-reading');
      await echo.waitFor();
      assert.equal(await echo.locator('blockquote').count(),2);
      assert.equal(await page.locator('#connection-mode').inputValue(),'all');
      await echo.locator('summary').click();
      assert.match(await echo.locator('details p').innerText(),/without flattering/);
      await capture('echo');
      await echo.locator('a').last().click();
      await page.locator('.thread-return a').click();
      await echo.waitFor();
      assert.ok(await echo.locator('details').evaluate(el=>el.open),'Keep the opened explanation on return');
      await page.locator('#connection-mode').selectOption('documented');
      assert.equal(await echo.count(),0);
      assert.equal(await page.locator('.connection-path').count(),0);
      await page.goto(origin+'/#/reading/motif-manjushri');
      await echo.waitFor();
      assert.equal(await page.locator('#connection-to').inputValue(),'motif-honest-mirror');
      await page.locator('#layers-open').click();
      await page.locator('#layers-panel input[value="myth"]').uncheck();
      assert.equal(await echo.count(),0);
      assert.equal(await page.locator('#connection-to option[value="motif-honest-mirror"]').count(),0);
      assert.deepEqual(errors,[]);
      await page.close();
      console.log(engine.name(),width,'PASS · result focus, Back, paired lines, thread return, documented mode and hidden Myth');
    }
  } finally { await browser.close(); }
}
