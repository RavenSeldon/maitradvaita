import assert from 'node:assert/strict';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4392';const shots=await mkdtemp(join(tmpdir(),'portrait-edges-'));
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
  await page.goto(origin+'/#/');const root=page.locator('.cosmos-intro .author-neon');await root.waitFor();
  for(const [label,css,index] of [['Golden Grin','golden-grin',4],['Frank Ocean','emerald-stillness',8],['Tserri','silver-smile',9],['Hisoka','hisoka',10]]){
   const figure=root.locator('.author-star-'+css),img=figure.locator('img');await img.evaluate(i=>i.decode());
   const alpha=await img.evaluate(i=>{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const g=c.getContext('2d');g.drawImage(i,0,0);const d=g.getImageData(0,0,c.width,c.height).data;let clear=0,opaque=0;for(let n=3;n<d.length;n+=4){if(d[n]===0)clear++;if(d[n]>240)opaque++;}return {clear:clear/(c.width*c.height),opaque:opaque/(c.width*c.height),corners:[d[3],d[(c.width-1)*4+3],d[(c.width*(c.height-1))*4+3],d[d.length-1]]};});
   assert(alpha.clear>.12 && alpha.opaque>.1,`${label} must have real alpha and a preserved portrait: ${JSON.stringify(alpha)}`);
   // One alpha level is sub-visible edge residue from the generated cutout;
   // an actual matte or faded rectangular plate must still fail.
   assert(alpha.corners.every(a=>a<=1),`${label} must not have a visible rectangular background: ${alpha.corners}`);
   assert.equal(await img.evaluate(i=>getComputedStyle(i).maskImage),'none');assert.equal(await img.evaluate(i=>getComputedStyle(i).filter),'none');
   const next=root.getByRole('button',{name:'Next constellation portrait'});await next.focus();await page.keyboard.press('Home');for(let i=0;i<index;i++)await next.click();
   assert.equal(await figure.getAttribute('aria-hidden'),'false');assert.equal(await figure.locator('strong').textContent(),label);
   await root.locator('.author-wheel').screenshot({path:join(shots,`${name}-${css}.png`)});
   console.log(`PASS ${name} ${label}: genuine alpha, transparent corners, no fade or burn filter`);
  }
 }finally{await browser.close();}
}
console.log(`Screenshots: ${shots}`);
