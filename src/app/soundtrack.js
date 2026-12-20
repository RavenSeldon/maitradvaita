// One lazy, native audio element across every route. No audio fetch before
// interaction, no polling while paused, and never resume playback on reload.
export function createSoundtrack(manifest, {
  createAudio = () => document.createElement('audio'),
  storage = null,
  schedule = setTimeout,
  cancel = clearTimeout,
} = {}) {
  const tracks = [...(manifest.tracks || [])], listeners = new Set();
  const key = 'maitradvaita-soundtrack';
  let saved = {};
  try { saved = JSON.parse(storage?.getItem(key) || '{}'); } catch { /* Optional storage. */ }
  const restored = saved.id ? tracks.findIndex(t => t.id === saved.id) :
    (Number.isInteger(saved.index) && tracks[saved.index] ? saved.index : -1);
  const state = {
    index: Math.max(0, restored),
    volume: Number.isFinite(saved.volume) ? Math.max(0, Math.min(1, saved.volume)) : manifest.defaults?.volume ?? .35,
    playing: false, pending: false, error: '',
  };
  let audio = null, timer = null, request = 0, lastSaved = 0;
  let resume = restored >= 0 && Number.isFinite(saved.time) && saved.time > 0 ? saved.time : 0;
  const snapshot = () => ({ ...state, track: tracks[state.index], count: tracks.length });
  const reflect = () => listeners.forEach(fn => fn(snapshot()));
  const save = () => {
    try { storage?.setItem(key, JSON.stringify({ id: tracks[state.index]?.id, index: state.index, volume: state.volume, time: audio?.currentTime || resume })); } catch { /* Private browsing. */ }
  };
  const clearRest = () => { if (timer !== null) cancel(timer); timer = null; };
  const volume = () => { if (audio) audio.volume = state.volume * (tracks[state.index]?.gain ?? 1); };
  function load() {
    audio.src = tracks[state.index].shared ? tracks[state.index].src : new URL(`../../public${tracks[state.index].src}`, import.meta.url).href;
    volume();
  }
  function setup() {
    if (audio) return;
    audio = createAudio(); audio.preload = 'none'; audio.loop = false;
    audio.addEventListener('loadedmetadata', () => {
      if (resume && Number.isFinite(audio.duration) && resume < audio.duration) audio.currentTime = resume;
      resume = 0;
    });
    audio.addEventListener('timeupdate', () => {
      if (!audio.paused && Date.now() - lastSaved > 5000) { save(); lastSaved = Date.now(); }
    });
    audio.addEventListener('pause', () => { state.playing = false; reflect(); });
    audio.addEventListener('error', () => {
      if (tracks[state.index]?.shared && audio.error && !tracks[0]?.shared) {
        const continuePlaying = state.playing || state.pending;
        request++; clearRest(); state.index = 0; resume = 0;
        state.playing = false; state.pending = false; load(); save(); reflect();
        if (continuePlaying) play();
        return;
      }
      request++; clearRest(); state.playing = false; state.pending = false;
      state.error = 'This track could not be loaded. Try again or choose another track.'; reflect();
    });
    audio.addEventListener('ended', () => {
      const wrapped = state.index === tracks.length - 1;
      state.index = (state.index + 1) % tracks.length;
      state.playing = false; state.pending = true; resume = 0; load(); save(); reflect();
      if (wrapped) timer = schedule(() => { timer = null; play(); }, 3000);
      else play();
    });
    load();
  }
  async function play() {
    if (!tracks.length) return;
    clearRest(); setup();
    const token = ++request;
    state.error = ''; state.pending = true; reflect();
    try {
      await audio.play();
      if (token !== request) return;
      state.playing = !audio.paused; state.pending = false; save(); reflect();
    } catch {
      if (token !== request) return;
      state.playing = false; state.pending = false;
      state.error = 'Playback did not start. Press play to try again.'; reflect();
    }
  }
  function pause() { request++; clearRest(); audio?.pause(); state.pending = false; state.playing = false; save(); reflect(); }
  function select(index) {
    if (!tracks.length) return;
    const keepPlaying = state.playing || state.pending;
    pause(); state.index = (index + tracks.length) % tracks.length; state.error = ''; resume = 0;
    if (audio) { load(); audio.currentTime = 0; }
    save(); reflect(); if (keepPlaying) return play();
  }
  return {
    play, pause, select, save,
    append(songs) { tracks.push(...songs); reflect(); },
    toggle: () => state.playing || state.pending ? pause() : play(),
    next: () => select(state.index + 1), previous: () => select(state.index - 1),
    setVolume(value) { if (!Number.isFinite(value)) return; state.volume = Math.max(0, Math.min(1, value)); volume(); save(); reflect(); },
    subscribe(fn) { listeners.add(fn); fn(snapshot()); return () => listeners.delete(fn); },
    snapshot,
  };
}

export function mountSoundtrack(manifest) {
  let storage; try { storage = localStorage; } catch { storage = undefined; }
  const shelf = resonanceCatalog();
  const shared = songs => songs.map(t => ({...t, shared:true}));
  const initial = [...(manifest.tracks || []), ...shared(shelf.tracks)];
  const player = createSoundtrack({...manifest,tracks:initial}, { storage, createAudio: () => { const audio = document.createElement('audio'); audio.id = 'palace-audio'; audio.hidden = true; document.body.append(audio); return audio; } });
  document.addEventListener('palace-room-audio', () => player.pause());
  const $ = id => document.getElementById(id);
  const panel = $('music-panel'), toggle = $('music-toggle'), choices = $('music-tracks');
  function addOption(track) {
    const i = choices.options.length;
    const option = document.createElement('option'); option.value = i; option.textContent = `${String(i + 1).padStart(2, '0')} · ${track.title}`; choices.append(option);
  }
  initial.forEach(addOption);
  shelf.watch(songs => {
    songs.forEach(addOption);
    player.append(shared(songs));
  });
  let wasPlaying = false;
  player.subscribe(s => {
    if (s.playing && !wasPlaying) document.dispatchEvent(new Event('palace-soundtrack-play'));
    wasPlaying = s.playing;
    toggle.disabled = !s.count;
    toggle.setAttribute('aria-pressed', String(s.playing));
    toggle.setAttribute('aria-label', s.pending ? 'Cancel music loading' : s.playing ? 'Pause background music' : 'Play background music');
    toggle.title = s.track ? `${s.playing ? 'Playing' : 'Soundtrack'} · ${s.track.title}` : 'No tracks available';
    toggle.classList.toggle('is-playing', s.playing);
    $('music-state').textContent = s.pending ? 'Loading…' : s.playing ? 'Playing' : 'Music';
    $('music-title').textContent = s.track?.title || 'The quiet between worlds';
    $('music-credit').textContent = s.track?.artist || 'No tracks configured';
    $('music-message').textContent = s.error || (s.pending ? 'Preparing the next sound…' : s.playing ? 'Playing across the palace.' : 'Silence until you choose.');
    $('music-panel-toggle').textContent = s.pending ? 'Cancel' : s.playing ? 'Pause' : 'Play';
    $('music-volume').value = String(Math.round(s.volume * 100));
    $('music-volume-output').textContent = `${Math.round(s.volume * 100)}%`;
    choices.value = String(s.index);
    if (s.error) panel.hidden = false;
  });
  toggle.addEventListener('click', player.toggle);
  $('music-panel-toggle').addEventListener('click', player.toggle);
  $('music-next').addEventListener('click', player.next);
  $('music-prev').addEventListener('click', player.previous);
  choices.addEventListener('change', e => player.select(Number(e.target.value)));
  $('music-volume').addEventListener('input', e => player.setVolume(Number(e.target.value) / 100));
  const open = $('music-open');
  open.addEventListener('click', () => { panel.hidden = !panel.hidden; open.setAttribute('aria-expanded', String(!panel.hidden)); });
  function close() { panel.hidden = true; open.setAttribute('aria-expanded', 'false'); }
  $('music-close').addEventListener('click', () => { close(); open.focus(); });
  panel.querySelector('.dojo-song-shortcut')?.addEventListener('click', close);
  document.addEventListener('click', e => { if (!e.target.closest('#music-panel, .music-controls')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { close(); open.focus(); } });
  addEventListener('pagehide', player.save);
  return player;
}

// BEN.MD · Resonance v1. Vendored with the player. Only data crosses sites.
function resonanceCatalog() {
  const root = location.hostname === 'benamuwo.me'
    ? new URL('/resonance/', location.origin)
    : new URL('https://ravenseldon.github.io/Resonance/');
  const key = 'ben.resonance.catalog.v1';
  const tracks = [];
  const ids = new Set();
  function decode(data) {
    if (data?.version !== 1 || !Array.isArray(data.tracks) || !data.tracks.length || data.tracks.length > 2000) throw Error('Invalid catalog');
    const unique = new Set();
    return data.tracks.map(({id, ext, artist, title}) => {
      if (typeof id !== 'string' || !/^[a-f0-9]{64}$/.test(id) || unique.has(id) ||
          !['mp3','m4a'].includes(ext) || [artist,title].some(s => typeof s !== 'string' || !s.trim() || s.length > 120)) throw Error('Invalid song');
      unique.add(id);
      return { id: 'rs-' + id, artist, title, ext, src: new URL('audio/' + id + '.' + ext, root).href };
    });
  }
  // Additions never reorder a running playlist. Retirements take effect next visit.
  function append(list) {
    const added = list.filter(t => !ids.has(t.id));
    added.forEach(t => { ids.add(t.id); tracks.push(t); });
    return added;
  }
  try { append(decode(JSON.parse(localStorage.getItem(key)))); } catch { /* optional */ }
  function watch(accept) {
    let busy = false, last = 0;
    async function refresh() {
      if (busy || document.hidden || Date.now() - last < 10000) return;
      busy = true; last = Date.now();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      try {
        const response = await fetch(new URL('library.json', root), {
          signal: controller.signal, cache: 'no-cache', credentials: 'omit', referrerPolicy: 'no-referrer'
        });
        if (!response.ok) return;
        const data = await response.json();
        const added = append(decode(data));
        try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* optional */ }
        if (added.length) accept(added);
      } catch { /* Local playlist and active audio remain intact. */ }
      finally { clearTimeout(timer); busy = false; }
    }
    refresh();
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('online', refresh);
    window.addEventListener('pageshow', refresh);
    setInterval(refresh, 90000);
  }
  return { tracks, watch };
}
