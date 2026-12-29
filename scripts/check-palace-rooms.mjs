import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {realms} from '../src/app/realms.js';
import assert from 'node:assert/strict';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const data=JSON.parse(await readFile('dist/data.json','utf8'));
const routes=[
 ...realms.flatMap(r=>['realm/'+r.id,'systems/'+r.id]),
 ...data.nodes.filter(n=>n.kind==='work').map(n=>'systems/'+n.id),
 ...data.chambers.filter(r=>r.rooms).flatMap(c=>['chamber/'+c.work,...c.rooms.map(r=>'chamber/'+c.work+'/'+r.id)]),
 ...['about','expansions','strata','symbols','tongues','reading','reading/fourth-sight','reading/motif-manjushri','systems'],
 ...data.nodes.map(n=>'node/'+n.id)
];
const samples=['realm/research','realm/language','realm/ariela','systems/research','systems/practice','systems/ariela','chamber/sidus','chamber/schrodingers-civilization/tale','node/motif-manjushri','node/sidus-e1','node/seventh-seat','node/ben-amuwo','node/motif-nirvana','node/motif-stillpoint-dojo','node/motif-council-threshold','node/huma-n','node/schrociv-atlas-question-readers','about','strata','expansions','symbols','reading','tongues','reading/motif-manjushri'];
const [dest='../rooms',sizes='320,1366',engine='chromium',mode='full']=process.argv.slice(2);
const b=await ({chromium,webkit})[engine].launch();
const failures=[], report=[];
await mkdir(dest,{recursive:true});
try{
 for(const width of sizes.split(',').map(Number)){
  const p=await b.newPage({viewport:{width,height:width<=360?667:850},hasTouch:width<800,reducedMotion:'reduce'});
  p.setDefaultTimeout(15000);
  p.on('pageerror',e=>failures.push([width,p.url(),e.message]));
  await p.route(/^https:/,r=>r.abort());
  await p.goto((process.env.PALACE_URL||'http://127.0.0.1:4387')+'/?dojo=2d#/realm/research');
  await p.locator('.realm-page').waitFor();
  await p.evaluate(()=>document.fonts.ready);
  for(const route of mode==='sample'?samples:routes){
   const result=await p.evaluate(async route=>{
    if(location.hash!=='#/'+route)await new Promise(resolve=>{
     window.addEventListener('hashchange',resolve,{once:true});
     location.hash='#/'+route;
    });
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const m=document.querySelector('main'),heading=m.querySelector('h1')||m.querySelector('h2');
    const overflow=[...m.querySelectorAll('h1,h2,h3,p,button,summary,.realm-ribbon a,.realm-system-entry')].filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+3 && getComputedStyle(el).overflowX==='visible').map(e=>e.className+' '+e.textContent.trim().slice(0,24));
    return {title:heading?.innerText.trim(),top:Math.round(heading?.getBoundingClientRect().top),overflow,extra:document.documentElement.scrollWidth-innerWidth};
   },route);
   report.push({width,route,...result});
   if(result.extra>1||!result.title||/not found|lost your way|not ready/i.test(result.title))failures.push({width,route,...result});
   if(samples.includes(route)){
     await p.waitForTimeout(130);
     await p.screenshot({path:dest+'/'+width+'-'+route.replaceAll('/','-')+'.png'});
   }
  }
  console.log(width,report.length,failures.length);
  await p.close();
 }
}finally{await b.close();await writeFile(dest+'/results.json',JSON.stringify(report,null,2));}
console.log('Routes with overflowing elements',report.filter(r=>r.overflow.length).length,'of',report.length);
assert.deepEqual(failures,[]);
