import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4395';
const shots=process.env.DOJO_SHOTS||'/tmp/dojo-character-detail';await mkdir(shots,{recursive:true});
for(const [name,engine]of Object.entries({chromium,webkit})){
 const browser=await engine.launch();
 try{
  const page=await browser.newPage({viewport:{width:1280,height:1360}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(origin+'/#/reading');
  await page.setContent('<style>body{margin:0;background:#070d19}canvas{display:block}.label{position:absolute;color:#b7e5e2;font:12px monospace;padding:14px;letter-spacing:1px}</style>');
  const stats=await page.evaluate(async()=>{
   const THREE=await import('/xi/vendor/three.min.js'),{createDojoFighter}=await import('/src/app/dojo-rig.js');
   const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(1280,1360);renderer.setPixelRatio(1);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;document.body.append(renderer.domElement);renderer.setScissorTest(true);
   const panels=[['FACE / REST','face',.5,false],['FACE / GUARD','face',.5,false],['FACE / LAUGH','face',.5,false],['HAND / OPEN','hand',.5,false],
    ['KNEE / CHAMBER','kick',.55,true],['KICK / CONTACT','kick',.66,true],['KICK / RECOIL','kick',.94,true],['KICK / SETTLED','kick',1.5,true],
    ['COAT / BACK','back',.5,false],['HAND / CONTACT','hand',.25,false],['FACE / IMPACT','face',.5,true],['STRIKE / RETURN','strike',.4,false],
    ['GUARD / ABSORB','absorb',.16,false],['HIT / WEIGHT','absorb',.16,true],['COUNTER / FLOW','counter',.28,false],['BRACER / BINDING','hand',.5,true]];
   const stats=[];
   for(const [index,[label,view,end,rival]]of panels.entries()){
    const scene=new THREE.Scene();scene.background=new THREE.Color('#070d19');scene.add(new THREE.HemisphereLight('#abc8df','#1b1823',1));
    for(const [color,intensity,x,y,z]of [['#ffdfc6',3.4,-4,8,6],['#65e6e8',2.4,5,5,-6],['#e66caf',1.15,-6,4,-2]]){
     const light=new THREE.DirectionalLight(color,intensity);light.position.set(x,y,z);scene.add(light);
    }
    const rig=createDojoFighter(scene,rival);rig.update({time:0,quiet:true});
    for(let i=1;i<=Math.round(end*120);i++){
     const time=i/120,attack=view==='kick'||view==='strike'||label==='HAND / CONTACT'||view==='counter';
     const kata=attack?{stage:view==='kick'?2:0,hand:-1,elapsed:view==='counter'?time-.20:time,windup:view==='kick'?.66:.12,active:.18,recovery:.2}:null;
     rig.update({time,quiet:true,guard:label.endsWith('GUARD')||label==='GUARD / ABSORB'||view==='counter'&&time<.20,contact:view==='absorb'||view==='counter'?{at:.1,strength:1,kind:rival?'hit':'guard'}:null,laugh:label.endsWith('LAUGH'),hurt:label.endsWith('IMPACT'),kata:kata&&time<kata.windup+kata.active+kata.recovery?kata:null});
     scene.updateMatrixWorld(true);
     rig.root.traverse(o=>{if(o.isSkinnedMesh)for(let j=0;j<o.geometry.attributes.position.count;j++){
      const p=new THREE.Vector3();o.getVertexPosition(j,p);if(!p.toArray().every(Number.isFinite)||p.length()>3)throw Error('Invalid skin in '+label);
     }});
    }
    const target=new THREE.Vector3(0,.94,0),offset=new THREE.Vector3(2.3,.75,3.6);
    if(view==='face'){rig.root.getObjectByName('head').getWorldPosition(target);offset.set(.18,.01,.90);}
    if(view==='hand'){rig.root.getObjectByName('wrapped fist').getWorldPosition(target);offset.set(.22,.06,.40);}
    if(view==='back')offset.set(-2.3,.55,-3.6);
    const camera=new THREE.PerspectiveCamera(32,320/340,.05,20);camera.position.copy(target).add(offset);camera.lookAt(target);
    const x=index%4*320,y=(3-Math.floor(index/4))*340;
    renderer.setViewport(x,y,320,340);renderer.setScissor(x,y,320,340);renderer.render(scene,camera);
    if(renderer.info.render.calls>110||renderer.info.render.triangles>22000)throw Error(`Character rendering budget exceeded in ${label}: ${renderer.info.render.calls} calls / ${renderer.info.render.triangles} triangles`);
    stats.push({label,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles});
    const tag=document.createElement('div');tag.className='label';tag.textContent=label;tag.style.left=x+'px';tag.style.top=(1020-y)+'px';document.body.append(tag);
   }
   return stats;
  });
  await page.screenshot({path:`${shots}/${name}-detail.png`});assert.deepEqual(errors,[]);
  console.log(`PASS ${name}: sixteen detailed poses; finite skin throughout 120 Hz sequences; max ${Math.max(...stats.map(s=>s.calls))} calls / ${Math.max(...stats.map(s=>s.triangles))} triangles per fighter. ${shots}/${name}-detail.png`);
 }finally{await browser.close();}
}
