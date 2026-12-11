import { freshSchool, startSchool, recordSchoolStep, SCHOOL_LESSONS } from './step-school-state.js';

// The game owns time and movement. This coach observes completed steps; it never moves the player.
export function mountStepSchool({ available, onStart = () => {}, onStop = () => {}, coarse = false }) {
  let state = freshSchool(), paused = false;
  const entry = document.createElement('button'); entry.className = 'step-school-entry'; entry.hidden = true;
  entry.innerHTML = '<span aria-hidden="true">↗</span> STEP SCHOOL <small>Learn the flash step</small>';
  const panel = document.createElement('section'); panel.className = 'step-school'; panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'step-school-title');
  panel.innerHTML = `<div class="step-school-heading"><span class="step-school-eyebrow">STREET LESSON · PASS IT ON</span><button class="step-school-leave" aria-label="Leave Step School">×</button></div>
    <div class="step-school-progress" aria-label="Lesson progress"><i></i><i></i><i></i></div>
    <h2 id="step-school-title"></h2><p class="step-school-action"></p>
    <div class="step-school-controls"><kbd></kbd><span></span></div>
    <p class="step-school-feedback" role="status" aria-live="polite" aria-atomic="true"></p>
    <div class="step-school-finish" hidden><p>Teach the next person: find a clear line, take it into the air, then share the rhythm.</p><button class="step-school-again">Run it again</button><button class="step-school-done">Keep exploring ↗</button></div>`;
  document.body.append(entry, panel);
  const q = s => panel.querySelector(s);
  function render() {
    const lesson = SCHOOL_LESSONS[state.lesson];
    q('#step-school-title').textContent = state.finished ? 'Now pass it on.' : `${String(state.lesson + 1).padStart(2, '0')} / ${lesson.title}`;
    q('.step-school-action').textContent = state.finished ? 'Line. Lift. Rhythm. Yours to keep practicing.' : lesson.action;
    q('kbd').textContent = coarse ? lesson.touch : lesson.key;
    q('.step-school-controls span').textContent = state.lesson === 2
      ? 'Release between presses. The next step has a 0.45s window after the previous step ends.'
      : coarse ? 'Use your left thumb to aim. Your right thumb steps.' : 'WASD aims your step. Without movement input, step where you face.';
    if (state.lesson === 1) q('.step-school-controls span').textContent = coarse ? 'Tap JUMP, then STEP in the air. Keep your direction with the left thumb.' : 'Tap Space, then Q before you land. Keep your direction with WASD.';
    q('.step-school-controls').hidden = state.finished;
    q('.step-school-feedback').textContent = state.feedback || 'No clock to beat. Find a clear road and take your time.';
    q('.step-school-finish').hidden = !state.finished;
    [...panel.querySelectorAll('.step-school-progress i')].forEach((el, i) => { el.classList.toggle('done', state.finished || i < state.lesson); el.classList.toggle('current', !state.finished && i === state.lesson); });
    q('.step-school-progress').setAttribute('aria-label', state.finished ? 'All three lessons completed' : `Lesson ${state.lesson + 1} of three${state.lesson === 2 ? `; ${state.chainProgress} of three connected steps` : ''}`);
    panel.dataset.lesson = String(state.lesson + 1); panel.dataset.finished = String(state.finished);
    sync();
  }
  function sync() {
    panel.hidden = !state.active || paused;
    entry.hidden = state.active || paused || !available();
    document.body.classList.toggle('learning-step', state.active && !paused);
  }
  function start() {
    if (!available()) return false;
    onStart(); state = startSchool(); paused = false; render(); entry.blur(); return true;
  }
  function stop() {
    if (!state.active) return;
    state = freshSchool(); onStop(); render();
  }
  const action = (el, fn) => el.addEventListener('click', () => { fn(); el.blur(); });
  action(entry, start); action(q('.step-school-leave'), stop); action(q('.step-school-done'), stop); action(q('.step-school-again'), start);
  // Buttons retain their keyboard activation without also jumping the character.
  const buttonKeys = e => { if (e.target.closest('button') && (e.key === ' ' || e.key === 'Enter')) e.stopPropagation(); };
  panel.addEventListener('keydown', buttonKeys); panel.addEventListener('keyup', buttonKeys); entry.addEventListener('keydown', buttonKeys); entry.addEventListener('keyup', buttonKeys);
  return {
    start, stop, get active() { return state.active; }, get state() { return { ...state }; },
    tick({ paused: nextPaused = false } = {}) { paused = nextPaused; sync(); },
    recordStep(event) { const next = recordSchoolStep(state, event); if (next !== state) { state = next; render(); } },
    dispose() { stop(); entry.remove(); panel.remove(); document.body.classList.remove('learning-step'); },
  };
}
