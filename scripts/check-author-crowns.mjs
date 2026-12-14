import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_URL||'http://127.0.0.1:4392';
const shots='/private/tmp/author-crowns-review';await mkdir(shots,{recursive:true});
for(const [name,engine] of Object.entries({chromium,webkit})){
 const browser=await engine.launch();const errors=[];
 try{for(const [width,height] of [[390,844],[320,568],[1440,1000]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:width<700});page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('palace-welcomed-v1','yes'));
  await page.goto(origin+'/#/');const root=page.locator('.cosmos-intro .author-neon'),crowns=root.locator('.author-crowns'),wheel=root.locator('.author-wheel');
  await wheel.locator('.author-star').first().waitFor();await wheel.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>{if(!i.getAttribute('src')&&i.dataset.portraitSrc)i.src=i.dataset.portraitSrc;i.loading='eager';return i.decode();})));
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await root.locator('[data-crown-portrait]').count(),2);assert.equal(await wheel.locator('.author-star').count(),22);
  const crownBounds=await crowns.boundingBox(),trackBounds=await wheel.locator('.author-constellation-cast').boundingBox();assert(crownBounds.y+crownBounds.height<=trackBounds.y,'the two crowns sit atop the orbit');assert(await crowns.evaluate(e=>e.closest('.author-wheel')!==null));
  assert(await root.locator('.author-music-encore').textContent().then(t=>t.includes('Kendrick Lamar')));
  const mark=await root.locator('.author-lightning-mark').boundingBox();assert(mark.x>=0&&mark.x+mark.width<=width);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  if(width===390){const controls=await wheel.locator('.author-wheel-controls').boundingBox(),dock=await page.locator('.wayfinder').boundingBox();assert(controls.y+controls.height<=dock.y,'carousel controls clear the mobile dock');}
  assert.equal(await root.locator('.author-roster').count(),0,'all anime portraits remain in the carousel');
  const expected=['Itachi · Author','Chrollo Lucifer','Gojo','Eren','Golden Grin','Tanjiro','Urek','Beyond Netero','Frank Ocean','Tserri','Hisoka','Amaterasu','Benimaru','Giorno','Enel','Katarina','Death D. Kidd','Monkey D. Luffy','Kizaru','Modulo Yuji','Dabura','Kenjaku'];
  assert.deepEqual((await wheel.locator('[data-portrait-select]').evaluateAll(es=>es.map(e=>e.title))).sort(),expected.sort());
  const lead=await root.locator('.author-crown-portrait img').first().boundingBox(),small=await wheel.locator('[data-wheel-position=active] img').boundingBox();assert(lead.height>small.height*1.1,'the two crowns are larger');
  const comet=wheel.locator(':scope > .author-comet');assert.equal(await comet.count(),1);assert(await comet.isVisible());
  await page.screenshot({path:`${shots}/${name}-${width}-front.png`});
  for(const id of ['yuji','dabura']){
   const crown=root.locator(`[data-crown-portrait=${id}]`);await crown.click();const dialog=wheel.locator('dialog');assert(await dialog.evaluate(d=>d.open));
   await dialog.locator('.portrait-focus-art img').evaluate(i=>i.decode());assert.equal((await dialog.locator('figcaption').textContent()).toLowerCase(),id==='yuji'?'modulo yuji':id);
   assert.equal(await dialog.getAttribute('data-cutout'),'true');await page.keyboard.press('Escape');assert(await crown.evaluate(e=>e===document.activeElement),'focus returns to the chosen crown');
  }
  const picker=wheel.getByRole('combobox',{name:'Choose constellation portrait'});
  assert.equal(await picker.locator('option').count(),22);
  for(const [label,value] of [['Monkey D. Luffy','17'],['Amaterasu','11'],['Kenjaku','21']]){
   await picker.selectOption({label});assert.equal(await wheel.getAttribute('data-wheel-index'),value);
   assert.equal(await wheel.locator('[data-wheel-position=active] figcaption strong').textContent(),label);
  }
  await picker.selectOption('0');
  const opener=wheel.locator('[data-portrait-enlarge]');await opener.click();const detail=wheel.locator('dialog');
  for(const label of ['Monkey D. Luffy','Amaterasu','Kenjaku']){
   const choice=detail.getByRole('button',{name:`View ${label} portrait`,exact:true});await choice.scrollIntoViewIfNeeded();await choice.click();
   await detail.locator('.portrait-focus-art img').evaluate(i=>i.decode());assert.equal(await detail.locator('figcaption').textContent(),label);
  }
  await page.keyboard.press('Escape');assert(await opener.evaluate(e=>e===document.activeElement));
  if(width===390){
   const alpha=await wheel.locator('[data-portrait-cutout] img').evaluateAll(async imgs=>Promise.all(imgs.map(async img=>{
    if(!img.getAttribute("src")&&img.dataset.portraitSrc)img.src=img.dataset.portraitSrc;img.loading="eager";await img.decode();const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);const d=ctx.getImageData(0,0,canvas.width,canvas.height).data;let clear=0;for(let j=3;j<d.length;j+=4)clear+=d[j]===0;
    const css=getComputedStyle(img);return{src:img.src.split('/').pop(),clear:clear/(d.length/4),corners:[d[3],d[canvas.width*4-1],d[d.length-canvas.width*4+3],d[d.length-1]],filter:css.filter,mask:css.maskImage,blend:css.mixBlendMode};
   })));
   assert.equal(alpha.length,15);for(const a of alpha){assert(a.clear>.2,`${a.src}: transparent background`);assert(a.corners.every(v=>v<=1),`${a.src}: no opaque corner`);assert.equal(a.filter,'none');assert.equal(a.mask,'none');assert.equal(a.blend,'normal');}
   await page.goto(origin+'/?portrait=enel#/');await page.waitForFunction(()=>document.querySelector('.cosmos-intro .author-wheel')?.dataset.wheelIndex==='14');
   const active=page.locator('.cosmos-intro [data-wheel-position=active]');assert((await active.textContent()).includes('Enel'));await active.locator('img').evaluate(i=>i.decode());await page.screenshot({path:`${shots}/${name}-enel.png`});
   await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('.cosmos-intro .portrait-sky-stars > g').first().evaluate(e=>getComputedStyle(e).animationName),'none');
  }
  await page.close();console.log(`PASS ${name} ${width}: crown hierarchy, portrait dialogs, transparent edges, mobile layout`);
 }assert.deepEqual(errors,[]);}finally{await browser.close();}
}
console.log(shots);
