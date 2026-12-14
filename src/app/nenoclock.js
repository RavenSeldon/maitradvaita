// One instant, three places. Device time; no network, account or location permission.
const formats = new Map();
function formatter(zone) {
  if (!formats.has(zone)) formats.set(zone, {
    time: new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }),
    date: new Intl.DateTimeFormat('en-GB', { timeZone: zone, day: '2-digit', month: 'short', year: 'numeric' }),
  });
  return formats.get(zone);
}
export function clockReadings(now, localZone = 'UTC') {
  return [['Your time', localZone], ['Lagos', 'Africa/Lagos'], ['UTC', 'UTC']].map(([label, zone]) => {
    const format = formatter(zone);
    return { label, zone, time: format.time.format(now), date: format.date.format(now), iso: now.toISOString() };
  });
}
export function nenoclock({ compact = false } = {}) {
  return `<section class="nenoclock${compact ? ' nenoclock-compact' : ''}" data-nenoclock aria-label="NENOCLOCK world clock" lang="en" translate="no">
    <div class="nenoclock-heading"><span class="nenoclock-name"><i aria-hidden="true">◉</i> NENOCLOCK</span><span>ONE WORLD. THIS MOMENT.</span></div>
    <div class="nenoclock-zones" role="timer" aria-live="off">${['Your time', 'Lagos', 'UTC'].map((label, i) => `<div class="nenoclock-zone" data-clock-zone="${i}"><span class="nenoclock-place">${label}</span><time>—:—:—</time><span class="nenoclock-date"></span></div>`).join('')}</div>
    <p class="nenoclock-note">Across the digital ocean.<span title="Times follow your device clock">Device time · 24-hour</span></p>
  </section>`;
}
export function mountNenoclock(root) {
  if (!root) return { destroy() {} };
  const lifetime = new AbortController();
  const cells = [...root.querySelectorAll('[data-clock-zone]')];
  let timer, visible = false, disposed = false;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  function paint() {
    clockReadings(new Date(), zone).forEach((reading, i) => {
      const time = cells[i].querySelector('time');
      time.textContent = reading.time; time.dateTime = reading.iso;
      cells[i].querySelector('.nenoclock-date').textContent = reading.date;
      cells[i].title = reading.zone;
    });
  }
  function sync() {
    clearTimeout(timer);
    if (disposed || document.hidden || !visible) return;
    paint();
    // Resample wall time on each tick so sleeping tabs and clock corrections cannot drift.
    timer = setTimeout(sync, 1000 - Date.now() % 1000 + 10);
  }
  const observer = new IntersectionObserver(entries => {
    visible = entries.some(entry => entry.isIntersecting); sync();
  });
  paint(); observer.observe(root);
  document.addEventListener('visibilitychange', sync, { signal: lifetime.signal });
  return { destroy() { disposed = true; clearTimeout(timer); observer.disconnect(); lifetime.abort(); } };
}
