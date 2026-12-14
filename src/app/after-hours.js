// An original editorial route list, not new CANON or a generated playlist.
// Every myth destination resolves from the same filtered view as the palace.
import { esc } from './constellation.js';
import { expansions } from './expansions.js';

export function afterHours(visible) {
  if (!visible.layers.has('myth')) return '';
  const rooms = [
    { id: 'motif-stillpoint-dojo', title: 'Stillpoint Dojo', cue: 'Find your feet', line: 'Three vows. One earned release. Room to laugh.' },
    { id: 'motif-council-threshold', title: 'The Council', cue: 'A little friction', line: 'Bring a thought. See what survives.' },
    { id: 'motif-nirvana', title: 'CyberWakanda Dojo', cue: 'Leave it on the table', line: 'Water, witness, passage. Choose what you carry.' },
  ].filter(room => visible.nodes.some(n => n.id === room.id));
  if (!rooms.length) return '';
  const links = rooms.map(room => ({ ...room, href: `#/node/${room.id}` }));
  links.push({ title: 'Ariela', cue: 'Room for what’s next', line: 'An open room for art. Still waiting for its first work.', href: '#/realm/ariela' });
  return `<section class="after-hours" aria-labelledby="after-hours-title" lang="en" translate="no">
    <div class="after-hours-intro"><p class="after-hours-label">AFTER HOURS / AN EDITORIAL INVITATION †</p><h2 id="after-hours-title">Stay <em>a little.</em></h2><p>A council to argue with.<br>A room to set something down.</p><span class="after-hours-seal" lang="zh-Hant">不二 <small lang="en">NOT TWO.</small></span></div>
    <nav class="after-hours-list" aria-label="After hours rooms">${links.map((room,i)=>`<a href="${room.href}"><span class="after-hours-number">0${i+1}</span><span><small>${esc(room.cue)}</small><strong>${esc(room.title)}</strong><span class="after-hours-description">${esc(room.line)}</span></span><span class="after-hours-arrow" aria-hidden="true">↗</span></a>`).join('')}</nav>
  </section>`;
}

// Two editorial doors near the cosmos entrance; the records keep their own status.
export function nightDoors(visible) {
  if(!visible.layers.has('myth')||!visible.nodes.some(n=>n.id==='motif-stillpoint-dojo'&&n.kind==='motif'))return '';
  const city=expansions.find(x=>x.numeral==='XI')?.play;
  return `<nav class="night-doors" aria-label="Playable rooms" lang="en" translate="no">
    <a class="night-door night-roof" href="#/node/motif-stillpoint-dojo"><svg viewBox="0 0 96 64" aria-hidden="true"><ellipse cx="48" cy="45" rx="33" ry="12"/><ellipse cx="48" cy="45" rx="26" ry="8"/><path d="M16 33V16l8-9 8 9v17m28 0V12l7-7 7 7v21M9 54h78M43 24l5-7 5 7-5 7Z"/></svg><span><small>ROOFTOP 01 · ORIGINAL PLAY †</small><strong>Stillpoint Dojo</strong><em>Three vows. One release.</em></span><b aria-hidden="true">↗</b></a>
    ${city?`<a class="night-door night-city" href="${esc(city.href)}"><svg viewBox="0 0 96 64" aria-hidden="true"><path d="M6 55h84M13 54V29h12v25m7 0V19h13v35m7 0V10l8-7 8 7v44m7 0V25h10v29M10 59l74-1M57 15h6m-6 8h6m-6 8h6m-6 8h6"/><ellipse cx="60" cy="16" rx="14" ry="4"/></svg><span><small>EXPANSION XI · ORIGINAL PLAY †</small><strong>ÌLÚ, after dark</strong><em>Take the long way through the city.</em></span><b aria-hidden="true">↗</b></a>`:''}
  </nav>`;
}
