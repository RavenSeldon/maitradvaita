// Original fiction drafted for Ben's review. No CANON claim is accepted here.
export const BEATS = Object.freeze([
  { title: 'After the Rain', speaker: 'ÌLÚ · LAGOON WALK', line: 'The rain has gone. The street keeps its light. Stitch waits beside you, one ear turned toward the water.', action: 'One step on the bass', sound: 'quiet' },
  { title: 'Right there.', speaker: 'ONE SMALL STEP', line: 'Your heel finds the low note. A ribbon of rose follows your foot across the wet pavement.', action: 'Look over your shoulder', sound: 'bass' },
  { title: 'Again?', speaker: 'A FRIEND, LAUGHING', line: '“Do that again—I wasn’t recording.” You laugh. Stitch decides this is a song now.', action: 'Let Stitch join in', sound: 'laugh' },
  { title: 'Stitch takes the lead.', speaker: 'A ROTTWEILER · A VERY BIG NOTE', line: 'Stitch plants four paws, lifts his warm brown muzzle, and howls across the lagoon.', action: 'Listen across the water', sound: 'howl' },
  { title: 'An answer from below.', speaker: 'THE LAGOON', line: 'An orca breaches, black and white against the neon water. It sings upward into the silent, starry sky.', action: 'Stay with the silence', sound: 'orca' },
  { title: '“Where is everybody?”', speaker: 'A WHISPER', line: 'The question is almost lost between the water and the stars.', action: 'Wait one breath', sound: 'quiet' },
  { title: '…', speaker: 'ONE BLINK', line: 'The city’s lights blink once, as if something heard. Stitch leans against your leg. The sky stays silent.', action: null, sound: 'quiet' },
]);
export const nextBeat = n => Number.isInteger(n) && n >= 0 ? Math.min(n + 1, BEATS.length - 1) : 0;
export const previousBeat = n => Number.isInteger(n) && n > 0 ? Math.min(n - 1, BEATS.length - 1) : 0;
// One gentle dimming, never a repeated flash; reduced motion keeps the lights steady.
export const cityLight = (beat, elapsed, reduced) => beat === 6 && !reduced && elapsed >= 0 && elapsed < 2 ? 1 - .55 * Math.sin(elapsed / 2 * Math.PI) ** 2 : 1;
