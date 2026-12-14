import { freshSchool, startSchool, recordSchoolStep, recordSchoolLight, SCHOOL_LESSONS, LIGHT_LESSONS } from './step-school-state.js';

// The game owns time and movement. This coach observes completed steps; it never moves the player.
export function mountStepSchool({ available, onStart = () => {}, onStop = () => {}, coarse = false, lightStatus = () => 'Find a practice lantern.' }) {
  let state = freshSchool(), paused = false;
  const entry = document.createElement('button'); entry.className = 'step-school-entry'; entry.hidden = true;
  entry.innerHTML = '<span aria-hidden="true">↗</span> STEP SCHOOL <small>Footwork + Blue → Red</small>';
  const panel = document.createElement('section'); panel.className = 'step-school'; panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'step-school-title');
  panel.innerHTML = `<div class="step-school-heading"><span class="step-school-eyebrow">STREET LESSON · PASS IT ON</span><button class="step-school-leave" aria-label="Leave Step School">×</button></div>
    <div class="step-school-courses" aria-label="Choose lesson course"><button data-course="step">Footwork</button><button data-course="light">Blue → Red</button></div>
    <div class="step-school-progress" aria-label="Lesson progress"><i></i><i></i><i></i></div>
    <h2 id="step-school-title"></h2><p class="step-school-action"></p>
    <div class="step-school-controls"><kbd></kbd><span></span></div>
    <p class="step-school-light-status" aria-live="off" hidden></p>
    <p class="step-school-feedback" role="status" aria-live="polite" aria-atomic="true"></p>
    <div class="step-school-finish" hidden><p>Teach the next person: find a clear line, take it into the air, then share the rhythm.</p><button class="step-school-again">Run it again</button><button class="step-school-next">Learn Blue → Red</button><button class="step-school-done">Keep exploring ↗</button></div>`;
  document.body.append(entry, panel);
  const q = s => panel.querySelector(s);
  function render() {
    const lessons=state.course==='light'?LIGHT_LESSONS:SCHOOL_LESSONS,lesson=lessons[state.lesson];
    q('.step-school-progress').innerHTML=lessons.map(()=>'<i></i>').join('');
    for(const button of panel.querySelectorAll('[data-course]'))button.setAttribute('aria-pressed',String(button.dataset.course===state.course));
    q('#step-school-title').textContent = state.finished ? 'Now pass it on.' : `${String(state.lesson + 1).padStart(2, '0')} / ${lesson.title}`;
    q('.step-school-action').textContent = state.finished ? (state.course==='light'?'Stillness. Pull. Answer. Yours to practice.':'Line. Lift. Rhythm. Yours to keep practicing.') : lesson.action;
    q('kbd').textContent = coarse ? lesson.touch : lesson.key;
    q('.step-school-controls span').textContent = state.lesson === 2
      ? 'Release between presses. The next step has a 0.45s window after the previous step ends.'
      : coarse ? 'Use your left thumb to aim. Your right thumb steps.' : 'WASD aims your step. Without movement input, step where you face.';
    if (state.lesson === 1) q('.step-school-controls span').textContent = coarse ? 'Tap JUMP, then STEP in the air. Keep your direction with the left thumb.' : 'Tap Space, then Q before you land. Keep your direction with WASD.';
    if(state.course==='light')q('.step-school-controls span').textContent='25 Àṣẹ for blue + 40 for the answer. Build 65 with STEP first. Release between presses.';
    q('.step-school-next').hidden=state.course==='light';
    q('.step-school-finish p').textContent=state.course==='light'?'Practice on lanterns and clear rooftops. The light leaves the city and its people whole.':'Teach the next person: find a clear line, take it into the air, then share the rhythm.';
    q('.step-school-light-status').hidden=state.course!=='light'||state.finished;
    q('.step-school-controls').hidden = state.finished;
    q('.step-school-feedback').textContent = state.feedback || (state.course==='light'?'No rush. The timing window starts only when your blue pull lands.':'No clock to beat. Find a clear road and take your time.');
    q('.step-school-finish').hidden = !state.finished;
    [...panel.querySelectorAll('.step-school-progress i')].forEach((el, i) => { el.classList.toggle('done', state.finished || i < state.lesson); el.classList.toggle('current', !state.finished && i === state.lesson); });
    q('.step-school-progress').setAttribute('aria-label', state.finished ? `All ${lessons.length} lessons completed` : `Lesson ${state.lesson + 1} of ${lessons.length}${state.lesson === 2 ? `; ${state.chainProgress} of three connected steps` : ''}`);
    panel.dataset.course=state.course;panel.dataset.lesson = String(state.lesson + 1); panel.dataset.finished = String(state.finished);
    sync();
  }
  function sync() {
    panel.hidden = !state.active || paused;
    entry.hidden = state.active || paused || !available();
    document.body.classList.toggle('learning-step', state.active && !paused);
  }
  function start(course='step') {
    if (!available()) return false;
    onStart(); state = startSchool(course); paused = false; render(); entry.blur(); return true;
  }
  function stop() {
    if (!state.active) return;
    state = freshSchool(); onStop(); render();
  }
  const action = (el, fn) => el.addEventListener('click', () => { fn(); el.blur(); });
  action(entry, ()=>start());
  for(const button of panel.querySelectorAll('[data-course]'))action(button,()=>start(button.dataset.course));
  action(q('.step-school-next'),()=>start('light')); action(q('.step-school-leave'), stop); action(q('.step-school-done'), stop); action(q('.step-school-again'),()=>start(state.course));
  // Buttons retain their keyboard activation without also jumping the character.
  const buttonKeys = e => { if (e.target.closest('button') && (e.key === ' ' || e.key === 'Enter')) e.stopPropagation(); };
  panel.addEventListener('keydown', buttonKeys); panel.addEventListener('keyup', buttonKeys); entry.addEventListener('keydown', buttonKeys); entry.addEventListener('keyup', buttonKeys);
  return {
    start, stop, get active() { return state.active; }, get state() { return { ...state }; },
    tick({ paused: nextPaused = false } = {}) { paused = nextPaused; sync();if(state.active&&state.course==='light'&&!state.finished&&!paused){const text=lightStatus(state);const el=q('.step-school-light-status');if(el.textContent!==text)el.textContent=text;} },
    recordStep(event) { const next = recordSchoolStep(state, event); if (next !== state) { state = next; render(); } },
    recordLight(event) { const next=recordSchoolLight(state,event);if(next!==state){state=next;render();} },
    dispose() { stop(); entry.remove(); panel.remove(); document.body.classList.remove('learning-step'); },
  };
}
