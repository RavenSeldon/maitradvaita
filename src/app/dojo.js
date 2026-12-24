import {studyMarkup,mountStudy,tips} from './dojo-study.js';
import { DOJO_ID, VOWS, RIVALS, STYLES, vowFor, dojoFor, createBout, beginBout, pauseBout, setBoutPace, act, stepBout } from '../core/dojo.js';
import { mountBoutReview } from './dojo-review.js';
import { createDojoInput, canRequestRelease } from '../core/dojo-input.js';
import { createDojoPresentation } from './dojo-presentation.js';
import { createActionFeedback } from './dojo-action-feedback.js';
import { createDojoSound } from './dojo-sound.js';
import { makeRoof, drawDojo } from './dojo-art.js';
import { mountFootwork, sparringCue } from './dojo-footwork.js';

export function dojoPage(visible, id) {
  if(!dojoFor(visible,id)) return '';
  return `<section class="dojo" lang="en" translate="no" aria-labelledby="dojo-title">
    <nav class="dojo-breadcrumb" aria-label="Dojo navigation"><a class="dojo-home" href="#/cyberhalla">← CYBERHALLA</a><a class="dojo-home" href="#/">THE PALACE ↗</a></nav><header class="dojo-heading"><div><p class="dojo-kicker">CYBERWAKANDA / STILLPOINT 01 <span>MYTH · ORIGINAL PLAY</span></p><h1 id="dojo-title">Stillpoint<span>Dojo<span class="dojo-period">.</span></span></h1><p>Train with intent. <br>Leave lighter.</p></div><div class="dojo-stamp" aria-hidden="true">不二<small>FIND YOUR FEET.</small></div></header>
    <p class="dojo-signature">READ THE ROOM <span>／</span> KEEP YOUR WORD <span>／</span> LEAVE LIGHT</p><div class="dojo-layout">
      <div class="dojo-floor">
        ${studyMarkup()}
        <div class="dojo-hud"><div><small>BEN.MD / RESOLVE</small><strong data-dojo-health></strong></div><div><small>BREATH <output data-dojo-breath-value aria-hidden="true">100</output></small><meter data-dojo-breath min="0" max="100" value="100" aria-label="Breath">100</meter></div><div><small data-dojo-rival>CINDER</small><strong data-dojo-round>01 / 03</strong></div></div>
        <div class="dojo-lineup" aria-label="Three opponents"><span data-rival-step="1"><b>01</b> Cinder <small>MARK</small></span><span data-rival-step="2"><b>02</b> Velvet <small>CUT</small></span><span data-rival-step="3"><b>03</b> The Evening <small>SWEEP</small></span></div><div class="dojo-stage" tabindex="0" role="group" aria-label="Sparring floor. Arrow keys or WASD move. J strikes, K guards, Space dodges, L laughs, I releases charged power, P pauses." aria-describedby="dojo-instructions dojo-readout">
          <canvas width="1000" height="650" class="dojo-canvas" role="img" aria-label="An original midnight rooftop above a futuristic city. Two sparring partners face each other inside a circular floor."></canvas>
          <div class="dojo-curtain"><p data-dojo-overline>THE ROOF IS YOURS.</p><h2 data-dojo-overlay>Keep your word.</h2><p data-dojo-ending>Choose a vow. Three rounds. No debt beyond this door.</p></div>
          <div class="dojo-impact" aria-hidden="true" hidden></div><div class="dojo-corner" aria-hidden="true">01:∞<span>STILLPOINT / NIGHT SHIFT</span></div>
        </div>
        <div class="dojo-cue" aria-hidden="true" hidden><span data-dojo-cue-title></span><small data-dojo-cue-detail></small><i><b data-dojo-cue-fill></b></i></div>
        <div class="dojo-controls" aria-label="Sparring controls">
          <div class="dojo-stick" role="group" aria-label="Footwork thumbstick. Drag to move; use arrow keys on the sparring floor for keyboard movement." hidden><span class="dojo-stick-ring" aria-hidden="true"><i></i></span><small aria-hidden="true">FOOTWORK</small></div><div class="dojo-dpad" aria-label="Move"><button data-move="up" aria-label="Move up">↑</button><button data-move="left" aria-label="Move left">←</button><button data-move="down" aria-label="Move down">↓</button><button data-move="right" aria-label="Move right">→</button></div>
          <div class="dojo-actions"><button data-action="strike">Strike <kbd>J</kbd><small data-move-hint="strike"></small></button><button data-action="guard" aria-pressed="false">Guard <kbd>K</kbd><small data-move-hint="guard"></small></button><button data-action="dodge">Dodge <kbd>Space</kbd><small data-move-hint="dodge"></small></button><button data-action="laugh">Laugh <kbd>L</kbd><small data-move-hint="laugh"></small></button></div>
        </div>
        <div class="dojo-transport"><button data-dojo-pause disabled>Pause <kbd>P</kbd></button><button data-dojo-beat hidden>Next beat →</button><button data-dojo-revise disabled>Rewrite vow ↺</button><button data-dojo-sound aria-pressed="false">Beat: off ♫</button><label class="dojo-paused-pace" hidden>Pace<select data-dojo-paused-pace aria-describedby="dojo-pace-note"><option value="live">Live bout</option><option value="step">One beat at a time</option></select><small id="dojo-pace-note">Change pace. Keep this round.</small></label></div>
        <section class="dojo-pause-terms" aria-labelledby="dojo-paused-vow" hidden>
          <p class="dojo-kicker">YOUR VOW · STILL IN PLAY</p><h2 id="dojo-paused-vow" data-dojo-paused-vow></h2>
          <dl><div><dt>Gain</dt><dd data-dojo-paused-gain></dd></div><div><dt>Cost</dt><dd data-dojo-paused-cost></dd></div></dl>
          <p class="dojo-paused-controls" data-dojo-paused-controls></p>
          <p class="dojo-paused-note">Resume keeps this round. Rewrite vow restarts all three.</p>
        </section>
        <p class="dojo-readout" id="dojo-readout" data-dojo-readout>Waiting for your first step.</p>
        <p class="dojo-message" role="status" aria-live="polite" aria-atomic="true" data-dojo-message>Three rounds. Read the wind-up. There is no hurry.</p>
        <div class="dojo-release"><div><span class="dojo-charge" data-dojo-charge aria-label="0 of 3 charge">◇ ◇ ◇</span><strong>Stillpoint Release</strong><small>3 perfect guards → 3 damage within 180 units.<br>Spends all charge + 30 breath. Exposed for 0.65s; misses still cost.</small></div><button data-action="release" aria-describedby="dojo-release-status">Release <kbd>I</kbd></button></div><p id="dojo-release-status" class="dojo-release-status" data-dojo-release-status>Earn three perfect guards to unlock.</p>
        <p class="dojo-sound-note">94 BPM · original synthesis · optional beat for live bouts</p>
      </div>
      <aside class="dojo-contract"><p class="dojo-kicker">01 / YOUR WORD</p><h2>Choose your terms.</h2><p class="dojo-contract-intro">Combat as sport. Timing, discipline, play.<br>Read the gains and costs, then choose your pace.</p>
        <section class="dojo-distance" aria-label="Sparring distance">
          <small data-range-round></small><h3 data-range-title></h3>
          <div class="dojo-reach" aria-hidden="true"><i></i></div>
          <div class="dojo-reach-key"><span>Strike · 108</span><span>Release · 180</span></div>
          <p data-range-tip></p>
          <div class="dojo-release-cost"><b>Stillpoint Release</b> · 3 perfect guards<br>3 damage · 30 breath · 0.65s exposed<br>A miss still spends the charge and breath.</div>
        </section>
        <fieldset class="dojo-vows"><legend class="sr-only">Choose a vow</legend>${VOWS.map((v,i)=>`<label class="dojo-vow"><input type="radio" name="dojo-vow" value="${v.id}" ${i===0?'checked':''}><span><strong>${v.name}</strong><em>${v.line}</em><small class="dojo-gain">↑ ${v.gain}</small><small>↓ ${v.cost}</small></span></label>`).join('')}</fieldset>
        <label class="dojo-pace">Your pace<select data-dojo-pace><option value="live">Live bout</option><option value="step">One beat at a time</option></select></label>
        <label class="dojo-footwork-choice">Footwork<select data-dojo-footwork><option value="stick">Thumbstick · drag to move</option><option value="arrows">Direction buttons</option></select></label><p class="dojo-step-note">One beat at a time waits for you. Move or act to advance 0.1s; use Next beat to wait. Guard stays up until toggled off.</p>
        <button class="dojo-begin" data-dojo-begin>Enter the training floor <span>↗</span></button>
        <p class="dojo-contract-note" data-dojo-contract-note>Rewriting a vow resets all three rounds. Leave whenever. Nothing is saved.</p>
      </aside>
    </div>
    <section class="dojo-review" aria-labelledby="dojo-review-title" hidden>
      <header><h2 id="dojo-review-title">Read your bout.</h2><p>Only resolved exchanges. Simulation time; nothing is saved.</p></header>
      <div class="dojo-review-stats" data-review-stats></div>
      <p class="dojo-review-insight" data-review-insight></p>
      <details><summary data-review-summary>Recent exchanges</summary><ol data-review-events></ol></details>
    </section>
    <div class="dojo-notes" id="dojo-instructions"><section><p class="dojo-kicker">02 / READ THE ROOM</p><h2>Wait for the white.</h2><p>Cinder marks your position. Velvet cuts a narrow lane. The Evening sweeps a wide circle. Red marks where the reply will land. Move out, dodge, or hold Guard. Guard in the last 0.23s for a perfect guard: +20 breath and a stronger counter. An early guard costs 18 breath. A strike costs 15.</p><p>Eight lamps ring the floor, one for each spoke of the wheel. Each perfect guard lights one; a win lights them all. Stillness is the skill: wait, see clearly, answer once.</p><p>Arrow keys / WASD move when the floor is focused. J strikes; hold K to guard; Space dodges; L laughs; I spends a charged Release; P pauses. Touch: drag the footwork stick in any direction; drag farther to move faster. Hold Guard with your other thumb. Direction buttons are available before entering. One-beat mode always uses direction buttons. Tap the other moves. In step mode, tap Guard to toggle it.</p></section><section><p class="dojo-kicker">03 / ROOM TO LAUGH</p><h2>A little less armour.</h2><p>A sparring partner gives you something to learn. Three rounds, clear rules, room to begin again. Pause whenever you need; returning is your choice.</p><p>Laugh to regain 35 breath. You cannot move or defend for 0.8s; it takes six seconds to catch another laugh. Timing has consequences. Taking yourself seriously is optional.</p><p>In a live bout, a strike, dodge or charged Release tapped in the last tenth of a second of recovery waits for your feet. One move can wait at a time; a new action replaces it. Pausing clears it. One-beat practice stays entirely step by step.</p><p>Stillness removes decorative flourishes. Combat moves only after you begin. One-beat mode removes the real-time demand. Changing rooms or layers ends the bout.</p></section></div>
    <p class="dojo-canon">Original playable fiction on the Myth plane. Vows, resolve and victories are game rules, not spiritual claims, diagnoses or changes to the CANON.</p>
    <nav class="dojo-exits" aria-label="Leave the dojo"><a href="#/">← Back to the palace</a><a href="./xi/">Back down to the street ↘</a><a href="./xi/violet-hour/?from=dojo">Violet Hour ↗</a>${visible.nodes.some(n=>n.id==='motif-council-threshold')?'<a href="#/node/motif-council-threshold">Take it to the Council ↗</a>':''}</nav>
  </section>`;
}

export function mountDojo(visible,id) {
  const root=document.querySelector('.dojo');if(!root || !dojoFor(visible,id))return null;
  const $=sel=>root.querySelector(sel),stage=$('.dojo-stage'),canvas=$('canvas'),roof=makeRoof();
  const abort=new AbortController(), on=(el,type,fn,opts={})=>el.addEventListener(type,fn,{...opts,signal:abort.signal});
  let threeView=null;
  let s=createBout(),frame=0,last=0,acc=0,drawTime=0,paintTime=0,readTime=-1,lastEvent=-1,dead=false,pointerWithin=false,impactTimer=0,seenParries=0,seenHits=0,seenHp=3,seenReleases=0;
  const actionFeedback=createActionFeedback();
  const review=mountBoutReview($('.dojo-review'));
  const sound=createDojoSound({onError(){if(!dead){$('[data-dojo-sound]').textContent='Audio unavailable';$('[data-dojo-sound]').setAttribute('aria-pressed','false');}}});
  const combatInput=createDojoInput(),presentation=createDojoPresentation();
  const keys=new Set(),pointers=new Map(),guardPointers=new Set(),media=matchMedia('(prefers-reduced-motion: reduce)'),compact=matchMedia('(max-width: 600px), (max-width: 900px) and (min-height: 501px)');
  const moves={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  let stickInput={x:0,y:0};
  const footwork=mountFootwork($('.dojo-stick'),{on,enabled:()=>s.phase==='playing'&&!s.stepped&&$('[data-dojo-footwork]').value==='stick',change:value=>{stickInput=value;}});
  function input(){let x=stickInput.x,y=stickInput.y;for(const key of [...keys,...pointers.values()]){const v=moves[key];if(v){x+=v[0];y+=v[1];}}return{x,y};}
  function clear(){
    combatInput.clear();
    const held=[...pointers.keys(),...guardPointers];
    footwork.reset();keys.clear();pointers.clear();guardPointers.clear();s.player.guard=false;pointerWithin=false;
    for(const button of root.querySelectorAll('[data-move],[data-action=guard]'))for(const id of held){
      if(button.hasPointerCapture(id))button.releasePointerCapture(id);
    }
  }
  function releaseGuard(){if(!guardPointers.size&&!keys.has('k')){combatInput.cancelGuard();act(s,'guard-off');sync();}}
  const study=mountStudy(root,on,paint,()=>s);
  function paint(alpha=1){
    const preview=study.frame();
    const quiet=!!preview||document.body.classList.contains('still')||media.matches;
    const display=preview||presentation.sample(s,typeof alpha==='number'?alpha:1);
    if(threeView){threeView.draw(display,quiet,!!preview||media.matches);return;}
    const height=compact.matches?800:650;
    if(canvas.height!==height)canvas.height=height;
    drawDojo(canvas,roof,display,quiet);
  }
  function impact(text){
    const el=$('.dojo-impact');clearTimeout(impactTimer);el.textContent=text;el.hidden=false;
    impactTimer=setTimeout(()=>{if(!dead)el.hidden=true;},650);
  }
  const updateText=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
  function rangePanel(){
    const distance=Math.hypot(s.enemy.x-s.player.x,s.enemy.y-s.player.y);
    updateText($('[data-range-round]'),RIVALS[s.round-1]+' / '+STYLES[s.round-1]);
    updateText($('[data-range-title]'),s.transition>0?'Round clear':distance<=108?'In striking range':distance<=180?'In release range':'Out of reach');
    updateText($('[data-range-tip]'),tips[s.round-1]);
    $('.dojo-reach').style.setProperty('--distance',Math.min(100,distance/4).toFixed(1)+'%');
  }
  function sync(force=false){
    const p=s.player,v=vowFor(s.vow),active=s.phase==='playing',ended=['won','lost'].includes(s.phase);
    const phaseChanged=root.dataset.phase!==s.phase;
    if(phaseChanged)root.dataset.phase=s.phase;
    if(root.dataset.round!==String(s.round))root.dataset.round=s.round;
    if((active||s.phase==='paused')&&innerWidth>900)rangePanel();
    review.sync(s);
    const useStick=!s.stepped&&$('[data-dojo-footwork]').value==='stick';
    $('.dojo-footwork-choice').hidden=s.stepped;
    $('.dojo-stick').hidden=!useStick;$('.dojo-dpad').hidden=useStick;
    $('.dojo-pause-terms').hidden=s.phase!=='paused';
    $('.dojo-paused-pace').hidden=s.phase!=='paused';
    $('[data-dojo-paused-pace]').value=s.stepped?'step':'live';
    $('[data-dojo-pace]').value=s.stepped?'step':'live';
    if(s.phase==='paused'){
      $('[data-dojo-paused-vow]').textContent=v.name;
      $('[data-dojo-paused-gain]').textContent=v.gain;
      $('[data-dojo-paused-cost]').textContent=v.cost;
      $('[data-dojo-paused-controls]').textContent=s.stepped
        ?'One beat at a time. Tap a direction or action to advance. Guard toggles; Next beat waits.'
        :`${useStick?'Drag the thumbstick':'Hold a direction'} to move. Hold Guard; tap the other moves. Live time resumes with you.`;
    }
    $('.dojo-stick').setAttribute('aria-disabled',String(!active));
    const cue=sparringCue(s),cueEl=$('.dojo-cue');cueEl.hidden=!active;
    cueEl.dataset.tone=cue.tone;
    updateText($('[data-dojo-cue-title]'),cue.title);
    updateText($('[data-dojo-cue-detail]'),cue.detail);
    $('[data-dojo-cue-fill]').style.transform=`scaleX(${cue.progress})`;
    for(const el of root.querySelectorAll('[data-rival-step]'))el.dataset.active=String(Number(el.dataset.rivalStep)===s.round);
    sound.sync(active&&!s.stepped);
    if(s.releases>seenReleases){sound.cue('release');impact('RELEASE');}
    else if(s.parries>seenParries){sound.cue('parry');impact('PERFECT');}
    else if(s.hits>seenHits){sound.cue('hit');impact('LANDED');}
    else if(p.hp<seenHp){sound.cue('hurt');impact('RESET YOUR FEET');}
    seenParries=s.parries;seenHits=s.hits;seenHp=p.hp;seenReleases=s.releases;
    updateText($('[data-dojo-health]'),`${'●'.repeat(Math.max(0,p.hp))}${'○'.repeat(Math.max(0,v.hp-p.hp))}`);
    $('[data-dojo-health]').setAttribute('aria-label',`${p.hp} of ${v.hp} resolve`);
    $('[data-dojo-breath]').value=Math.round(p.breath);
    updateText($('[data-dojo-breath-value]'),String(Math.round(p.breath)));
    root.dataset.lowBreath=String(p.breath<15);
    updateText($('[data-dojo-round]'),`0${s.round} / 03`);
    updateText($('[data-dojo-rival]'),`${STYLES[s.round-1]} · ${s.enemy.hp}/${s.enemy.maxHp}`);
    $('[data-action="guard"]').setAttribute('aria-pressed',String(p.guard));
    if(phaseChanged||force){
      for(const button of root.querySelectorAll('[data-action=strike],[data-action=guard],[data-move]'))button.disabled=!active;
      updateText($('.dojo-contract h2'),active||s.phase==='paused'?'Your vow':'Choose your terms.');
    }
    $('[data-action="dodge"]').disabled=!active||v.dodge===null;
    $('[data-action="dodge"]').title=v.dodge===null?'Your vow trades dodging for stronger strikes.':`Costs ${v.dodge} breath`;
    $('[data-action="laugh"]').disabled=!active||p.laughCooldown>0;
    for(const [name,info]of Object.entries(actionFeedback(s))){
      const el=$(`[data-move-hint="${name}"]`),button=$(`[data-action="${name}"]`);
      if(combatInput.queuedAction===name)info.hint='QUEUED';
      if(el.textContent!==info.hint)el.textContent=info.hint;
      button.dataset.readiness=info.state;
      button.style.setProperty('--move-progress',info.progress.toFixed(4));
    }

    updateText($('[data-dojo-charge]'),'◆ '.repeat(p.charge)+'◇ '.repeat(3-p.charge));
    $('[data-dojo-charge]').setAttribute('aria-label',`${p.charge} of 3 charge`);
    root.dataset.charged=String(p.charge===3);
    $('[data-action="release"]').disabled=!canRequestRelease(s);
    updateText($('[data-dojo-release-status]'),combatInput.queuedAction==='release'?'Release queued for the end of recovery.':p.charge<3?`${p.charge} / 3 charge. Each perfect guard adds one.`:p.breath<30?'Charge ready. Recover to 30 breath.':'Charge ready. Release interrupts a wind-up within 180 units.');
    $('[data-dojo-pause]').disabled=!['playing','paused'].includes(s.phase);
    if(phaseChanged||force)$('[data-dojo-pause]').textContent=s.phase==='paused'?'Resume ↗':'Pause (P)';
    $('[data-dojo-revise]').disabled=s.phase==='ready';
    $('[data-dojo-begin]').disabled=s.phase==='playing'||s.phase==='paused';
    if(phaseChanged||force)$('[data-dojo-begin]').innerHTML=ended?'Return to the training floor ↗':'Enter the training floor <span>↗</span>';
    for(const el of root.querySelectorAll('.dojo-vows input,[data-dojo-pace]'))el.disabled=s.phase!=='ready';
    $('[data-dojo-beat]').hidden=!s.stepped;$('[data-dojo-beat]').disabled=!active;
    $('.dojo-curtain').hidden=active;
    if(!active){
      $('[data-dojo-overline]').textContent={ready:'THE ROOF IS YOURS.',paused:'THE CITY CAN WAIT.',won:'THREE ROUNDS. ONE ROOF.',lost:'SET THE WEIGHT DOWN.'}[s.phase];
      $('[data-dojo-overlay]').textContent={ready:'Keep your word.',paused:'Catch your breath.',won:'Still here. Still light.',lost:'Take another breath.'}[s.phase];
      $('[data-dojo-ending]').textContent=ended?`${s.hits} landed · ${s.parries} perfect guards · ${s.laughs} laughs. ${s.phase==='won'?'Nothing to prove beyond this room.':'Nothing lost outside this game.'}`:s.phase==='paused'?'Resume when you’re ready.':'Choose a vow. Three rounds. No debt beyond this door.';
    }
    if(s.event!==lastEvent||force){$('[data-dojo-message]').textContent=s.message;lastEvent=s.event;}
    if(force||s.time-readTime>0.15||s.stepped){
      const e=s.enemy,d=Math.round(Math.hypot(e.x-p.x,e.y-p.y)),dir=(e.y<p.y-25?'north':e.y>p.y+25?'south':'')+(e.x<p.x-25?'west':e.x>p.x+25?'east':'');
      $('[data-dojo-readout]').textContent=active?`${p.token?'Counter ready. ':''}${e.phase==='windup'?`Wind-up: ${e.timer.toFixed(2)}s. `:e.phase==='down'?'Round clear. ':e.phase==='recover'?'Opening. ':''}Rival ${d} units ${dir||'nearby'}. Strike within 108. ${Math.round(p.breath)} breath.`:s.phase==='ready'?'Your move. Choose the terms, then begin.':s.phase==='paused'?'Paused. No time passes.':s.message;
      readTime=s.time;
    }
  }
  function loop(now){
    frame=0;if(dead||s.phase!=='playing'||s.stepped)return;
    acc+=Math.min((now-(last||now))/1000,0.05);last=now;
    const pending=combatInput.queuedAction,releaseReady=canRequestRelease(s),event=s.event;
    while(acc>=1/60){presentation.capture(s);stepBout(s,1/60,input());combatInput.flush(s);acc-=1/60;}
    // Resolve a tap, a contact or a new Release window in the same frame.
    const changed=pending!==combatInput.queuedAction||event!==s.event||releaseReady!==canRequestRelease(s);
    if(threeView||changed||now-paintTime>=1000/60-1){paint(acc*60);paintTime=now;}
    if(changed||now-drawTime>32){sync();drawTime=now;}
    if(s.phase==='playing')frame=requestAnimationFrame(loop);else{clear();paint();sync(true);}
  }
  function run(){if(!frame&&!dead&&s.phase==='playing'&&!s.stepped){last=0;acc=0;frame=requestAnimationFrame(loop);}}
  function advance(direction={}){if(s.stepped&&s.phase==='playing')for(let i=0;i<6;i++)stepBout(s,1/60,direction);paint();sync(true);}
  function action(name){
    const result=combatInput.request(s,name,input(),name==='guard'&&(guardPointers.size>0||keys.has('k')));
    if(result==='queued'){
      const label=name==='strike'?'Strike':name==='guard'?'Guard':name==='release'?'Release':'Dodge';
      document.getElementById('announcement').textContent=`${label} queued for the end of ${name==='guard'?'the dodge':'recovery'}.`;
    }
    if(s.stepped){advance(input());return;}
    // The live action already mutated the engine; never render the same input twice.
    // A queued/ignored action only needs immediate HUD feedback.
    sync();if(result==='performed')paint();
  }
  function pause(){if(s.phase==='playing'){pauseBout(s);clear();cancelAnimationFrame(frame);frame=0;sync();paint();}}
  function togglePause(){if(s.phase==='paused'){pauseBout(s);stage.focus({preventScroll:true});sync();run();}else pause();}
  function select(){study.close();combatInput.clear();presentation.reset();clearTimeout(impactTimer);$('.dojo-impact').hidden=true;seenParries=seenHits=seenReleases=0;s=createBout(root.querySelector('[name="dojo-vow"]:checked').value,$('[data-dojo-pace]').value==='step');lastEvent=-1;seenHp=s.player.hp;sync(true);paint();}
  on($('[data-dojo-sound]'),'click',async()=>{
    const value=!sound.enabled;
    if(value)document.dispatchEvent(new Event('palace-room-audio'));
    const enabled=await sound.setEnabled(value);if(dead)return;
    $('[data-dojo-sound]').textContent=enabled?'Beat: on ♫':value?'Audio unavailable':'Beat: off ♫';
    $('[data-dojo-sound]').setAttribute('aria-pressed',String(enabled));
    sync();
  });
  on(document,'play',e=>{if(e.target.id==='palace-audio'&&sound.enabled){sound.setEnabled(false);$('[data-dojo-sound]').textContent='Beat: off ♫';$('[data-dojo-sound]').setAttribute('aria-pressed','false');}},{capture:true});
  on(root,'change',e=>{
    if(e.target.matches('[data-dojo-paused-pace]')){
      if(setBoutPace(s,e.target.value)){
        clear();sync();paint();
        document.getElementById('announcement').textContent=`${s.stepped?'One beat at a time':'Live bout'} selected. Your round is kept. Resume when ready.`;
      }
    }else if(e.target.matches('[data-dojo-footwork]')){clear();sync();}
    else if(e.target.matches('[name="dojo-vow"],[data-dojo-pace]'))select();
  });
  on($('[data-dojo-begin]'),'click',()=>{if(['won','lost'].includes(s.phase))select();study.close();beginBout(s);stage.focus({preventScroll:true});sync(true);paint();$('.dojo-floor').scrollIntoView({block:'start',behavior:'instant'});run();});
  on($('[data-dojo-revise]'),'click',()=>{pause();clear();select();$('[data-dojo-contract-note]').textContent='Bout reset. All round progress is gone; choose the terms again.';root.querySelector('[name="dojo-vow"]:checked').focus();});
  on($('[data-dojo-pause]'),'click',togglePause);on($('[data-dojo-beat]'),'click',()=>advance());
  for(const button of root.querySelectorAll('[data-action]')) {
    const name=button.dataset.action;
    on(button,'click',e=>{if(name==='guard'){if(s.stepped||e.detail===0)action(s.player.guard?'guard-off':'guard');}else action(name);});
    if(name==='guard'){
      on(button,'pointerdown',e=>{if(!s.stepped&&s.phase==='playing'&&!(e.pointerType==='mouse'&&e.button!==0)){e.preventDefault();guardPointers.add(e.pointerId);button.setPointerCapture(e.pointerId);action('guard');}});
      for(const type of ['pointerup','pointercancel','lostpointercapture'])on(button,type,e=>{if(guardPointers.delete(e.pointerId))releaseGuard();});
    }
  }
  for(const button of root.querySelectorAll('[data-move]')){
    on(button,'pointerdown',e=>{if(!s.stepped){e.preventDefault();pointers.set(e.pointerId,button.dataset.move);button.setPointerCapture(e.pointerId);}});
    for(const type of ['pointerup','pointercancel','lostpointercapture'])on(button,type,e=>pointers.delete(e.pointerId));
    on(button,'click',e=>{if(s.stepped||e.detail===0){const [x,y]=moves[button.dataset.move];if(s.stepped)advance({x,y});else {for(let i=0;i<6;i++)stepBout(s,1/60,{x,y});paint();sync();}}});
  }
  // Keep movement and letter shortcuts after using an action button. Enter
  // and Space on a button still belong to native keyboard activation.
  on($('.dojo-floor'),'keydown',e=>{
    if(e.target!==stage&&(!e.target.closest('[data-action],[data-move]')||e.key==='Enter'||e.key===' '))return;
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const k=e.key.length===1?e.key.toLowerCase():e.key;
    if(k==='p'||k==='Escape'){e.preventDefault();if(!e.repeat)togglePause();return;}
    if(moves[k]){e.preventDefault();keys.add(k);if(s.stepped)advance(input());return;}
    const actionName={j:'strike',k:'guard',' ':'dodge',l:'laugh',i:'release',Enter:'beat'}[k];
    if(actionName){e.preventDefault();if(e.repeat)return;if(actionName==='beat')advance();else {if(actionName==='guard'&&!s.stepped&&s.phase==='playing')keys.add('k');action(actionName==='guard'&&s.stepped&&s.player.guard?'guard-off':actionName);}}
  });
  on(window,'keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;keys.delete(k);if(k==='k'&&!s.stepped)releaseGuard();});
  on(window,'blur',pause);on(document,'visibilitychange',()=>{if(document.hidden)pause();});
  // Safari touch focus moves after pointerup but before click. Keep the in-room
  // intent through that whole sequence; an outside pointer or keyboard navigation
  // still ends it immediately, so leaving the game continues to pause safely.
  on(document,'pointerdown',e=>{pointerWithin=root.contains(e.target);if(!pointerWithin)pause();},{capture:true});
  on(document,'pointercancel',()=>{pointerWithin=false;},{capture:true});
  on(document,'keydown',()=>{pointerWithin=false;},{capture:true});
  on(root,'click',e=>{if(pointerWithin)e.target.closest('button')?.focus({preventScroll:true});},{capture:true});
  on(document,'click',()=>{pointerWithin=false;});
  on(root,'focusout',e=>{if(!pointerWithin&&e.relatedTarget&&!root.contains(e.relatedTarget))pause();});
  on(window,'resize',()=>{footwork.reset();if(s.phase==='paused')rangePanel();});
  on(document,'palace-still-change',paint);on(media,'change',paint);on(compact,'change',paint);
  select();
  if(new URLSearchParams(location.search).get('dojo')!=='2d') import('./dojo-three.js').then(({createDojoThree})=>{
    if(dead)return;
    try {threeView=createDojoThree(stage,()=>{threeView?.destroy();threeView=null;paint();});paint();}
    catch {threeView?.destroy();threeView=null;paint();}
  }).catch(()=>{});
  return {destroy(){dead=true;threeView?.destroy();cancelAnimationFrame(frame);clear();abort.abort();clearTimeout(impactTimer);sound.destroy();roof.width=0;}};
}
