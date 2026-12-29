import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.PALACE_URL || 'http://127.0.0.1:4392';
const shots = await mkdtemp(join(tmpdir(), 'mobile-front-door-'));
for (const [engine,type] of Object.entries({chromium,webkit})) {
 const browser=await type.launch();
 try {
  for(const [width,height] of [[320,667],[360,800],[390,844],[412,915],[430,932]]) {
   const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
   const errors=[]; page.on('pageerror',e=>errors.push(e.message));
   await page.goto(origin);
   for(const prefix of ['.threshold','.cosmos-intro']) {
    if(prefix==='.cosmos-intro'){await page.keyboard.press('Escape');await page.reload();}
    const root=page.locator(prefix+' .author-neon');await root.waitFor();
    assert.equal(await root.locator('.astral-crow').count(),22);
    assert.equal(await root.locator('.astral-crows[aria-hidden=true]').count(),1);
    assert(await root.locator('.astral-crow').evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).pointerEvents==='none'&&getComputedStyle(n).animationName==='none')));
    await page.evaluate(async()=>{const image=new Image();image.src='./public/artwork/astral-crows-sprite.webp';await image.decode();});
    await root.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>{if(!img.getAttribute("src")&&img.dataset.portraitSrc)img.src=img.dataset.portraitSrc;img.loading="eager";return img.decode();})));await page.evaluate(()=>document.fonts.ready);
    assert.equal(await root.locator('.author-flag-title').textContent(),'BEN.MD');
    assert.deepEqual(await root.locator('.author-flag-names span').allTextContents(),['Death Da Kidd','Chrollo Lucifer']);
    const sizes=await root.evaluate(e=>({title:parseFloat(getComputedStyle(e.querySelector('.author-flag-title')).fontSize),names:parseFloat(getComputedStyle(e.querySelector('.author-flag-names')).fontSize),artists:parseFloat(getComputedStyle(e.querySelector('.author-music-banner strong')).fontSize)}));
    // The live mobile design shares an 18px secondary tier; BEN.MD leads both.
    assert(sizes.title>sizes.names && sizes.names>=sizes.artists,'author flag must lead the artist dedication');
    assert.equal(await root.locator('.author-night-orca .astral-crow').count(),0);
    assert.equal(await root.locator('.author-domain-tag').textContent(),'伏魔御廚子');
    assert.equal(await root.locator('.author-domain-tag').isVisible(),true);
    assert.equal(await root.locator('.author-star').count(),22);
    assert.equal(await root.locator('.author-constellation-cast .astral-crow').count(),22);
    assert.equal(await root.locator('.author-dojo-gateway').getAttribute('href'),'#/node/motif-nirvana');
    const next=root.getByRole('button',{name:'Next constellation portrait'});
    const box=await next.boundingBox();assert(box.width>=44 && box.height>=44,`${engine} ${width} ${prefix}: small tap target ${JSON.stringify(box)}`);
    const artists=await root.locator('.author-music-banner strong').allTextContents();assert.deepEqual(artists,['FKA twigs','Esdeekid','Z3than']);
    for(const label of await root.locator('.author-music-banner strong').all()){const b=await label.boundingBox();assert(b.x>=0&&b.x+b.width<=width,`${engine} ${width}: clipped artist`);}
    assert.equal(await root.locator('.author-wheel-sparks i:visible').count(),10);
    for(let i=0;i<22;i++){await next.tap();assert.equal(await root.locator('.author-wheel').getAttribute('data-wheel-index'),String((i+1)%22));}
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${engine} ${width}: overflow`);
    if(prefix==='.cosmos-intro' && width===390) await page.screenshot({path:join(shots, `mobile-front-${engine}.png`)});
   }
   await page.locator('.cosmos-intro .author-hel-point').tap();await page.locator('.wakanda-hero').waitFor();
   assert.equal(new URL(page.url()).hash,'#/node/motif-nirvana');
   assert.equal(await page.locator('.wakanda-intro h1').textContent(),'CYBERHALLA');
   await page.getByRole('button',{name:'Load YouTube player'}).scrollIntoViewIfNeeded();
   assert(await page.getByRole('link',{name:'Open on YouTube'}).isVisible());
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual(errors,[]);console.log(`PASS ${engine} ${width}x${height}: first/return visits, 44px controls, all faces, artists, stars, HEL, song card, no overflow/errors`);
   await page.close();
  }
 } finally {await browser.close();}
}

console.log(`Screenshots: ${shots}`);
