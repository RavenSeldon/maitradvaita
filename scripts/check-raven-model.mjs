import assert from 'node:assert/strict';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'/Users/theda/Root/stillpoint-chess/node_modules/playwright/index.mjs');
import {mkdir,writeFile} from 'node:fs/promises';
const out=process.env.REVIEW_DIR||'/private/tmp/raven-model';await mkdir(out,{recursive:true});
const label=process.env.REVIEW_LABEL||'current',origin=process.env.PALACE_ORIGIN||'http://127.0.0.1:4393';
const html=`<style>body{margin:0;background:#080b13}canvas{display:block}</style><script type="module">
import * as T from '/xi/vendor/three.min.js';import {createHero} from '/xi/3d/hero.js';
const scene=new T.Scene();scene.background=new T.Color('#080b13');const camera=new T.PerspectiveCamera(32,innerWidth/innerHeight,.01,50);
const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(1.5);document.body.append(renderer.domElement);
scene.add(new T.HemisphereLight(0xc8ddff,0x281728,2));for(const [color,x,y,z,intensity] of [[0xffe0bd,3,5,4,3],[0x7ddfff,-4,2,1,1],[0xf067a3,2,3,-3,2]]){const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l);}
const hero=createHero({THREE:T,scene,flowingTravel:true});
window.show=(view)=>{hero.update({time:1});hero.root.rotation.y=0;
if(view==='face'){camera.position.set(.45,2.03,1.1);camera.lookAt(0,1.92,0);}
else if(view==='profile'){camera.position.set(-1.12,1.96,.21);camera.lookAt(0,1.885,0);}
else if(view==='hand'){const shoulder=hero.root.getObjectByName('left shoulder');shoulder.rotation.set(-.9,0,-.18);shoulder.getObjectByName('elbow').rotation.set(-.5,0,0);hero.root.updateMatrixWorld(true);const p=new T.Vector3();shoulder.getObjectByName('hand').getWorldPosition(p);camera.position.copy(p).add(new T.Vector3(.2,.03,.65));camera.lookAt(p);}
else if(view==='back'){hero.root.rotation.y=Math.PI;camera.position.set(.65,1.5,4.2);camera.lookAt(0,1.13,0);}
else{camera.position.set(.8,1.5,4.2);camera.lookAt(0,1.13,0);}
renderer.render(scene,camera);return {...hero.inspect(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};};window.ready=true;
</script>`;
const b=await (process.env.ENGINE==='webkit'?webkit:chromium).launch();try{const p=await b.newPage({viewport:{width:390,height:700},isMobile:true,hasTouch:true});const errors=[];p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,720));});p.on('pageerror',e=>errors.push(e.message));await p.route('**/model-review',r=>r.fulfill({contentType:'text/html',body:html}));await p.goto(origin+'/model-review');await p.waitForFunction(()=>window.ready);
const stats={};for(const view of ['front','back','face','profile','hand']){stats[view]=await p.evaluate(v=>show(v),view);await p.screenshot({path:out+'/'+label+'-'+view+'.png'});}stats.errors=errors;assert.deepEqual(errors,[]);assert(stats.front.calls<=76);assert(stats.front.triangles<=21000);await writeFile(out+'/'+label+'-stats.json',JSON.stringify(stats,null,2));console.log(stats);await p.close();}finally{await b.close();}
