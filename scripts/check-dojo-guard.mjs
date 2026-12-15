import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || '/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin = process.env.PALACE_ORIGIN || 'http://127.0.0.1:4393';
const shots = process.env.DOJO_SHOTS || '/tmp/dojo-guard-review';
await mkdir(shots, { recursive: true });
for (const [name, engine] of Object.entries({ chromium, webkit })) {
 const browser = await engine.launch({ headless: true });
 try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(() => {
   localStorage.setItem('palace-welcomed-v1', 'yes');
   document.addEventListener('pointerdown', e => { if (e.target.closest('[data-action=guard]')) window.guardPointerId = e.pointerId; }, true);
  });
  // Test-only state inspection; production keeps its controller private.
  await p.route('**/src/app/dojo.js', async route => {
   const response = await route.fetch();
   const source = (await response.text()).replace('  select();\n  if(new URLSearchParams', '  window.inspectGuard = () => ({phase:s.phase, time:s.time, guard:s.player.guard, guardAt:s.player.guardAt, x:s.player.x, y:s.player.y});\n  select();\n  if(new URLSearchParams');
   await route.fulfill({ response, body: source });
  });
  let visit = 0;
  async function open(footwork = 'stick', pace = 'live') {
   await p.goto(`${origin}/?dojo=2d&guard-check=${++visit}#/node/motif-stillpoint-dojo`);
   await p.locator('[data-dojo-footwork]').selectOption(footwork);
   await p.locator('[data-dojo-pace]').selectOption(pace);
   await p.locator('[data-dojo-begin]').click();
  }
  const guard = p.locator('[data-action=guard]'), stage = p.locator('.dojo-stage');
  async function pointerDown() {
   const box = await guard.boundingBox();
   await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down();
  }
  const held = () => guard.getAttribute('aria-pressed');
  // A released keyboard key must not cancel a pointer still holding Guard.
  await open(); await pointerDown(); const timing = (await p.evaluate(() => inspectGuard())).guardAt;
  await stage.focus(); await p.keyboard.down('k'); await p.keyboard.up('k');
  assert.equal(await held(), 'true');
  assert.equal((await p.evaluate(() => inspectGuard())).guardAt, timing, 'second input does not refresh perfect-guard timing');
  await p.mouse.up(); assert.equal(await held(), 'false');
  // The other order: pointer release leaves the held keyboard input in charge.
  await open(); await stage.focus(); await p.keyboard.down('k'); await pointerDown();
  await p.mouse.up(); assert.equal(await held(), 'true'); await p.keyboard.up('k'); assert.equal(await held(), 'false');
  // Unrelated/lost captures and a secondary mouse button cannot steal Guard.
  await open(); await pointerDown();
  await guard.dispatchEvent('lostpointercapture', { pointerId: 999, pointerType: 'touch' });
  assert.equal(await held(), 'true');
  await p.evaluate(() => document.querySelector('[data-action=guard]').releasePointerCapture(guardPointerId));
  await p.mouse.move(2,2); await p.waitForFunction(() => !inspectGuard().guard);
  await p.mouse.up(); await guard.click({ button: 'right' }); assert.equal(await held(), 'false');
  // Interruptions release captures and require a fresh input after resuming.
  for (const interruption of ['blur', 'visibility', 'pause']) {
   await open(); await pointerDown(); await stage.focus(); await p.keyboard.down('k');
   if (interruption === 'blur') await p.evaluate(() => window.dispatchEvent(new Event('blur')));
   else if (interruption === 'visibility') await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); });
   else await p.keyboard.press('p');
   assert.equal((await p.evaluate(() => inspectGuard())).phase, 'paused'); assert.equal(await held(), 'false');
   assert.equal(await p.evaluate(() => document.querySelector('[data-action=guard]').hasPointerCapture(guardPointerId)), false);
   await p.mouse.up(); await p.keyboard.up('k');
   if (interruption === 'visibility') await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: false }); document.dispatchEvent(new Event('visibilitychange')); });
   await p.locator('[data-dojo-pause]').click(); assert.equal(await held(), 'false');
   await pointerDown(); assert.equal(await held(), 'true'); await p.mouse.up(); assert.equal(await held(), 'false');
  }
  // Direction-button captures also end at pause, with no drift on resume.
  await open('arrows'); const right = await p.locator('[data-move=right]').boundingBox();
  await p.mouse.move(right.x + right.width/2, right.y + right.height/2); await p.mouse.down();
  await p.waitForTimeout(100); await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await p.mouse.up();
  await p.locator('[data-dojo-pause]').click(); const start = await p.evaluate(() => inspectGuard());
  await p.waitForTimeout(120); const end = await p.evaluate(() => inspectGuard());
  assert.equal(end.x, start.x); assert.equal(end.y, start.y);
  // Step mode keeps its explicit toggle; keyboard button activation still works.
  await open('stick', 'step'); await guard.tap(); assert.equal(await held(), 'true');
  await guard.tap(); assert.equal(await held(), 'false');
  await guard.focus(); await p.keyboard.press('Space'); assert.equal(await held(), 'true');
  await p.keyboard.press('Enter'); assert.equal(await held(), 'false');
  if (name === 'chromium') {
   const client = await p.context().newCDPSession(p);
   for (const releaseFirst of [1,2]) {
    await open(); const g = await guard.boundingBox();
    const one = { id:1, x:g.x+g.width/2-4, y:g.y+g.height/2 }, two = { id:2, x:g.x+g.width/2+4, y:g.y+g.height/2 };
    await client.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[one] });
    const time = (await p.evaluate(() => inspectGuard())).guardAt;
    await client.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[one,two] });
    await client.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:releaseFirst === 1 ? [two] : [one] });
    assert.equal(await held(), 'true', `remaining finger guards after finger ${releaseFirst} lifts`);
    assert.equal((await p.evaluate(() => inspectGuard())).guardAt, time);
    await client.send('Input.dispatchTouchEvent', { type:'touchCancel', touchPoints:[] }); assert.equal(await held(), 'false');
   }
  }
  await p.locator('[data-dojo-pause]').click(); await p.screenshot({ path: `${shots}/${name}-phone.png` });
  assert.deepEqual(errors, []);
  console.log(`${name}: overlapping guard inputs, unchanged timing, capture loss, pause/blur/background reset, no drift and step-mode controls pass${name === 'chromium' ? '; native two-touch release in both orders passes' : ''}.`);
 } finally { await browser.close(); }
}
