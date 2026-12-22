// One instant, three places. Device time; no network, account or location permission.
const formats = new Map();
function formatter(zone) {
  if (!formats.has(zone)) formats.set(zone, {
    time: new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }),
    date: new Intl.DateTimeFormat('en-GB', { timeZone: zone, day: '2-digit', month: 'short', year: 'numeric' }),
  });
  return formats.get(zone);
}
const offsetFormats=new Map();
// ICU versions may spell zero as GMT or GMT+00:00. Keep an identical display.
export function normalizeUtcOffset(value) {
  const offset=value?.replace(/^GMT/,'UTC').replace('−','-');
  return /^UTC[+-]00:00$/.test(offset) ? 'UTC' : offset||'—';
}
function utcOffset(now,zone){
  if(!offsetFormats.has(zone)){
    try{offsetFormats.set(zone,new Intl.DateTimeFormat('en-GB',{timeZone:zone,timeZoneName:'longOffset'}));}
    catch{offsetFormats.set(zone,null);}
  }
  const value=offsetFormats.get(zone)?.formatToParts(now).find(part=>part.type==='timeZoneName')?.value;
  return normalizeUtcOffset(value);
}
export function clockReadings(now, localZone = 'UTC', withOffsets=false) {
  return [['Your time', localZone], ['Lagos', 'Africa/Lagos'], ['UTC', 'UTC']].map(([label, zone]) => {
    const format = formatter(zone);
    return { label, zone, time: format.time.format(now), date: format.date.format(now), iso: now.toISOString(), ...(withOffsets?{offset:utcOffset(now,zone)}:{}) };
  });
}
export function nenoclock({ compact = false, interior = false } = {}) {
  return `<section class="nenoclock${compact ? ' nenoclock-compact' : ''}${interior?' nenoclock-interior':''}" data-nenoclock aria-label="NENOCLOCK world clock" lang="en" translate="no">
    <div class="nenoclock-heading"><span class="nenoclock-name"><i aria-hidden="true">◉</i> NENOCLOCK</span><span>ONE WORLD. THIS MOMENT.</span></div>
    <div class="nenoclock-zones" role="timer" aria-live="off">${['Your time', 'Lagos', 'UTC'].map((label, i) => `<div class="nenoclock-zone" data-clock-zone="${i}"><span class="nenoclock-place">${label}</span><time>—:—:—</time><span class="nenoclock-date"></span>${interior?'<span class="nenoclock-offset" data-clock-offset></span>':''}</div>`).join('')}</div>
    <p class="nenoclock-note">Across the digital ocean.<span title="Times follow your device clock">Device time · 24-hour</span></p>
  </section>`;
}
// Carry the visitor's choice between rooms for this visit only.
let interiorZone = 0;
const zoneLabels = ['Local', 'Lagos', 'UTC'];

export function mountNenoclock(root) {
  if (!root) return { destroy() {} };
  const lifetime = new AbortController();
  const ahead = root.closest('.inner-time')?.querySelector('[data-ahead]');
  const cells = [...root.querySelectorAll('[data-clock-zone]')];
  const mirrors = [...(root.closest('.author-neon')?.querySelectorAll('[data-clock-mirror]') || [])];
  const dial = root.closest('main')?.querySelector('.guide-clock');
  const moon = dial?.closest('main')?.querySelector('.moon-body');
  if (dial) {
    const display = dial.querySelector('time');
    mirrors.push(display);
    const selectZone = () => {
      display.dataset.clockMirror = String(interiorZone);
      dial.querySelector('span').textContent = zoneLabels[interiorZone];
      dial.title = 'NENOCLOCK · Show ' + zoneLabels[(interiorZone + 1) % zoneLabels.length] + ' time';
      dial.setAttribute('aria-description', dial.title);
    };
    selectZone();
    dial.addEventListener('click', () => {
      interiorZone = (interiorZone + 1) % zoneLabels.length;
      selectZone();
      paint();
    }, { signal: lifetime.signal });
  }
  let timer, visible = false, disposed = false;
  const offsets=cells.map(cell=>cell.querySelector('[data-clock-offset]'));
  const hasOffsets=offsets.some(Boolean);
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  function paint() {
    // Interior reads the current device zone; home clock keeps its established markup and behavior.
    const now = new Date();
    moon?.style.setProperty('--moon-second', now.getSeconds() * 6 + 'deg');
    const local = dial || hasOffsets ? (Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC') : zone;
    const readings = clockReadings(now, local, hasOffsets);
    if (ahead) ahead.textContent = formatter(local).time.format(now.getTime() + 10_000);
    cells.forEach((cell, i) => {
      const reading = readings[i];
      const time = cell.querySelector('time');
      time.textContent = reading.time; time.dateTime = reading.iso;
      cell.querySelector('.nenoclock-date').textContent = reading.date;
      cell.title = reading.zone;
      if(offsets[i]&&offsets[i].textContent!==reading.offset)offsets[i].textContent=reading.offset;
    });
    for(const time of mirrors){
      const reading=readings[Number(time.dataset.clockMirror)];if(!reading)continue;
      time.textContent=reading.time;time.dateTime=reading.iso;time.title=`${reading.label} · ${reading.zone}`;
    }
  }
  function sync() {
    clearTimeout(timer);
    if (disposed || document.hidden || !visible) return;
    paint();
    // Resample wall time on each tick so sleeping tabs and clock corrections cannot drift.
    timer = setTimeout(sync, 1000 - Date.now() % 1000 + 10);
  }
  // One timer serves the full clock and its compact mobile reading. Observer
  // callbacks can contain only changed entries, so retain each target's state.
  const targets=new Map([root,...mirrors,...(moon ? [moon] : [])].map(target=>[target,false]));
  if (ahead) targets.set(ahead, false);
  const observer = new IntersectionObserver(entries => {
    for(const entry of entries)targets.set(entry.target,entry.isIntersecting);
    visible=[...targets.values()].some(Boolean);sync();
  });
  paint();for(const target of targets.keys())observer.observe(target);
  document.addEventListener('visibilitychange', sync, { signal: lifetime.signal });
  return { destroy() { disposed = true; clearTimeout(timer); observer.disconnect(); lifetime.abort(); } };
}
