// An original editorial route list, not new CANON or a generated playlist.
// Every myth destination resolves from the same filtered view as the palace.
import { esc } from './constellation.js';

export function afterHours(visible) {
  if (!visible.layers.has('myth')) return '';
  const rooms = [
    { id: 'motif-stillpoint-dojo', title: 'Stillpoint Dojo', cue: 'Find your feet', line: 'A rooftop, three vows, and room to laugh.' },
    { id: 'motif-council-threshold', title: 'The Council', cue: 'A little friction', line: 'Bring a thought. See what survives.' },
    { id: 'motif-nirvana', title: 'Nirvana', cue: 'Leave it on the table', line: 'Three objects. Nine choices. No perfect answer.' },
  ].filter(room => visible.nodes.some(n => n.id === room.id));
  if (!rooms.length) return '';
  const links = rooms.map(room => ({ ...room, href: `#/node/${room.id}` }));
  links.push({ title: 'Ariela', cue: 'Room for what’s next', line: 'An open room for art. Still waiting for its first work.', href: '#/realm/ariela' });
  return `<section class="after-hours" aria-labelledby="after-hours-title" lang="en" translate="no">
    <div class="after-hours-intro"><p class="after-hours-label">AFTER HOURS / AN EDITORIAL INVITATION †</p><h2 id="after-hours-title">Stay <em>a little.</em></h2><p>A council to argue with.<br>A room to set something down.</p><span class="after-hours-seal" lang="zh-Hant">不二 <small lang="en">NOT TWO.</small></span></div>
    <nav class="after-hours-list" aria-label="After hours rooms">${links.map((room,i)=>`<a href="${room.href}"><span class="after-hours-number">0${i+1}</span><span><small>${esc(room.cue)}</small><strong>${esc(room.title)}</strong><span class="after-hours-description">${esc(room.line)}</span></span><span class="after-hours-arrow" aria-hidden="true">↗</span></a>`).join('')}</nav>
  </section>`;
}
