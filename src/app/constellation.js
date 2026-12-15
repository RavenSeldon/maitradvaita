import { recordHref } from '../core/room-routes.js';
import { constellationLayout, foldSystem } from './atlas-model.js';
import { projectSigil, projectPort, projectSigils } from './project-sigils.js';
const hasSigil = id => Object.hasOwn(projectSigils, id);

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const recordName = n => n.id === 'maitradvaita' ? 'The mind palace' : n.title;
export const recordLink = recordHref;
const familyClass = family => ({ CONTAINS: 'contains', DOCUMENTARY: 'documented', METHODOLOGICAL: 'method', STRUCTURAL_ANALOGY: 'analogy', CONTRAST: 'contrast', ORIGINAL_INTERPRETATION: 'interpretation', MOTIF: 'motif' }[family] || 'documented');
function lines(text, width = 25) {
  // A word longer than the line is clipped, so no label outgrows its room.
  const words = text.split(/\s+/).map(w => w.length > width ? w.slice(0, width - 1) + '…' : w), out = [''];
  for (const word of words) {
    if ((out.at(-1) + ' ' + word).trim().length > width && out.at(-1)) out.push(word);
    else out[out.length - 1] = `${out.at(-1)} ${word}`.trim();
  }
  return out.slice(0, 2).map((line, i) => i === 1 && out.length > 2 && !line.endsWith('…') ? (line.length >= width ? line.slice(0, width - 1) : line) + '…' : line);
}
export function constellationSVG(full, { selected = null, miniature = false } = {}) {
  if (!full?.root) return '';
  const system = foldSystem(full, selected);
  return constellationFigure(system, constellationLayout(system), { selected, miniature });
}

// The renderer every point-and-link diagram shares. A caller supplies its own
// system ({root, nodes, edges}) and positions ({x, y, w, eyebrow?, href?, aria?, mark?}); the
// sigil, branch stems, edge filaments, labels and directed packets come from here.
// One stage and one rhythm for every map: breathing room is a rule, not a fix.
// Labels keep BREATH units from one another, from other stars and from branches
// they do not belong to; constellation.test.js holds every map in the palace to it.
export const STAGE = Object.freeze({ width: 760, height: 520 });
export const BREATH = Object.freeze({ label: 14, star: 16, branch: 4, line: 17, char: 6.8, rootChar: 9.2, eyebrowChar: 8.4 });

let figures = 0;
const cubic = (p0, p1, p2, p3) => [p0, p1, p2, p3];
const quad = (a, c, b) => cubic(a, { x: a.x + 2 / 3 * (c.x - a.x), y: a.y + 2 / 3 * (c.y - a.y) }, { x: b.x + 2 / 3 * (c.x - b.x), y: b.y + 2 / 3 * (c.y - b.y) }, b);
const pathOf = ([p0, p1, p2, p3]) => `M${p0.x},${p0.y} C${Math.round(p1.x)},${Math.round(p1.y)} ${Math.round(p2.x)},${Math.round(p2.y)} ${p3.x},${p3.y}`;
export const sampleCurve = ([p0, p1, p2, p3], n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return { x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x, y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y }; });

// Where everything sits: edge curves, label boxes and sigil ports. The renderer
// draws from this, and the tests measure it, so the two can never disagree.
export function constellationGeometry(system, positions) {
  const ports = [];
  // Two edges running both ways between one pair bow to opposite sides.
  const pair = r => [r.from, r.to].sort().join('|');
  const pairs = new Map(); for (const r of system.edges) pairs.set(pair(r), (pairs.get(pair(r)) || new Set()).add(r.from));
  const edges = system.edges.filter(r => positions.get(r.from) && positions.get(r.to)).map(r => {
    const a = positions.get(r.from), b = positions.get(r.to);
    const fromRoot = r.from === system.root.id, toRoot = r.to === system.root.id;
    const start = fromRoot ? projectPort(r.from, a, b) : a;
    const end = toRoot ? projectPort(r.to, b, a) : b;
    if (start.index !== undefined) ports.push(start.index);
    if (end.index !== undefined) ports.push(end.index);
    // Each recorded edge remains separate and keeps its direction/type. A short
    // upward stem makes the root drawing part of its tree, with no invented links.
    let curve;
    if (start.index !== undefined) curve = cubic(start, { x: start.x, y: start.y - 38 }, { x: end.x, y: end.y + 24 }, end);
    else if (end.index !== undefined) curve = cubic(start, { x: start.x, y: start.y + 24 }, { x: end.x, y: end.y - 38 }, end);
    // Any root, sigil or not, grows its tree from a trunk: branches leave it upward.
    else if ((fromRoot && b.y < a.y - 40) || (toRoot && a.y < b.y - 40)) {
      const [lo, hi] = fromRoot ? [a, b] : [b, a], c = cubic(lo, { x: lo.x, y: lo.y - 46 }, { x: hi.x, y: hi.y + 30 }, hi);
      curve = fromRoot ? c : [c[3], c[2], c[1], c[0]];
    } else if (pairs.get(pair(r)).size > 1) {
      const side = r.from === pair(r).split('|')[0] ? 1 : -1, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      curve = quad(a, { x: (a.x + b.x) / 2 - dy / len * 30 * side, y: (a.y + b.y) / 2 + dx / len * 30 * side }, b);
    } else curve = quad(a, { x: (a.x + b.x) / 2 + (r.family === 'CONTAINS' ? 0 : 22), y: (a.y + b.y) / 2 }, b);
    return { r, curve, d: pathOf(curve) };
  });
  const labels = [];
  for (const n of system.nodes) {
    const p = positions.get(n.id); if (!p) continue;
    const root = n.id === system.root.id, sigil = root && hasSigil(n.id);
    const text = lines(recordName(n), p.w), char = root ? BREATH.rootChar : BREATH.char;
    const baseline = p.y + (sigil ? 65 : root ? 55 : 31), width = Math.max(...text.map(t => t.length)) * char;
    labels.push({ id: n.id, text, baseline, box: [p.x - width / 2, baseline - (root ? 17 : 12), p.x + width / 2, baseline + (text.length - 1) * BREATH.line + 4] });
    const folded = !root && system.folded?.get(n.id);
    if (folded) labels.push({ id: n.id, mark: true, box: [p.x + 15, p.y - 8, p.x + 19 + (String(folded).length + 1) * 7, p.y + 6] });
    if (p.eyebrow) { const w = p.eyebrow.length * BREATH.eyebrowChar; labels.push({ id: n.id, eyebrow: true, box: [p.x - w / 2, p.y - 33, p.x + w / 2, p.y - 21] }); }
  }
  return { edges, labels, ports };
}

// The renderer every point-and-link diagram shares. A caller supplies its own
// system ({root, nodes, edges}) and positions ({x, y, w, eyebrow?, href?, aria?, mark?}); the
// sigil, branch stems, edge filaments, labels and directed packets come from here.
export function constellationFigure(system, positions, { selected = null, miniature = false, label = null } = {}) {
  const { edges: curves, labels, ports } = constellationGeometry(system, positions);
  const labelOf = new Map(labels.filter(l => !l.eyebrow && !l.mark).map(l => [l.id, l]));
  // Branches pass behind labels: a soft knockout under each label lets the
  // words breathe without cutting the tree (a cartographer's halo).
  const knockout = miniature ? '' : `knockout-${++figures}`;
  const halo = knockout ? `<defs><filter id="${knockout}-soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3.5"/></filter><mask id="${knockout}" maskUnits="userSpaceOnUse" x="0" y="0" width="${STAGE.width}" height="${STAGE.height}"><rect width="${STAGE.width}" height="${STAGE.height}" fill="#fff"/><g filter="url(#${knockout}-soft)">${labels.map(({ box: [x0, y0, x1, y1] }) => `<rect x="${Math.round(x0 - BREATH.branch)}" y="${Math.round(y0 - BREATH.branch)}" width="${Math.round(x1 - x0 + 2 * BREATH.branch)}" height="${Math.round(y1 - y0 + 2 * BREATH.branch)}" rx="8" fill="#000"/>`).join('')}</g></mask></defs>` : '';
  const edges = curves.map(({ r, d: path }) => `<g class="constellation-edge ${familyClass(r.family)}" data-from="${esc(r.from)}" data-to="${esc(r.to)}"><path class="edge-aura" d="${path}"/><path class="edge-filament" d="${path}"/>${!miniature ? `<path class="edge-bloom" d="${path}"/><path class="edge-signal" pathLength="100" d="${path}"/><path class="edge-head" pathLength="100" d="${path}"/>` : ''}<title>${esc(r.title || `${r.family.toLowerCase().replaceAll('_', ' ')} · ${r.subtype.replaceAll('_', ' ')}`)}</title></g>`).join('');
  const stars = system.nodes.map((n, i) => {
    const p = positions.get(n.id), root = n.id === system.root.id;
    const sigil = root ? projectSigil(n.id, p.x, p.y, ports) : '';
    // The project is the visual anchor. Reserve space for its emblem and label.
    const crown = 38;
    const halo = root ? 25 : 12;
    const body = `<circle class="constellation-hit" cx="${p.x}" cy="${p.y}" r="${sigil ? 60 : 25}"/>${!sigil ? `<circle class="constellation-halo" cx="${p.x}" cy="${p.y}" r="${halo}"/>` : ''}${root && !sigil ? `<path class="constellation-diamond" d="M${p.x},${p.y - crown} ${p.x + crown},${p.y} ${p.x},${p.y + crown} ${p.x - crown},${p.y}Z"/>` : ''}${sigil || `<path class="constellation-flare" d="M${p.x - 18},${p.y}h36 M${p.x},${p.y - 18}v36"/><circle class="constellation-core" cx="${p.x}" cy="${p.y}" r="${root ? 4 : 2.6}"/>`}${!miniature && p.eyebrow ? `<text class="constellation-eyebrow" x="${p.x}" y="${p.y - 24}" text-anchor="middle">${esc(p.eyebrow)}</text>` : ''}${!miniature ? `<text x="${p.x}" y="${labelOf.get(n.id).baseline}" text-anchor="middle">${labelOf.get(n.id).text.map((line, i) => `<tspan x="${p.x}" dy="${i ? 17 : 0}">${esc(line)}</tspan>`).join('')}</text>${system.folded?.get(n.id) && !root ? `<text class="constellation-folded" x="${p.x + 17}" y="${p.y + 4}">+${system.folded.get(n.id)}</text>` : ''}${!root ? `<text class="constellation-mobile-label" x="${p.x}" y="${p.y + 35}" text-anchor="middle">${esc(p.mark || String(i + 1).padStart(2, '0'))}</text>` : ''}` : ''}`;
    return miniature ? `<g>${body}</g>` : `<a class="constellation-node ${root ? 'is-root' : ''} ${n.id === selected ? 'is-selected' : ''}" data-constellation-node="${esc(n.id)}" href="${p.href || recordLink(n.id)}" aria-label="${esc(p.aria || `Read ${recordName(n)}`)}${system.folded?.get(n.id) ? `, which holds ${system.folded.get(n.id)} more records` : ''}">${body}<title>${esc(recordName(n))} · ${esc(n.kind)}</title></a>`;
  }).join('');
  return `<svg class="constellation-svg" viewBox="0 0 ${STAGE.width} ${STAGE.height}" ${miniature ? 'aria-hidden="true"' : `role="group" aria-label="${esc(label || `Records and connections within ${recordName(system.root)}`)}"`}>${halo}<g class="constellation-branches"${knockout ? ` style="mask:url(#${knockout})"` : ''}>${edges}</g>${stars}</svg>`;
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
