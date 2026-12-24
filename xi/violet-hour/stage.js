import {portraitLight} from './light.js'
import {trial} from './trial.js'
import {solstice} from './solstice.js'
import {court} from './court.js'
import {spells} from './magic.js'
import {sculpt as hibiscus} from './hibiscus.js'
import {sculpt} from './sculpt.js'
import {gesture,performanceAt,portraitAt} from './performance.js'
import * as T from '../vendor/three.min.js'
import {createHero} from '../3d/hero.js'
import {tailor} from './tailor.js'
const $=id=>document.getElementById(id),stage=$("stage")
const from=new URLSearchParams(location.search).get('from')
const exits=new Map([['street','../'],['rain','../rain/'],['dojo','../../#/node/motif-stillpoint-dojo']])
$('return').href=exits.get(from)??'../3d/'
const surface=document.createElement('canvas')
const context=surface.getContext('webgl2',{antialias:true,alpha:true})
if(!context){
 document.querySelector('main').remove()
 $('fallback').hidden=false
}else{
 const renderer=new T.WebGLRenderer({canvas:surface,context,antialias:true,alpha:true})
renderer.domElement.id='model';stage.append(renderer.domElement)
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06
renderer.setSize(innerWidth,innerHeight)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,innerWidth/innerHeight,.01,25)
scene.add(new T.HemisphereLight('#d3e5ff','#905147',1.75))
for(const [c,p,x,y,z] of [['#ffe5d4',3.22,-3,3.5,5],['#fff0c1',3.75,3,2,-4],['#91c7ff',1.8,-4,1,-4],['#ffe3d9',1.27,3,.25,4]]){
 const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)
}
const proof=location.hash==='#proof'
document.body.classList.toggle('proof',proof)
const studio=portraitLight(stage,scene)
const world=court(scene)
const magic=spells(scene)
const hour=solstice(scene)
const cast=[],vows=['Leave enough light for the next hand to draw by.','Two circles meet. A flower opens between them.','A star holds still so a traveler can find home.']
let speed=1
let hero,yaw=-.19,mode=3,t=0,action=2,seal=0,active=0,playing=false,lastTime=0
function mark(id,n){
 Array.from($(id).children).forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
}
function aspect(i){
 seal=i
 document.querySelector('p').textContent=vows[i]
 document.body.style.setProperty('--accent',['#94e4cf','#ffa7ae','#b0caff'][i])
 mark('seals',i)
 hero.root.traverse(o=>{if(o.userData.seal!==undefined)o.visible=o.userData.seal===i})
 paint()
}
let glasses=false
function wear(on){
 glasses=on
 $('glasses').setAttribute('aria-pressed',String(on))
 hero.root.getObjectByName('head').userData.setFrames?.(on)
 paint()
}
$('glasses').onclick=()=>wear(!glasses)
function choose(n){
 if(hero)hero.root.visible=false
 active=n
 if(!cast[n]){
  cast[n]=createHero({THREE:T,scene,atelier:{sculpt:n?hibiscus:sculpt,gesture}})
  tailor(cast[n].root,!!n)
 }
 hero=cast[n];hero.root.visible=true
 $('glasses').hidden=!!n
 hero.root.getObjectByName('head').userData.setFrames?.(glasses)
 document.querySelector('h1').textContent=n?'Hibiscus':'Raven Seldon'
 mark('cast',n);aspect(seal)
}
const portrait={labels:['Still','Wonder','Lean','Glance','Smile','Blink','Rest'],
 start:[0,.54,1.45,2.33,4.13,6.55,6.8],times:[0,.93,1.96,3.45,5.52,6.62,7.51]}
const sceneBeats={labels:['Gaze','Coil','Step','Land','Cast','Return','Rest'],
 start:[0,1.98,2.51,2.73,3.2,4.64,5.95],times:[.35,2.39,2.64,2.84,4.02,5.4,7.2]}
let lastView=-1
const practice=trial(()=>{
 speed=1;$('speed').textContent='1×';$('speed').setAttribute('aria-pressed','false')
 mark('frame',3);paint(-.19,3,0);play(true)
},()=>play(false))
function exitTrial(){
 if(practice.active()){practice.reset();play(false)}
}
document.addEventListener('click',e=>{
 if(e.target.closest('article,header,footer'))exitTrial()
},true)
function paint(angle=yaw,view=mode,time=t){
 yaw=angle;mode=view;t=time

 const poses=mode===0?portrait:sceneBeats
 if(lastView!==mode){
  Array.from($('beats').children).forEach((b,i)=>b.textContent=poses.labels[i])
  lastView=mode
 }
 const cue=poses.start.filter(v=>t>=v).length-1
 mark('beats',cue)
 $('time').value=t;$('clock').value=t.toFixed(2)
 $('time').setAttribute('aria-valuetext',t.toFixed(2)+' seconds')

 hero.root.userData.take=mode===0?portraitAt(t,yaw):performanceAt(t,seal,active,action,yaw)
 hero.update({time:t,reduced:true})
 const curve=(a,b)=>{const u=T.MathUtils.clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)}
 const p=hero.root.userData.take.step
 const wide=curve(1.14,2.15)*(1-curve(5.95,7.1))
 const mix=active?0:mode===0?1:mode===3?1-wide:0
 const bonus=practice.update(t)
 studio(mix)
 const middle=curve(3.05,3.77)*(1-curve(4.23,4.96))
 const blend=T.MathUtils.lerp
 const rot=yaw-(mode===3?.14*wide+.22*middle+.109*Math.sin(t*1.51)*wide:0)
 hero.root.rotation.y=rot
 const close=(active?.97:.865-.045*hero.root.userData.take.lean-.028*hero.root.userData.take.smile)*Math.max(1,.69/cam.aspect)
 const chest=2.44*Math.max(1,.885/cam.aspect)
 const far=4.73*Math.max(1,.84/cam.aspect)
 const h=hero.root.getObjectByName('head').getWorldPosition(new T.Vector3())
 const waist=hero.root.getObjectByName('chest').getWorldPosition(new T.Vector3())
 const offset=.28*T.MathUtils.smoothstep(.86-cam.aspect,0,.35)
 const trail=practice.active()?.23:.45-offset*.58
 const fixed=blend(p.x,.59,trail)
 let distance=[close,chest,far,blend(blend(close,far,wide),chest,middle)][mode]
 if(practice.active())distance*=1.24
 const x=[h.x,waist.x,fixed*Math.cos(rot),blend(blend(h.x,fixed*Math.cos(rot),wide),waist.x,middle)][mode]
 const y=(practice.active()?Math.min(.201,.077*distance):0)+[h.y+.001,waist.y+.395,1.01,blend(blend(h.y+.012,1.01,wide),waist.y+.395,middle)][mode]
 const z=[h.z,waist.z,-fixed*Math.sin(rot),blend(blend(h.z,-fixed*Math.sin(rot),wide),waist.z,middle)][mode]
 const pitch=[.052,.08,.122,blend(.044,.081,wide)-.061*middle-.097*p.fly][mode]
 cam.position.set(x,y+pitch*distance,z+distance);cam.lookAt(x,y,z)
 world(p,rot)
 magic(hero,mode===0?0:t,seal,action)
 hour(hero,cam,p,mode===3?wide:mode===2?1:0,middle,bonus)
 renderer.render(scene,cam)
 return renderer.info.render.triangles
}
function resize(){
 const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight)
 renderer.setPixelRatio(Math.min(devicePixelRatio,2,2250/Math.max(w,h)))
 renderer.setSize(w,h)
 cam.aspect=w/h;cam.updateProjectionMatrix()
 if(hero)paint()
}
function bind(id,fn){
 Array.from($(id).children).forEach((b,i)=>b.onclick=()=>fn(i))
}
function pattern(n){action=n;mark('variants',n);paint()}
function castFromHere(fn,i){
 if(mode===0){mode=3;mark('frame',mode)}
 if(!playing)t=fn===pattern&&i===2?4.18:4.04
 else if(t<2.2||t>4.26)t=3.05
 fn(i)
}
bind('variants',i=>castFromHere(pattern,i));mark('variants',action)
bind('cast',choose);bind('seals',i=>castFromHere(aspect,i));bind('frame',i=>{mark('frame',i);paint(yaw,i)})
const canvas=renderer.domElement
canvas.tabIndex=0;canvas.setAttribute('aria-label','Character portrait. Drag or use arrow keys to turn. Press Home to reset.')
let prev
canvas.onpointerdown=e=>{if(practice.active())return;canvas.setPointerCapture(e.pointerId);prev=e.clientX}
canvas.onpointermove=e=>{
 if(!canvas.hasPointerCapture(e.pointerId))return
 paint(yaw+(e.clientX-prev)*5/stage.clientWidth);prev=e.clientX
}
canvas.onkeydown=e=>{if(practice.active())return;
 if(e.key==='ArrowLeft')paint(yaw-.14)
 if(e.key==='ArrowRight')paint(yaw+.14)
 if(e.key==='Home')paint(-.19)
}
let frame
function animate(now){
 if(!playing)return
 const elapsed=(now-lastTime)/1000
 if(elapsed>=.015){
  paint(yaw,mode,(t+Math.min(.1,elapsed)*speed)%8)
  lastTime=now
 }
 if(playing)frame=requestAnimationFrame(animate)
}
function play(on){
 playing=on
 $('play').textContent=on?'Pause':'Play'
 cancelAnimationFrame(frame)
 if(on){lastTime=performance.now();frame=requestAnimationFrame(animate)}
}
$('play').onclick=()=>play(!playing)
$('time').oninput=e=>{exitTrial();play(false);paint(yaw,mode,Number(e.target.value))}
$('speed').onclick=()=>{
 speed=speed===1?.25:1
 $('speed').textContent=speed===1?'1×':'¼×'
 $('speed').setAttribute('aria-pressed',speed<1)
}
function jumpTo(i){
 play(false)
 if(mode!==0)mode=3
 mark('frame',mode)
 paint(yaw,mode,(mode===0?portrait:sceneBeats).times[i])
}
bind('beats',jumpTo)
window.addEventListener('keydown',e=>{
 if(practice.active()||e.target.closest('a,button,input')||e.metaKey||e.altKey||e.ctrlKey)return
 if(e.code==='KeyG'&&!active&&!e.repeat)wear(!glasses)
 if(e.code==='Space'){e.preventDefault();play(!playing)}
 if(e.code==='KeyS'){e.preventDefault();mode=3;jumpTo(1);play(true)}
})
resize();choose(0);mark('frame',mode)
const motion=matchMedia('(prefers-reduced-motion: reduce)')
if(!proof&&!motion.matches)play(true)
else if(!proof)paint(yaw,mode,4.02)
motion.addEventListener('change',e=>{if(e.matches){exitTrial();play(false)}})
window.addEventListener('resize',resize)
new ResizeObserver(resize).observe(stage)
let resume=false
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){resume=playing;play(false)}
 else if(resume){resume=false;play(true)}
})
if(proof||location.hash==="#review")Object.assign(window,{wear,choose,aspect,pattern,paint,play})
}
