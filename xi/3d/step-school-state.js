// Original, finite movement lesson. Only completed, measured flash steps count.
export const SCHOOL_MIN_DISTANCE = 5;
export const SCHOOL_LESSONS = Object.freeze([
  { title: 'Find your line.', action: 'Face an open stretch of street. Flash through it.', key: 'Q', touch: 'STEP' },
  { title: 'Borrow the sky.', action: 'Jump, then flash step while your feet are off the ground.', key: 'SPACE → Q', touch: 'JUMP → STEP' },
  { title: 'Three beats. One line.', action: 'Let the trail settle. Make three fresh steps, one after another.', key: 'Q · Q · Q', touch: 'STEP · STEP · STEP' },
]);
export function freshSchool() { return { course: 'step', blueArmed: false, active: false, lesson: 0, finished: false, chainProgress: 0, attempts: 0, feedback: '' }; }
export function startSchool(course='step') { return { ...freshSchool(), course:course==='light'?'light':'step', active: true }; }
export function recordSchoolStep(state, { distance, airborne = false, chain = 0, kind = 'flash' } = {}) {
  if (state.course==='light' || !state.active || state.finished || kind !== 'flash' || !Number.isFinite(distance) || distance < 0) return state;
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

export const LIGHT_LESSONS = Object.freeze([
  {title:'Let blue draw you in.',action:'Face a practice lantern. Hold still for 0.6s; the light button turns blue. Pull toward it.',key:'R · release',touch:'青光 · release'},
  {title:'Answer blue with red.',action:'After the pull lands, press the same button within 0.8s. Blue and red become Not-Two Light.',key:'R → R',touch:'青光 → 不二'},
]);
// Observe completed travel, not button presses. Normal costs and collision rules apply.
export function recordSchoolLight(state,{kind,distance,sinceBlue}={}){
  if(!state.active||state.finished||state.course!=='light'||!Number.isFinite(distance)||distance<0)return state;
  if(kind==='blue'){
    if(distance<.75)return {...state,feedback:'The pull needs a clear line. Step away and face the lantern again.'};
    return {...state,lesson:1,blueArmed:true,attempts:state.attempts+1,feedback:'Feet down. Release, then press the same light button now.'};
  }
  if(kind==='fusion'&&state.lesson===1&&state.blueArmed){
    if(!Number.isFinite(sinceBlue)||sinceBlue<0||sinceBlue>.8)return state;
    if(distance<5)return {...state,blueArmed:false,feedback:'The wall caught the line. Find open space, then pull and answer again.'};
    return {...state,finished:true,blueArmed:false,attempts:state.attempts+1,feedback:'Blue drew you in. Red answered. One violet line—your timing.'};
  }
  if(kind==='red'&&state.lesson===1)return {...state,blueArmed:false,feedback:'That was plain Red Light. Make a fresh blue pull, then answer within 0.8s of landing.'};
  return state;
}
