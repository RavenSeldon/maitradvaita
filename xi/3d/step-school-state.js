// Original, finite movement lesson. Only completed, measured flash steps count.
export const SCHOOL_MIN_DISTANCE = 5;
export const SCHOOL_LESSONS = Object.freeze([
  { title: 'Find your line.', action: 'Face an open stretch of street. Flash through it.', key: 'Q', touch: 'STEP' },
  { title: 'Borrow the sky.', action: 'Jump, then flash step while your feet are off the ground.', key: 'SPACE → Q', touch: 'JUMP → STEP' },
  { title: 'Three beats. One line.', action: 'Let the trail settle. Make three fresh steps, one after another.', key: 'Q · Q · Q', touch: 'STEP · STEP · STEP' },
]);
export function freshSchool() { return { active: false, lesson: 0, finished: false, chainProgress: 0, attempts: 0, feedback: '' }; }
export function startSchool() { return { ...freshSchool(), active: true }; }
export function recordSchoolStep(state, { distance, airborne = false, chain = 0, kind = 'flash' } = {}) {
  if (!state.active || state.finished || kind !== 'flash' || !Number.isFinite(distance) || distance < 0) return state;
  const next = { ...state, attempts: state.attempts + 1 };
  if (distance < SCHOOL_MIN_DISTANCE) return { ...next, chainProgress: 0, feedback: 'The wall kept that one. Turn toward an open road and try again.' };
  if (state.lesson === 0) return { ...next, lesson: 1, feedback: 'Clean step. Now take that same movement into the air.' };
  if (state.lesson === 1) return airborne === true
    ? { ...next, lesson: 2, chainProgress: 0, feedback: 'You carried the step into the air. Land, let the trail fade, then find three beats.' }
    : { ...next, feedback: 'Good distance. For this one, jump first; step before you land.' };
  if (chain === 1) return { ...next, chainProgress: 1, feedback: 'One. Release, then press again as this step ends.' };
  if (chain === 2 && state.chainProgress === 1) return { ...next, chainProgress: 2, feedback: 'Two. One more fresh press—keep the line.' };
  if (chain === 3 && state.chainProgress === 2) return { ...next, finished: true, chainProgress: 3, feedback: 'Three. You made the rhythm; the trail followed.' };
  return { ...next, chainProgress: 0, feedback: 'Give the trail a breath, then start a fresh three. Release between presses.' };
}
