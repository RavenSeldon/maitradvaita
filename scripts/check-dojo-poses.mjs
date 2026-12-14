import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
const origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4392';
await mkdir('/private/tmp/dojo-pose-review',{recursive:true});
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:1050,height:780}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto(origin+'/#/reading');
 await page.setContent('<style>body{margin:0;background:#070d19}canvas{display:block}.label{position:absolute;color:#b7e5e2;font:12px monospace;padding:16px;letter-spacing:2px}</style>');
 const stats=await page.evaluate(async()=>{
  const THREE=await import('/xi/vendor/three.min.js'),{createDojoFighter}=await import('/src/app/dojo-rig.js');
  const scene=new THREE.Scene();scene.background=new THREE.Color('#070d19');
  scene.add(new THREE.HemisphereLight('#abc8df','#1b1823',1));
  for(const [color,intensity,x,y,z]of [['#ffdfc6',3.4,-4,8,6],['#65e6e8',2.4,5,5,-6],['#e66caf',1.15,-6,4,-2]]){
    const light=new THREE.DirectionalLight(color,intensity);light.position.set(x,y,z);scene.add(light);
  }
  const rig=createDojoFighter(scene);rig.root.rotation.y=.28;
  const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(1050,780);renderer.setPixelRatio(1);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;document.body.append(renderer.domElement);renderer.setScissorTest(true);
  const camera=new THREE.PerspectiveCamera(32,350/390,.1,20),stats=[];
  const poses=[['GUARD',60],['TRAVEL',45],['DODGE',11],['LAND',24],['STRIKE',10],['RETURN',24]];
  for(const [index,[label,frames]]of poses.entries()){
    rig.root.position.set(0,0,0);rig.update({time:0});
    for(let i=1;i<=frames;i++){
      const t=i/60,evade=label==='DODGE'||label==='LAND',attack=label==='STRIKE'||label==='RETURN';
      rig.root.position.x=evade?Math.min(t,.24)*4:label==='TRAVEL'?t*1.4:0;
      rig.update({time:t,speed:evade&&t<.24?4:label==='TRAVEL'?1.4:0,guard:label==='GUARD',dash:evade&&t<.24?{t,x:1,z:0}:null,kata:attack?{stage:0,hand:-1,elapsed:t,windup:.12,active:.18,recovery:.2}:null});
    }
    scene.updateMatrixWorld(true);let vertices=0;
    rig.root.traverse(o=>{if(o.isSkinnedMesh){for(let i=0;i<o.geometry.attributes.position.count;i++){
      const p=new THREE.Vector3();o.getVertexPosition(i,p);if(!p.toArray().every(Number.isFinite)||p.length()>3)throw Error('Invalid deformed vertex in '+label);vertices++;
    }}});
    const x=(index%3)*350,y=index<3?390:0;
    camera.position.set(rig.root.position.x+2.3,1.7,3.6);camera.lookAt(rig.root.position.x,.91,0);
    renderer.setViewport(x,y,350,390);renderer.setScissor(x,y,350,390);renderer.render(scene,camera);
    const tag=document.createElement('div');tag.className='label';tag.textContent=label;tag.style.left=x+'px';tag.style.top=(390-y)+'px';document.body.append(tag);
    stats.push({label,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,vertices});
  }
  return stats;
 });
 await page.screenshot({path:'/private/tmp/dojo-pose-review/poses.png'});assert.deepEqual(errors,[]);console.log(JSON.stringify(stats,null,2));
}finally{await browser.close();}
