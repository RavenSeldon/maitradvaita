// The expansions: authored spaces beyond the seven realms, numbered by the author.
// X · CYBERHALLA gathers what already exists on the myth plane. XI holds ÌLÚ, the city under the palace: a playable
// slice of an original neon crime-world (Baracus, 2026-12-10 †; working title, the author names the game).
import { esc } from './constellation.js';

export const expansions = Object.freeze([
  { numeral: 'X', id: 'nirvana', title: 'CYBERHALLA', subtitle: '0 SAMSARA · VALHALLA', color: '#f3d58a', symbol: '☸',
    description: 'The tenth expansion. A room after hours, a council at a door, and Mañjuśrī’s blade on the myth plane. Play rewards; it never obliges.',
    rooms: ['motif-council-threshold', 'motif-manjushri', 'motif-nirvana'] },
  { numeral: 'XI', id: 'blank-space', title: 'ÌLÚ', subtitle: 'The city under the palace', color: '#e9b9ce', symbol: '✦',
    description: 'A free, original neon crime-world, its own world and legally its own. First playable slice: walk the Long Street, ask a driver nicely for their ride, hold the thirteen threads, outrun the Wardens or stand still until the wheel forgets you, and climb to the Stillpoint Dojo roof. Phone or keyboard.',
    nickname: 'Working title. The working nickname was GTA2077; the finished game will carry a name the author gives it.',
    play: { href: './xi/', label: 'Walk into the city' },
    also: { href: './xi/3d/', label: 'Run the rooftops · Persephone' },
    score: { href: './xi/measure/?from=palace', label: 'Play A Measure Between Us' },
    rooms: [] },
]);

function playDoor(expansion, door) {
  return '<a class="expansion-play" href="' + esc(door.href) + '"><span aria-hidden="true">' + esc(expansion.symbol) + '</span><strong>' + esc(door.label) + '</strong><span aria-hidden="true">↗</span></a>';
}

export function expansionsPage(visible, { href, title }) {
  const room = id => visible.nodes.find(n => n.id === id);
  return `<section class="page realm-page expansions-page"><a class="breadcrumb" href="#/">The cosmos <span>/</span> The expansions</a><div class="page-heading"><p class="eyebrow">BEYOND THE SEVEN REALMS</p><h1>The expansions.<br><em>Room left to grow.</em></h1><p>Spaces the author added after the realms. They live on the myth plane and assert nothing.</p></div>${expansions.map(x => {
    const rooms = x.rooms.map(room).filter(Boolean);
    const body = x.rooms.length
      ? (rooms.length ? `<div class="realm-system-list">${rooms.map(n => `<a class="realm-system-entry" href="${href(n.id)}"><span aria-hidden="true">${esc(x.symbol)}</span><span><strong>${esc(title(n))}</strong><small>${esc(n.summary || '')}</small></span><span aria-hidden="true">↗</span></a>`).join('')}</div>`
        : '<div class="empty"><h2>Out of sight.</h2><p>Turn on the Myth layer to enter.</p></div>')
      : x.play ? (visible.layers.has('myth')
        ? [x.play, x.also, x.score].filter(Boolean).map(door => playDoor(x, door)).join('')
        : '<div class="empty"><h2>Out of sight.</h2><p>Turn on the Myth layer to enter.</p></div>')
      : '<div class="expansion-blank" role="img" aria-label="An empty, reserved space"><span>XI</span></div>';
    return `<article class="expansion" id="expansion-${esc(x.id)}" style="--realm:${x.color}"><div class="realm-heading"><div><p class="eyebrow">EXPANSION ${esc(x.numeral)}</p><h2>${esc(x.title)} <em>${esc(x.subtitle)}</em></h2><p>${esc(x.description)}</p>${x.nickname ? `<p class="expansion-nickname">${esc(x.nickname)}</p>` : ''}</div></div>${body}</article>`;
  }).join('')}</section>`;
}
