// ÌLÚ's radio (Baracus, 2026-12-10 †). Every note is synthesized here with WebAudio: no samples, no recordings,
// nobody's song. Four original stations, each a small generative loop in its own mood, plus OFF. The radio plays
// only inside a ride, only after you chose to get in, and stops the moment the game pauses or the tab hides.

const mtof = m => 440 * 2 ** ((m - 69) / 12);
// A minor night: Am9, Fmaj9, Dm9, Em7 (as MIDI voicings around middle C).
const CHORDS = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [50, 53, 57, 60, 64], [52, 55, 59, 62]];
const ROOTS = [45, 41, 38, 40];
const PENTA = [69, 72, 74, 76, 79, 81, 84];

export const STATIONS = Object.freeze([
  { id: 'ase', name: 'ÀṢẸ FM 104.9', bpm: 106, tag: 'log drums for the long way round' },
  { id: 'midnight', name: 'MIDNIGHT ÌLÚ 96.0', bpm: 72, tag: 'slow, low, and a little too honest' },
  { id: 'sutra', name: 'STATIC SŪTRA', bpm: 60, tag: 'form is static. Static is form.' },
  { id: 'talk', name: 'ÌLÚ TALK', bpm: 90, tag: 'the city, talking to itself' },
  { id: 'off', name: 'RADIO OFF', bpm: 0, tag: 'just the rain' },
]);

export function createRadio(getCtx) {
  let ctx = null, out = null, filter = null, noise = null, timer = null, station = 0, step = 0, nextT = 0, on = false, swagger = 0;
  const ensure = () => {
    if (ctx) return true;
    ctx = getCtx(); if (!ctx) return false;
    filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 5200; filter.Q.value = .6;
    out = ctx.createGain(); out.gain.value = 0; filter.connect(out).connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  };
  const env = (node, t, peak, a, dcy) => { const gn = ctx.createGain(); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(peak, t + a); gn.gain.exponentialRampToValueAtTime(0.0001, t + a + dcy); node.connect(gn).connect(filter); return gn; };
  const osc = (type, f, t, dur) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + dur + .05); return o; };
  const hiss = (t, dur, type, freq, q = 1) => { const s = ctx.createBufferSource(); s.buffer = noise; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; s.connect(f); s.start(t, Math.random() * .5); s.stop(t + dur + .05); return f; };

  const kick = (t, v = .9) => { const o = osc('sine', 150, t, .4); o.frequency.exponentialRampToValueAtTime(42, t + .14); env(o, t, v, .004, .32); };
  const clap = (t, v = .35) => { env(hiss(t, .2, 'bandpass', 1700, .8), t, v, .003, .16); };
  const hat = (t, v = .1, open = false) => { env(hiss(t, open ? .3 : .06, 'highpass', 7600), t, v, .002, open ? .22 : .035); };
  const shaker = (t, v = .06) => { env(hiss(t, .08, 'bandpass', 5200, 2), t, v, .01, .05); };
  const logDrum = (t, m, v = .32) => { const f = mtof(m), o = osc('sine', f * 1.6, t, .5); o.frequency.exponentialRampToValueAtTime(f, t + .05); env(o, t, v, .006, .38); const o2 = osc('triangle', f * 2, t, .2); env(o2, t, v * .25, .004, .12); };
  const sub = (t, m, dur, v = .42, glideTo) => { const o = osc('sine', mtof(m), t, dur); if (glideTo) o.frequency.exponentialRampToValueAtTime(mtof(glideTo), t + dur * .9); env(o, t, v, .01, dur); };
  const stab = (t, ch, v = .05) => { for (const m of ch) env(osc('triangle', mtof(m + 12), t, .3), t, v, .005, .22); };
  const pad = (t, ch, dur, v = .028) => { for (const m of ch) for (const det of [-6, 6]) { const o = osc('sawtooth', mtof(m), t, dur); o.detune.value = det; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; o.connect(lp); const gn = ctx.createGain(); gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(v, t + dur * .35); gn.gain.linearRampToValueAtTime(0.0001, t + dur); lp.connect(gn).connect(filter); } };
  const bell = (t, m, v = .06) => { const f = mtof(m); env(osc('sine', f, t, 2.4), t, v, .004, 2.2); env(osc('sine', f * 2.76, t, 1), t, v * .3, .002, .8); };

  function schedule(s, t) {
    const id = STATIONS[station].id, beat = s % 16, bar = Math.floor(s / 16) % 4, ch = CHORDS[bar], root = ROOTS[bar];
    const lift = swagger > 0 ? 1.25 : 1;
    if (id === 'ase') {
      if ([0, 7, 8, 11].includes(beat)) kick(t, beat === 0 ? .95 : .7);
      if (beat === 4 || beat === 12) clap(t, .3 * lift);
      shaker(t, beat % 4 === 2 ? .09 : .045);
      if (beat === 14 && bar === 3) hat(t, .08, true);
      const ld = { 0: root + 12, 3: root + 19, 6: root + 24, 10: root + 19, 13: root + 15 }[beat];
      if (ld) logDrum(t, ld, .3 * lift);
      if (beat === 2 || beat === 10) stab(t, ch.slice(1, 4), .045 * lift);
      if (swagger > 0 && beat % 2 === 1 && Math.random() < .3) bell(t, PENTA[Math.floor(Math.random() * PENTA.length)] + 12, .025);
    } else if (id === 'midnight') {
      if (beat === 0) { kick(t); sub(t, root, 60 / STATIONS[1].bpm * 2.6, .45, bar === 3 ? root + 5 : undefined); pad(t, ch, 60 / STATIONS[1].bpm * 4); }
      if (beat === 10) kick(t, .6);
      if (beat === 8) clap(t, .32);
      const roll = beat >= 14 && bar % 2 === 1;
      hat(t, beat % 4 === 0 ? .07 : .04);
      if (roll) { const sp = 60 / STATIONS[1].bpm / 4 / 3; hat(t + sp, .04); hat(t + sp * 2, .05); }
      if (beat === 6 && Math.random() < .5) bell(t, ch[4] ? ch[4] + 12 : ch[3] + 12, .03);
    } else if (id === 'sutra') {
      if (beat === 0) pad(t, ch.slice(0, 3), 60 / STATIONS[2].bpm * 4, .03);
      if (beat % 4 === 0 && Math.random() < .35) bell(t, PENTA[Math.floor(Math.random() * PENTA.length)], .05);
    } else if (id === 'talk') {
      if (beat === 0 && bar % 2 === 0) pad(t, [ch[0], ch[2]], 60 / STATIONS[3].bpm * 8, .02);
      if (beat === 0) hat(t, .02);
    }
  }
  function tick() {
    if (!on || !ctx) return;
    const st = STATIONS[station]; if (!st.bpm) return;
    while (nextT < ctx.currentTime + .14) { schedule(step, nextT); nextT += 60 / st.bpm / 4; step++; }
    swagger = Math.max(0, swagger - .025);
  }
  return {
    get station() { return station; },
    get name() { return STATIONS[station].name; },
    get tag() { return STATIONS[station].tag; },
    start() {
      if (!ensure()) return; on = true; ctx.resume?.();
      nextT = ctx.currentTime + .06; step = 0;
      out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(.55, ctx.currentTime, .25);
      clearInterval(timer); timer = setInterval(tick, 25);
    },
    stop() {
      on = false; clearInterval(timer); timer = null;
      if (ctx) { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(0, ctx.currentTime, .12); }
    },
    next() { station = (station + 1) % STATIONS.length; step = 0; if (ctx) nextT = ctx.currentTime + .05; return STATIONS[station]; },
    set(i) { station = ((i % STATIONS.length) + STATIONS.length) % STATIONS.length; },
    // The crown's hour: the filter opens all the way and the loop gets a little extra.
    flex(seconds = 20) { swagger = seconds; if (ctx) { filter.frequency.cancelScheduledValues(ctx.currentTime); filter.frequency.setTargetAtTime(14000, ctx.currentTime, .4); filter.frequency.setTargetAtTime(5200, ctx.currentTime + seconds, 2); } },
    muffle(on) { if (ctx) filter.frequency.setTargetAtTime(on ? 700 : 5200, ctx.currentTime, .2); },
  };
}
