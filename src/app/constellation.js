import { constellationLayout, foldSystem } from './atlas-model.js';
import { projectSigil, projectPort } from './project-sigils.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const recordName = n => n.id === 'maitradvaita' ? 'The mind palace' : n.title;
export const recordLink = id => `#/node/${encodeURIComponent(id)}`;
const familyClass = family => ({ CONTAINS: 'contains', DOCUMENTARY: 'documented', METHODOLOGICAL: 'method', STRUCTURAL_ANALOGY: 'analogy', CONTRAST: 'contrast', ORIGINAL_INTERPRETATION: 'interpretation', MOTIF: 'motif' }[family] || 'documented');
const bow = (a, b, side) => {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  return `M${a.x},${a.y} Q${Math.round(mx - dy / len * 30 * side)},${Math.round(my + dx / len * 30 * side)} ${b.x},${b.y}`;
};
function lines(text, width = 25) {
  const words = text.split(/\s+/), out = [''];
  for (const word of words) {
    if ((out.at(-1) + ' ' + word).trim().length > width && out.at(-1)) out.push(word);
    else out[out.length - 1] = `${out.at(-1)} ${word}`.trim();
  }
  return out.slice(0, 2).map((line, i) => line + (i === 1 && out.length > 2 ? '…' : ''));
}
export function constellationSVG(full, { selected = null, miniature = false } = {}) {
  if (!full?.root) return '';
  const system = foldSystem(full, selected);
  return constellationFigure(system, constellationLayout(system), { selected, miniature });
}

// The renderer every point-and-link diagram shares. A caller supplies its own
// system ({root, nodes, edges}) and positions ({x, y, w, eyebrow?, href?, aria?, mark?}); the
// sigil, branch stems, edge filaments, labels and directed packets come from here.
export function constellationFigure(system, positions, { selected = null, miniature = false, label = null } = {}) {
  const ports = [];
  // Two edges running both ways between one pair bow to opposite sides.
  const pair = r => [r.from, r.to].sort().join('|');
  const pairs = new Map(); for (const r of system.edges) pairs.set(pair(r), (pairs.get(pair(r)) || new Set()).add(r.from));
  const edges = system.edges.map(r => {
    const a = positions.get(r.from), b = positions.get(r.to);
    const fromRoot = r.from === system.root.id, toRoot = r.to === system.root.id;
    const start = fromRoot ? projectPort(r.from, a, b) : a;
    const end = toRoot ? projectPort(r.to, b, a) : b;
    if (start.index !== undefined) ports.push(start.index);
    if (end.index !== undefined) ports.push(end.index);
    // Each recorded edge remains separate and keeps its direction/type. A short
    // upward stem makes the root drawing part of its tree, with no invented links.
    const path = start.index !== undefined
      ? `M${start.x},${start.y} C${start.x},${start.y - 38} ${end.x},${end.y + 24} ${end.x},${end.y}`
      : end.index !== undefined
        ? `M${start.x},${start.y} C${start.x},${start.y + 24} ${end.x},${end.y - 38} ${end.x},${end.y}`
        : pairs.get(pair(r)).size > 1 ? bow(a, b, r.from === pair(r).split('|')[0] ? 1 : -1)
          : `M${a.x},${a.y} Q${(a.x + b.x) / 2 + (r.family === 'CONTAINS' ? 0 : 22)},${(a.y + b.y) / 2} ${b.x},${b.y}`;
    return `<g class="constellation-edge ${familyClass(r.family)}" data-from="${esc(r.from)}" data-to="${esc(r.to)}"><path class="edge-aura" d="${path}"/><path class="edge-filament" d="${path}"/>${!miniature ? `<path class="edge-bloom" d="${path}"/><path class="edge-signal" pathLength="100" d="${path}"/><path class="edge-head" pathLength="100" d="${path}"/>` : ''}<title>${esc(r.title || `${r.family.toLowerCase().replaceAll('_', ' ')} · ${r.subtype.replaceAll('_', ' ')}`)}</title></g>`;
  }).join('');
  const stars = system.nodes.map((n, i) => {
    const p = positions.get(n.id), root = n.id === system.root.id;
    const sigil = root ? projectSigil(n.id, p.x, p.y, ports) : '';
    // The project is the visual anchor. Reserve space for its emblem and label.
    const crown = 38;
    const halo = root ? 25 : 12;
    const body = `<circle class="constellation-hit" cx="${p.x}" cy="${p.y}" r="${sigil ? 60 : 25}"/>${!sigil ? `<circle class="constellation-halo" cx="${p.x}" cy="${p.y}" r="${halo}"/>` : ''}${root && !sigil ? `<path class="constellation-diamond" d="M${p.x},${p.y - crown} ${p.x + crown},${p.y} ${p.x},${p.y + crown} ${p.x - crown},${p.y}Z"/>` : ''}${sigil || `<path class="constellation-flare" d="M${p.x - 18},${p.y}h36 M${p.x},${p.y - 18}v36"/><circle class="constellation-core" cx="${p.x}" cy="${p.y}" r="${root ? 4 : 2.6}"/>`}${!miniature && p.eyebrow ? `<text class="constellation-eyebrow" x="${p.x}" y="${p.y - 24}" text-anchor="middle">${esc(p.eyebrow)}</text>` : ''}${!miniature ? `<text x="${p.x}" y="${p.y + (sigil ? 65 : root ? 55 : 31)}" text-anchor="middle">${lines(recordName(n), p.w).map((line, i) => `<tspan x="${p.x}" dy="${i ? 17 : 0}">${esc(line)}</tspan>`).join('')}</text>${system.folded?.get(n.id) && !root ? `<text class="constellation-folded" x="${p.x + 15}" y="${p.y - 12}">+${system.folded.get(n.id)}</text>` : ''}${!root ? `<text class="constellation-mobile-label" x="${p.x}" y="${p.y + 35}" text-anchor="middle">${esc(p.mark || String(i + 1).padStart(2, '0'))}</text>` : ''}` : ''}`;
    return miniature ? `<g>${body}</g>` : `<a class="constellation-node ${root ? 'is-root' : ''} ${n.id === selected ? 'is-selected' : ''}" data-constellation-node="${esc(n.id)}" href="${p.href || recordLink(n.id)}" aria-label="${esc(p.aria || `Read ${recordName(n)}`)}${system.folded?.get(n.id) ? `, which holds ${system.folded.get(n.id)} more records` : ''}">${body}<title>${esc(recordName(n))} · ${esc(n.kind)}</title></a>`;
  }).join('');
  return `<svg class="constellation-svg" viewBox="0 0 760 450" ${miniature ? 'aria-hidden="true"' : `role="group" aria-label="${esc(label || `Records and connections within ${recordName(system.root)}`)}"`}>${edges}${stars}</svg>`;
}

// A short, directed packet on entry/focus; no clock or animation loop at rest.
export function mountConstellation(host) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const lifetime = new AbortController(), animations = new Set();
  let hovered = null, focused = null, active = null, disposed = false;
  const edges = [...host.querySelectorAll('.constellation-edge')];
  const allowed = () => !disposed && !document.body.classList.contains('still') && !reduced.matches;
  const cancel = () => { for (const a of animations) a.cancel(); animations.clear(); };
  function transmit(paths) {
    cancel();
    if (!allowed()) return;
    paths.forEach((edge, i) => {
      for (const [selector, offset] of [['.edge-signal', 0], ['.edge-head', -7]]) {
        const path = edge.querySelector(selector); if (!path) continue;
        const animation = path.animate([
          { strokeDashoffset: String(12 + offset), opacity: 0, offset: 0 },
          { strokeDashoffset: String(1 + offset), opacity: 1, offset: .12 },
          { strokeDashoffset: String(-85 + offset), opacity: 1, offset: .87 },
          { strokeDashoffset: String(-108 + offset), opacity: 0, offset: 1 },
        ], { duration: 1800, delay: i * 65, iterations: 1, easing: 'linear' });
        animations.add(animation);
        animation.finished.then(() => { animations.delete(animation); animation.cancel(); }, () => animations.delete(animation));
      }
    });
  }
  const nodeId = target => target?.closest?.('[data-constellation-node]')?.dataset.constellationNode || null;
  function light() {
    const id = hovered || focused;
    if (id === active) return;
    active = id;
    host.classList.toggle('has-star-focus', !!id);
    edges.forEach(e => e.classList.toggle('is-lit', !!id && [e.dataset.from, e.dataset.to].includes(id)));
    transmit(id ? edges.filter(e => e.classList.contains('is-lit')) : []);
  }
  const on = (target, type, callback) => target.addEventListener(type, callback, { signal: lifetime.signal });
  on(host, 'pointerover', e => { hovered = nodeId(e.target); light(); });
  on(host, 'pointerleave', () => { hovered = null; light(); });
  on(host, 'focusin', e => { focused = nodeId(e.target); light(); });
  on(host, 'focusout', e => { focused = nodeId(e.relatedTarget); light(); });
  on(document, 'palace-still-change', e => { if (e.detail) cancel(); });
  on(reduced, 'change', e => { if (e.matches) cancel(); });
  transmit(edges);
  return { destroy() { disposed = true; cancel(); lifetime.abort(); } };
}
