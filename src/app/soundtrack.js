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
  async function play(handoff = false) {
    if (!tracks.length) return;
    clearRest(); setup();
    // A failed media resource stays in error until its source is loaded again.
    if (audio.error) load();
    const token = ++request;
    state.error = ''; state.pending = true; reflect();
    try {
      await audio.play();
      if (token !== request) return;
      state.playing = !audio.paused; state.pending = false; save(); reflect();
    } catch {
      if (token !== request) return;
      state.playing = false; state.pending = false;
      state.error = handoff === true ? '' : 'Playback did not start. Press play to try again.'; reflect();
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
    resumeAt(index, seconds) {
      pause(); state.index=index; resume=seconds; state.error='';
      if (audio) load();
      save(); reflect();
    },
    position: () => resume || audio?.currentTime || 0,
    ids: () => tracks.map(t => t.id),
    busy: () => state.pending || state.playing || timer !== null,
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
  const panel = $('music-panel'), open = $('music-open'), toggle = $('music-toggle'), choices = $('music-tracks');
  function addOption(track) {
    const i = choices.options.length;
    const option = document.createElement('option'); option.value = i; option.textContent = `${String(i + 1).padStart(2, '0')} · ${track.title}`; choices.append(option);
  }
  initial.forEach(addOption);
  const travel = resonanceTravel({
    site:'palace', controls:[$('music-tracks')], audio:()=>$('palace-audio'), ids:player.ids,
    current:()=>player.snapshot().track?.id, position:player.position,
    stop:player.pause, play:()=>player.play(true), select:player.resumeAt, busy:player.busy,
    mount:menu=>$('music-message').before(menu)
  });
  shelf.watch(songs => {
    songs.forEach(addOption);
    player.append(shared(songs));
    travel.refresh();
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
    if (s.error) { panel.hidden = false; open.setAttribute('aria-expanded', 'true'); }
  });
  toggle.addEventListener('click', player.toggle);
  $('music-panel-toggle').addEventListener('click', player.toggle);
  $('music-next').addEventListener('click', player.next);
  $('music-prev').addEventListener('click', player.previous);
  choices.addEventListener('change', e => player.select(Number(e.target.value)));
  $('music-volume').addEventListener('input', e => player.setVolume(Number(e.target.value) / 100));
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

// Resonance travel v1. Source: Resonance/tools/travel.js. Only public track IDs travel.
function resonanceTravel(port) {
  if (window.top !== window) return { refresh() {} };
  const sites = {
    fka: ['A Little Love', 'https://benamuwo.me/fka/'],
    blog: ['Neurascape Music', 'https://benamuwo.me/music'],
    palace: ['Maitrādvaita', 'https://maitradvaita.com/'],
    rushi: ['Maitrism', 'https://maitrism.com/'],
    seat: ['Seventh Seat', 'https://benamuwo.me/seventh-seat/'],
    tale: ['The Tale', 'https://benamuwo.me/schrodingers_civ/tale/epilogue/'],
  };
  const legacy = {
    "01_01-fission": "a4454a8281aa3de19087d3497af298c9c12eb05930829d11b2418ee36bcf9bdd",
    "02_02-sirens": "ea3b564fffbb1be444346880e1636b8650da1a8ce1bf0b21e65d05ba16eb9625",
    "03_03-mercury": "d6748119e5e3d5abab5a9d6b992a958b9de4eb2a0c13fce5b655666fbd929cb8",
    "04_04-lament": "a9d3ad81235bd2e07d7278d3d51bb9963344ff03158cd43760d1db75c9208ca9",
    "04a_04a-good": "23cef1cb58735a74934a28a4785a8f068a97be1f444d936cf0b4f029b2b471d3",
    "05_05-mind_loaded": "6eaa26000397fce714f3b09ab1c8d799893d6f6bc1b696759230b6168633c1ed",
    "05a_05a-requiem": "b03a10da890ea4d3a699a6574ae3eb09e0a9fde6e31c4614e80f2022d25584ca",
    "06_06-listen": "a5c0e805b68f52ad9d8368cc577035266b6282ffade0dff189b8d98b454be004",
    "afterglow": "fb17ce15782034fba6bf2b286fa535dd49fa0b723b23bc3a5749a53510ae817b",
    "low-tide": "21de5d923189594006f671b9f3f3a5506a019e1a9687b9c6142157be22319913",
    "night-bus": "6ece560b911061cdeab46ebea5f28f41b6f240e17a7f03944011f1666f14930c"
  };
  const normalize = value => {
    if (typeof value !== 'string') return '';
    if (/^rs-[a-f0-9]{64}$/.test(value)) return value.slice(3);
    return legacy[value.replace(/[.]m4a$/, '')] || '';
  };
  const key = 'ben.resonance.playback.v1';
  const sessionKey = key + '.depart';
  const owner = Array.from(crypto.getRandomValues(new Uint32Array(3))).join('-');
  const id = () => normalize(port.current());
  const audio = () => port.audio();
  const active = () => !!audio() && !audio().paused && !audio().ended;
  const valid = x => x && typeof x.owner === 'string' && typeof x.playing === 'boolean' &&
    typeof x.id === 'string' && /^(?:[a-f0-9]{64})?$/.test(x.id) &&
    Number.isSafeInteger(x.ms) && x.ms >= 0 && x.ms < 86400000 &&
    Number.isSafeInteger(x.at) && Math.abs(Date.now() - x.at) < 1800000;
  let remote;
  function relay(data) {
    document.dispatchEvent(new CustomEvent(key + '.out', { detail: JSON.stringify(data) }));
  }
  function read(session = false) {
    try {
      const data = JSON.parse(session ? sessionStorage.getItem(sessionKey) : localStorage.getItem(key));
      if (session) sessionStorage.removeItem(sessionKey);
      if (!session && valid(remote) && (!valid(data) || remote.at > data.at)) return remote;
      return valid(data) ? data : null;
    } catch { return null; }
  }
  function snapshot(playing) {
    const track = id();
    return { owner, site: port.site, id: track, playing, at: Date.now(),
      ms: track ? Math.round(1000 * (port.position?.() || audio()?.currentTime || 0)) : 0 };
  }
  let bus;
  try { bus = new BroadcastChannel(key); } catch { /* Storage events also work. */ }
  let mine = false, lastSave = 0, waiting, prepared, gate, lastSeen = 0;
  const write = data => {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* optional */ }
    lastSave = lastSeen = data.at;
    relay(data);
  };
  function publish(playing, force = false) {
    if (!mine || gate) return;
    const latest = read();
    if (!force && latest && latest.owner !== owner && latest.at >= lastSave) return;
    const data = snapshot(playing);
    write(data);
    if (force || !playing) bus?.postMessage(data);
  }
  function ungate(final) {
    if (!gate) return;
    const pending = gate;
    gate = null;
    clearTimeout(pending.timer);
    const el = pending.el;
    if (mine && active() && final?.id && final.id === id()) {
      try { el.currentTime = final.ms / 1000; } catch { /* keep prepared position */ }
    }
    el.muted = pending.muted;
    if (mine && active()) publish(true);
    prepared = null;
  }
  function stop() {
    mine = false;
    waiting = null;
    port.stop();
    ungate();
    hidePrompt();
  }
  function receive(data) {
    if (data?.reply === owner && gate && valid(data) && data.owner === gate.from) {
      ungate(data);
      return;
    }
    if (!valid(data) || data.owner === owner || data.reply) return;
    const latest = read();
    if (latest && latest.at >= data.at && (latest.owner !== data.owner || (!latest.playing && data.playing))) return;
    if (data.playing && data.at > lastSeen && waiting?.resume) waiting = null;
    if (data.playing && (mine || active() || port.busy?.())) {
      const final = snapshot(false);
      stop();
      const answer = { ...final, reply: data.owner };
      bus?.postMessage(answer);
      relay(answer);
      return;
    }
    if (!data.playing && !active() && !mine && prepared && data.id === prepared && id() === prepared && data.at > lastSeen) {
      prepare(data, false);
    }
  }
  if (bus) bus.onmessage = e => receive(e.data);
  addEventListener('storage', e => {
    if (e.key === key && e.newValue) {
      try { receive(JSON.parse(e.newValue)); } catch { /* ignore invalid state */ }
    }
  });

  // Listen in capture so lazy players and the browser's own audio controls participate.
  function claim() {
    if (!active()) return;
    const prev = read();
    waiting = null;
    hidePrompt();
    mine = true;
    if (!gate && bus && prev?.playing && prev.owner !== owner && Date.now() - prev.at < 6000) {
      const el = audio();
      gate = { el, from: prev.owner, muted: el.muted, timer: setTimeout(() => ungate(), 1100) };
      el.muted = true;
      const data = snapshot(true);
      write(data);
      bus.postMessage(data);
    } else {
      prepared = null;
      publish(true, true);
    }
  }
  for (const event of ['play', 'pause', 'timeupdate', 'seeked', 'ended', 'error']) {
    document.addEventListener(event, e => {
      if (e.target !== audio()) return;
      if (event === 'seeked' && !active() && id() && !prepared && read()?.owner === owner) {
        write(snapshot(false));
      }
      if (event === 'play') claim();
      else if (event === 'pause' || event === 'ended' || event === 'error') {
        if (!active() && mine) {
          ungate();
          publish(false);
          mine = false;
        }
      } else if (active() && (event === 'seeked' || Date.now() - lastSave > 1000)) publish(true);
    }, true);
  }

  let prompt;
  function hidePrompt() { prompt?.remove(); prompt = null; }
  function resumePrompt(ms) {
    hidePrompt();
    const b = document.createElement('button');
    prompt = b;
    b.type = 'button';
    b.dataset.resonanceResume = '';
    b.textContent = '▷  Resume · ' + Math.floor(ms / 60000) + ':' + String(Math.floor(ms / 1000) % 60).padStart(2, '0');
    Object.assign(b.style, { position:'fixed', bottom:'max(78px,12vh)', left:'50%', transform:'translateX(-50%)',
      zIndex:2147483646, border:'1px solid #e7cb96', background:'#181523', color:'#fff2da', borderRadius:'24px',
      font:'500 15px system-ui', padding:'12px 20px', cursor:'pointer', whiteSpace:'nowrap' });
    b.onclick = () => { hidePrompt(); port.play(); };
    // On the first palace visit the threshold hides all other body children.
    (document.querySelector('.threshold[role=dialog]') || document.body).append(b);
    setTimeout(() => { if (prompt === b) hidePrompt(); }, 15000);
  }
  function refresh() {
    if (!waiting || active() || port.private?.()) return;
    const { data, resume } = waiting;
    if (Date.now() - data.at > (resume ? 60000 : 1800000)) { waiting = null; return; }
    const i = port.ids().findIndex(v => normalize(v) === data.id);
    if (i < 0) return;
    waiting = null;
    lastSeen = data.at;
    prepared = data.id;
    port.select(i, data.ms / 1000);
    if (resume && !audio()?.muted) {
      if (!document.hidden) port.play();
      setTimeout(() => {
        if (prepared === data.id && !active() && id() === data.id) resumePrompt(data.ms);
      }, 450);
    }
  }
  function prepare(data, resume) {
    if (!valid(data) || !data.id || active() || port.private?.()) return;
    waiting = { data, resume };
    refresh();
  }
  function focus() {
    const data = read();
    if (!document.hidden && !active() && data && data.owner !== owner && data.at > lastSeen && !waiting && !prompt)
      prepare(data, false);
  }
  addEventListener('focus', focus);
  document.addEventListener('visibilitychange', focus);
  addEventListener('pageshow', e => { if (e.persisted) arrive(); });
  // WebKit can start the next document before pagehide during a slow load.
  // Save intent early without interrupting playback or prompting on navigation.
  addEventListener('beforeunload', () => {
    if (!mine || !active()) return;
    try { sessionStorage.setItem(sessionKey, JSON.stringify(snapshot(true))); } catch {}
  });
  addEventListener('pagehide', () => {
    if (!mine && !active()) {
      if (port.busy?.()) stop();
      return;
    }
    const data = snapshot(active());
    publish(false);
    try { sessionStorage.setItem(sessionKey, JSON.stringify(data)); } catch { /* optional */ }
    stop();
  });

  // A transfer lives only in the URL fragment and is consumed before normal route handling.
  function arrive() {
    const m = location.hash.match(/^#rs1=([a-f0-9]{64})[.](\d{1,8})[.]([01])[.](\d{13})$/);
    const departed = read(true), latest = read();
    if (m) {
      try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
      const data = { id:m[1], ms:Number(m[2]), playing:m[3]==='1', at:Number(m[4]), owner:'link' };
      if (valid(data) && Math.abs(Date.now() - data.at) < 60000) {
        prepare(data, data.playing);
        return;
      }
    }
    if (departed && (departed.site !== port.site || port.reload) && Date.now()-departed.at < 30000 &&
        (!latest || departed.owner === latest.owner)) {
      prepare(departed, departed.playing);
    } else if (latest && latest.owner !== owner && latest.site !== port.site) prepare(latest, false);
  }
  function send(url) {
    const state = snapshot(active());
    if (!state.id || !valid(state)) return url;
    const other = read();
    if (other?.playing && other.owner !== owner && !active() && Date.now()-other.at<6000)
      return url;
    publish(false);
    stop();
    return url + '#rs1=' + state.id + '.' + state.ms + '.' + Number(state.playing) + '.' + state.at;
  }
  const menu = document.createElement('select');
  menu.dataset.resonanceTravel = '';
  menu.setAttribute('aria-label','Continue listening on another site');
  menu.title = 'Continue listening on another site';
  menu.add(new Option('Continue on…', ''));
  for (const [name, [title]] of Object.entries(sites))
    if (name !== port.site) menu.add(new Option(title, name));
  Object.assign(menu.style, { display:'block', maxWidth:'100%', width:'auto', minHeight:'36px', margin:'10px 0',
    font:'500 14px system-ui', padding:'6px 10px', color:'#f9ecda', backgroundColor:'#1b1726',
    border:'1px solid #aa97b477', borderRadius:'16px', cursor:'pointer', colorScheme:'dark' });
  menu.onchange = () => {
    const dest = sites[menu.value];
    menu.selectedIndex = 0;
    if (dest) location.assign(send(dest[1]));
  };
  port.mount(menu);
  const cancelPending = () => { waiting = null; prepared = null; hidePrompt(); };
  for (const control of port.controls || []) {
    control?.addEventListener('change', cancelPending);
  }
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href]');
    if (!a || a.hasAttribute('download') || a.hash || !active()) return;
    if (!Object.entries(sites).some(([name, [, url]]) => name !== port.site && url === a.href)) return;
    const original = a.getAttribute('href');
    a.href = send(a.href);
    setTimeout(() => a.setAttribute('href', original), 0);
  });
  // The optional browser companion connects tabs opened independently on different origins.
  // Incoming messages may prepare a recording or relinquish ownership, never start audio.
  document.addEventListener(key + '.in', event => {
    let data;
    try { data = JSON.parse(event.detail); } catch { return; }
    if (!valid(data) || data.owner === owner) return;
    if (!data.reply && (!remote || data.at >= remote.at)) remote = data;
    receive(data);
    if (!data.reply && !active() && !waiting && data.at > lastSeen && read()?.owner === data.owner &&
        (lastSeen === 0 || (prepared && !prompt && data.id !== prepared && id() === prepared)))
      prepare(data, false);
  });
  arrive();
  document.dispatchEvent(new Event(key + '.hello'));
  return { refresh };
}
