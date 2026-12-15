import { stitchGreeting } from './greeting.js';
import { BEATS, nextBeat, previousBeat } from './story.js';
import { createRainArt, drawFallback } from './art.js';
const $ = s => document.querySelector(s), media = matchMedia('(prefers-reduced-motion: reduce)');
let beat=0, elapsed=0, time=0, frame=0, last=0, still=false, art=null, dead=false, helloAt=-Infinity;
const host=$('#view'), canvas=$('#fallback-art');
const from=new URLSearchParams(location.search).get('from');if(from==='street')$('#back').href='../';
const sound=createSound();
function fallback(){art?.dispose();art=null;canvas.hidden=false;$('#fallback').hidden=false;render();}
try {art=createRainArt(host,{reduced:media.matches,coarse:matchMedia('(pointer:coarse)').matches,onLost:fallback});}catch{fallback();}
function render(){const state={beat,elapsed,time,still:still||media.matches,hello:stitchGreeting(time-helloAt,still||media.matches)};if(art)art.render(state);else drawFallback(canvas,beat,time,state.still,state.hello);}
function schedule(){cancelAnimationFrame(frame);frame=0;if(dead||document.hidden||still||media.matches)return;last=performance.now();frame=requestAnimationFrame(loop);}
function loop(now){frame=0;if(dead||document.hidden||still||media.matches)return;const dt=(now-last)/1000;if(dt>=1/30){last=now;const step=Math.min(dt,.1);elapsed+=step;time+=step;render();}frame=requestAnimationFrame(loop);}
function copy(){helloAt=-Infinity;$('#hello-note').textContent='';$('.stitch-hello').hidden=beat>2;const b=BEATS[beat];$('#speaker').textContent=b.speaker;$('#count').textContent=`${String(beat+1).padStart(2,'0')} / 07`;$('#title').textContent=b.title;$('#line').textContent=b.line;$('#previous').disabled=beat===0;$('#next').hidden=!b.action;$('#next').textContent=b.action?`${b.action} ↗`:'';$('#replay').hidden=beat!==BEATS.length-1;host.setAttribute('aria-label',b.line);document.body.dataset.beat=beat;render();}
$('#hello').addEventListener('click',()=>{
 if(beat>2||dead)return;
 helloAt=time;$('#hello-note').textContent='Stitch perks up. Hello, you.';render();
});
$('#next').addEventListener('click',()=>{beat=nextBeat(beat);elapsed=0;copy();sound.play(BEATS[beat].sound);if(beat===BEATS.length-1)$('#replay').focus();});
$('#previous').addEventListener('click',()=>{if(beat===0)return;sound.cancel();beat=previousBeat(beat);elapsed=0;copy();if(beat===0)$('#next').focus();});
$('#replay').addEventListener('click',()=>{sound.cancel();beat=0;elapsed=0;copy();$('#next').focus();});
$('#pause').addEventListener('click',()=>{still=!still;$('#pause').setAttribute('aria-pressed',String(still));$('#pause').textContent=still?'Let it move':'Stillness';render();schedule();});
function soundLabel(){$('#sound').textContent=sound.on?'Sound on':'Sound off';$('#sound').setAttribute('aria-pressed',String(sound.on));}
$('#sound').addEventListener('click',async()=>{await sound.toggle();if(document.hidden||dead)sound.stop();soundLabel();});
const resize = new ResizeObserver(()=>{art?.resize();render();}); resize.observe(host);
media.addEventListener('change',()=>{render();schedule();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){sound.stop();soundLabel();cancelAnimationFrame(frame);frame=0;}else schedule();});
addEventListener('pagehide',e=>{sound.stop();cancelAnimationFrame(frame);frame=0;if(!e.persisted){dead=true;resize.disconnect();art?.dispose();sound.dispose();}});
addEventListener('pageshow',()=>schedule());
copy();schedule();
window.__rain={inspect:()=>art?.inspect?.(),get beat(){return beat;},get elapsed(){return elapsed;},get moving(){return !!frame;},get sound(){return sound.on;},get three(){return !!art;}};

// Optional, original synthesis. No recording, voice imitation or remote service.
function createSound(){
 let context=null,on=false,generation=0;const active=new Set();
 function cancel(){for(const o of active){try{o.stop();}catch{}}active.clear();}
 function stop(){generation++;on=false;cancel();void context?.suspend();}
 function note(start,end,duration,delay=0,gain=.035,type='sine'){
  if(!on||!context)return;const at=context.currentTime+delay,o=context.createOscillator(),v=context.createGain();o.type=type;o.frequency.setValueAtTime(start,at);o.frequency.exponentialRampToValueAtTime(end,at+duration*.65);v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(gain,at+.1);v.gain.exponentialRampToValueAtTime(.0001,at+duration);o.connect(v).connect(context.destination);o.start(at);o.stop(at+duration+.02);active.add(o);o.onended=()=>{active.delete(o);o.disconnect();v.disconnect();};
 }
 return{get on(){return on;},cancel,stop,async toggle(){if(on){stop();return;}const token=++generation;try{context ||= new (window.AudioContext||window.webkitAudioContext)();await context.resume();if(token!==generation)return;on=true;}catch{on=false;}},play(kind){cancel();if(kind==='bass'){note(62,43,.65,0,.065,'triangle');}if(kind==='laugh'){note(240,180,.25);note(285,200,.3,.2);}if(kind==='howl'){note(155,290,2.4,0,.045);note(310,580,2.3,.06,.014);}if(kind==='orca'){note(430,720,2.1,0,.04);note(840,530,2.5,.5,.018);}},dispose(){stop();void context?.close();}};
}
