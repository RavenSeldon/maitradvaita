import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSoundtrack } from '../src/app/soundtrack.js';

class FakeAudio extends EventTarget {
  paused = true; currentTime = 0; duration = 90; volume = 1;
  playCalls = 0; reject = false; deferred = null;
  set src(value) { this.currentSrc = value; this.error = null; }
  async play() {
    this.playCalls++;
    if (this.error) throw new Error('NotSupportedError');
    if (this.reject) throw new Error('NotAllowedError');
    this.paused = false;
    if (this.deferred) await this.deferred;
  }
  pause() { this.paused = true; this.dispatchEvent(new Event('pause')); }
}
const manifest = { defaults: { volume: .35 }, tracks: [{ id: 'one', src: '/audio/one.m4a', gain: .5 }, { id: 'two', src: '/audio/two.m4a', gain: 1 }] };
function fixture(saved = null) {
  const audio = new FakeAudio(); let created = 0, memory = saved, timer = null;
  const storage = { getItem: () => memory, setItem: (_, v) => { memory = v; } };
  const player = createSoundtrack(manifest, { createAudio: () => { created++; return audio; }, storage, schedule: fn => { timer = fn; return 1; }, cancel: () => { timer = null; } });
  return { player, audio, storage, created: () => created, timer: () => timer };
}
test('a visit or track selection creates no audio and never autoplays', () => {
  const f = fixture(JSON.stringify({ index: 1, time: 15, volume: .4, playing: true }));
  assert.equal(f.player.snapshot().playing, false);
  f.player.next(); assert.equal(f.created(), 0); assert.equal(f.audio.playCalls, 0);
});
test('play, gain and track navigation reuse one element; pause remains idle', async () => {
  const f = fixture(); await f.player.play();
  assert.equal(f.player.snapshot().playing, true); assert.equal(f.audio.volume, .175);
  await f.player.next(); assert.equal(f.created(), 1); assert.equal(f.player.snapshot().index, 1);
  f.player.setVolume(.2); assert.equal(f.audio.volume, .2);
  f.player.pause(); assert.equal(f.player.snapshot().playing, false); assert.equal(f.timer(), null);
});
test('a rejected play does not claim that sound is playing', async () => {
  const f = fixture(); f.audio.reject = true; await f.player.play();
  assert.equal(f.player.snapshot().playing, false); assert.equal(f.player.snapshot().pending, false); assert.match(f.player.snapshot().error, /did not start/);
});
test('retry reloads a failed media resource without switching tracks', async () => {
  const f = fixture();
  const start = f.player.play();
  const source = f.audio.currentSrc;
  f.audio.error = { code: 4 };
  f.audio.dispatchEvent(new Event('error'));
  await start;
  assert.match(f.player.snapshot().error, /could not be loaded/);
  await f.player.toggle();
  assert.equal(f.audio.currentSrc, source);
  assert.equal(f.created(), 1);
  assert.equal(f.player.snapshot().playing, true);
  assert.equal(f.player.snapshot().error, '');
});
test('pause during a pending play invalidates the late result', async () => {
  const f = fixture(); let resolve; f.audio.deferred = new Promise(r => { resolve = r; });
  const playing = f.player.play(); f.player.pause(); resolve(); await playing;
  assert.equal(f.player.snapshot().playing, false); assert.equal(f.audio.paused, true);
});
test('last track rests before wrap and pause cancels the pending restart', async () => {
  const f = fixture(); f.player.select(1); await f.player.play(); f.audio.dispatchEvent(new Event('ended'));
  assert.equal(f.player.snapshot().index, 0); assert.equal(typeof f.timer(), 'function');
  f.player.pause(); assert.equal(f.timer(), null); assert.equal(f.player.snapshot().pending, false);
});
test('saved position restores after metadata, without remembered play intent', async () => {
  const f = fixture(JSON.stringify({ index: 0, time: 23, volume: .6 }));
  assert.equal(f.created(), 0); await f.player.play(); f.audio.dispatchEvent(new Event('loadedmetadata'));
  assert.equal(f.audio.currentTime, 23); f.player.pause();
  const nextVisit = createSoundtrack(manifest, { storage: f.storage });
  assert.equal(nextVisit.snapshot().playing, false); assert.equal(nextVisit.snapshot().volume, .6);
});
test('an empty playlist is safe and unavailable storage does not block playback', async () => {
  const empty = createSoundtrack({ tracks: [] }); await empty.play(); empty.next(); assert.equal(empty.snapshot().playing, false);
  const audio = new FakeAudio();
  const p = createSoundtrack(manifest, { createAudio: () => audio, storage: { getItem() { throw Error(); }, setItem() { throw Error(); } } });
  await p.play(); assert.equal(p.snapshot().playing, true);
});
