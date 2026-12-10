// Optional original rain texture. No recording, sample, network request or autoplay.
export function rainSound() {
  let context = null, source = null, gain = null, on = false;
  async function stop() {
    on = false; if (source) { try { source.stop(); } catch {} source.disconnect(); source = null; }
    gain?.disconnect(); gain = null; if (context && context.state !== 'closed') await context.suspend();
  }
  async function start() {
    context ||= new (window.AudioContext || window.webkitAudioContext)();
    await context.resume(); if (on) return;
    on = true; const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate), samples = buffer.getChannelData(0);
    let last = 0, seed = 307;
    for (let i = 0; i < samples.length; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; last = (last + ((seed / 4294967296) * 2 - 1) * .025) / 1.025; samples[i] = last * 5; }
    source = context.createBufferSource(); source.buffer = buffer; source.loop = true;
    const filter = context.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 1600;
    gain = context.createGain(); gain.gain.setValueAtTime(0, context.currentTime); gain.gain.linearRampToValueAtTime(.2, context.currentTime + .7);
    source.connect(filter).connect(gain).connect(context.destination); source.start();
  }
  return { async toggle() { if (on) await stop(); else await start(); return on; }, stop, get on() { return on; }, get state() { return context?.state || 'uncreated'; }, async dispose() { await stop(); await context?.close(); } };
}
