import {createBout,beginBout,rival,stepBout,act,RIVALS,STYLES} from '../core/dojo.js';

// One isolated approach at the actual 60 Hz. Find the guard window against
// the same resolution code as the live bout, including partial final ticks.
export function windupStudy(round,stepped){
  const s=createBout('feather',stepped);
  beginBout(s);s.round=round;
  s.player.x=450;s.player.y=435;
  s.enemy={...rival(round),x:550,y:435,timer:0};
  stepBout(s,1/60);
  const frames=[];
  while(s.enemy.phase==='windup'){
    frames.push(structuredClone(s));
    stepBout(s,1/60);
  }
  // Binary search for the first successful timing. Probe a copy so that
  // scrubbing backwards never retains a held guard or an exchange event.
  let low=0,high=frames.length;
  while(low<high){
    const i=(low+high)>>1,probe=structuredClone(frames[i]);
    act(probe,'guard');
    for(let j=i;j<frames.length;j++)stepBout(probe,1/60);
    if(probe.parries)high=i;else low=i+1;
  }
  frames.forEach((f,i)=>f.previewGuard=i>=low);
  return {frames,first:low};
}
export const tips=['Step off the mark, or guard as it turns white.',
  'Step sideways to leave the cut, or guard as the lane turns white.',
  'Back out of the sweep, or guard as the circle turns white.'];
export function studyMarkup(){
  return `<section class="dojo-study" aria-label="Study an opponent">
    <div class="dojo-scout-title">Study a rival <span>Preview their timing</span></div>
    <div class="dojo-scout">${RIVALS.map((name,i)=>`<button type="button" data-study="${i+1}" aria-pressed="false" aria-controls="dojo-study-controls"><img src="./public/artwork/dojo-rival-${i+1}.webp" width="128" height="128" alt=""><span>${name}<small>0${i+1} · ${STYLES[i]}</small></span></button>`).join('')}</div>
    <div id="dojo-study-controls" hidden>
      <div><strong data-study-title></strong><button type="button" data-study-close>Close study</button></div>
      <input type="range" aria-label="Wind-up frame" min="0" step="1" aria-describedby="dojo-study-tip">
      <p id="dojo-study-tip"></p>
    </div>
  </section>`;
}

export function mountStudy(root,on,paint,state){
  const buttons=[...root.querySelectorAll('[data-study]')];
  const controls=root.querySelector('#dojo-study-controls');
  const slider=controls.querySelector('input'),title=controls.querySelector('strong');
  let clip=null;
  function frame(){
    if(!clip||state().phase!=='ready')return null;
    const snapshot=clip.frames[Number(slider.value)];
    return snapshot.previewGuard?{...snapshot,player:{...snapshot.player,guard:true}}:snapshot;
  }
  function render(){
    const s=frame();
    if(!s)return;
    const tick=Number(slider.value),ready=tick>=clip.first;
    const remaining=((clip.frames.length-tick)/60).toFixed(2);
    const cue=ready?'Perfect guard':'Wait';
    title.textContent=RIVALS[s.round-1]+' · '+remaining+'s · '+cue;
    slider.setAttribute('aria-valuetext',remaining+' seconds to contact. '+cue);
    controls.dataset.guard=String(ready);
    paint();
  }
  function close(){
    clip=null;controls.hidden=true;delete root.dataset.studying;
    for(const b of buttons)b.setAttribute('aria-pressed','false');
  }
  for(const button of buttons)on(button,'click',()=>{
    if(state().phase!=='ready')return;
    const round=Number(button.dataset.study);
    if(frame()?.round===round){close();paint();return;}
    clip=windupStudy(round,state().stepped);
    root.dataset.studying=String(round);controls.hidden=false;
    for(const b of buttons)b.setAttribute('aria-pressed',String(b===button));
    slider.max=clip.frames.length-1;slider.value=Math.floor(clip.first*.7);
    slider.style.setProperty('--threshold',100*clip.first/Number(slider.max)+'%');
    controls.querySelector('p').textContent=tips[round-1];
    render();
    root.querySelector('.dojo-study').scrollIntoView({block:'start',behavior:'instant'});
  });
  on(slider,'input',render);
  on(controls.querySelector('[data-study-close]'),'click',()=>{
    const button = buttons.find(b => b.getAttribute('aria-pressed') === 'true');
    close(); paint(); button?.focus({preventScroll:true});
  });
  return {frame,close};
}
