// Render the in-game meshes once at build-authoring time. No extra runtime GL context.
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'../../stillpoint-chess/node_modules/playwright/index.mjs');
const browser=await chromium.launch();
try{
  const p=await browser.newPage();
  await p.goto((process.env.PALACE_ORIGIN||'http://127.0.0.1:4387')+'/#/reading');
  const portraits=await p.evaluate(async()=>{
    const T=await import('/xi/vendor/three.min.js');
    const {createDojoFighter}=await import('/src/app/dojo-rig.js');
    const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
    renderer.setSize(512,512);renderer.toneMapping=T.ACESFilmicToneMapping;
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.05,12);
    scene.add(new T.HemisphereLight('#b7c3ee','#382839',.85));
    for(const [color,intensity,x,y,z] of [['#ffe2ca',3.1,-4,6,6],['#9be9ff',3.6,4,4,-5],['#fc906a',1.7,-7,3,-3]]){
      const lamp=new T.DirectionalLight(color,intensity);lamp.position.set(x,y,z);scene.add(lamp);
    }
    const rig=createDojoFighter(scene,true),target=new T.Vector3();
    return [1,2,3].map(round=>{
      rig.update({time:0,round,reduced:true});
      rig.root.getObjectByName('head').getWorldPosition(target);
      target.y-=.065;
      camera.position.copy(target).add(new T.Vector3([.78,.63,.94][round-1],.01,1.27));
      camera.lookAt(target);renderer.render(scene,camera);
      const {calls,triangles}=renderer.info.render;
      return {name:rig.root.name,calls,triangles,url:renderer.domElement.toDataURL('image/webp',.94)};
    });
  });
  for(const [i,{name,calls,triangles,url}] of portraits.entries()){
    assert(calls<=110&&triangles<=22000);assert(url.startsWith('data:image/webp;base64,'));
    const bytes=Buffer.from(url.split(',')[1],'base64');
    await writeFile(new URL('../public/artwork/dojo-rival-'+(i+1)+'.webp',import.meta.url),bytes);
    console.log(name,calls,triangles,bytes.length);
  }
}finally{await browser.close()}
