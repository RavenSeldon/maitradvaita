// The street's vows and techniques (Baracus, 2026-12-10 †). The three vows carry the same ids and names as the
// Stillpoint Dojo's (src/core/dojo.js), so the roof and the street keep one rulebook; their city effects are the
// city's own. Every vow buys something and pays for it, out loud, before you choose. No vow is the default.
// Technique names pair English with a Chinese phrase (and Àṣẹ, Yoruba). They are AI-drafted and await review.

export const CITY_VOWS = Object.freeze([
  { id: 'none', name: 'No vow', glyph: '', gainText: 'Everything as it is.', costText: 'Nothing promised, nothing paid.', gain: 1, answerGain: 1, stepRange: 1, stepCd: 1, flare: 9, heatMul: 1 },
  { id: 'feather', name: 'Travel light', glyph: '羽', gainText: 'Steps go 30% further and come back twice as fast.', costText: 'Àṣẹ fills 40% slower; every bump turns the wheel twice as hard.', gain: .6, answerGain: .6, stepRange: 1.3, stepCd: .5, flare: 9, heatMul: 2 },
  { id: 'anchor', name: 'Stand your ground', glyph: '錨', gainText: 'Your flare lasts 15 seconds, and nothing catches you inside it.', costText: 'No flash step on foot outside a flare.', gain: 1.15, answerGain: 1, stepRange: 1, stepCd: 1, flare: 15, heatMul: 1 },
  { id: 'echo', name: 'Answer, don’t chase', glyph: '響', gainText: 'Stepping past a Warden fills Àṣẹ five times as fast.', costText: 'Joy alone fills it at half speed. You have to be chased to shine.', gain: .5, answerGain: 5, stepRange: 1, stepCd: 1, flare: 9, heatMul: 1 },
]);
export const vowById = id => CITY_VOWS.find(v => v.id === id) || CITY_VOWS[0];

export const TECHNIQUES = Object.freeze({
  flare: { name: 'ÀṢẸ · 言出法随', kicker: 'FLARE', gloss: 'What is said, happens.', colour: '#f2c46d',
    teach: '' },
  three: { name: 'THREE STEPS, ONE FLASH · 三步一闪', kicker: 'TECHNIQUE I', gloss: 'Three steps in a breath; the third cracks the air.', colour: '#7ef9ff',
    teach: 'Three steps inside a breath, and the air answers. Wardens hate it. Walkers love it.' },
  swift: { name: 'STILL, THEN SWIFT · 静极而动', kicker: 'TECHNIQUE II', gloss: 'Stillness, held long enough, becomes speed.', colour: '#9ef0c4',
    teach: 'Stand still until the ring closes, with half your Àṣẹ. Then step. Stillness, held long enough, becomes speed.' },
});
