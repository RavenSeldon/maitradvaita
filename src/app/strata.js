import { recordLink } from './constellation.js';
import { projectDoor } from './project-doors.js';
// The planes view, drawn in the palace's own light: star dust, realm glows, serif names.
// Canvas 2D: slow ambient revolution, on-demand rendering in Still/reduced motion.
import { strataModel, strataFocus, threadHeight } from './strata-model.js';
import { realms, realmFor } from './realms.js';
import { random, gaussian } from './stellar-model.js';
import { loreModel, nextEcho } from './lore-model.js';
import { relationRegister, registerChip, standingNote, REGISTERS } from './register.js';
import { tr } from './i18n.js';
import { chamberOf, roomFor } from './chamber-model.js';
import { chamberLink } from './chamber.js';
let chamberList = [];

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const name = n => n.id === 'maitradvaita' ? 'The mind palace' : n.title;
const link = id => `#/node/${encodeURIComponent(id)}`;
const shared = n => !n.parent && n.kind !== 'work';
const rgb = hex => hex.match(/[a-f\d]{2}/gi).map(n => parseInt(n, 16)).join(',');
const INK = { record: '233,225,208', relation: '158,191,232', interpretation: '183,164,206', myth: '211,151,160', authorship: '216,191,140', containment: '233,225,208' };
// The Systems page's line grammar (atlas.css .constellation-edge), so a link looks
// the same on every diagram. Colour names the kind of claim, and so does the pattern,
// so colour is never the only carrier. Solid = documented, dashed = analogy, dotted = proposed.
const FAMILY = {
  DOCUMENTARY: { c: '198,170,115', dash: [], name: 'documented' },
  METHODOLOGICAL: { c: '136,173,229', dash: [], name: 'shared method' },
  STRUCTURAL_ANALOGY: { c: '172,168,203', dash: [6, 5], name: 'analogy' },
  CONTRAST: { c: '220,157,136', dash: [6, 5], name: 'contrast' },
  ORIGINAL_INTERPRETATION: { c: '210,139,157', dash: [1, 5], name: 'original interpretation' },
  MOTIF: { c: '179,155,219', dash: [6, 5], name: 'motif' },
  CONTRIBUTION: { c: '234,242,255', dash: [], name: 'authorship' },
  CONTAINS: { c: '234,242,255', dash: [], name: 'contains' },
};
const say = s => String(s || '').replaceAll('_', ' ');
const NUMERAL = { record: 'I', relation: 'II', interpretation: 'III', myth: 'IV' };
const SERIF = "Georgia, 'Times New Roman', serif", SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const RIM = 2.85;
const homeCamera = () => ({ yaw: -0.55, pitch: 0.58, zoom: 1 });
let state = homeCamera(), visited = false;

export function strataPage(visible, layers, { sources = [] } = {}) {
  const model = strataModel(visible, realms, layers);
  const byId = new Map(visible.nodes.map(n => [n.id, n]));
  const option = n => `<option value="${esc(n.id)}">${esc(name(n))}</option>`;
  const works = visible.nodes.filter(n => n.kind === 'work');
  const options = works.map(n => `<optgroup label="${esc(name(n))}">${option(n)}${visible.nodes.filter(child => strataFocus(visible, child.id).root?.id === n.id && child.id !== n.id).map(option).join('')}</optgroup>`).join('');
  const other = visible.nodes.filter(n => !works.some(w => strataFocus(visible, n.id).root?.id === w.id));
  const words = model.planes.slice().reverse().map(p => {
    const nodes = p.nodes.map(id => byId.get(id));
    const threads = model.threads.filter(t => p.threads.includes(t.id));
    return `<section style="--ink:rgb(${INK[p.layer]})"><h2><span>${NUMERAL[p.layer]}</span> ${esc(p.label)}</h2>${nodes.length ? `<p>${nodes.map(n => `<a href="${link(n.id)}">${esc(name(n))}</a>`).join('<i> · </i>')}</p>` : ''}${threads.length ? `<ul>${threads.map(t => `<li><a href="${link(t.from)}">${esc(name(byId.get(t.from)))}</a> → <a href="${link(t.to)}">${esc(name(byId.get(t.to)))}</a> <small>${esc(say(t.family).toLowerCase())} · ${esc(say(t.subtype))}</small></li>`).join('')}</ul>` : ''}${!nodes.length && !threads.length ? '<p class="muted">Nothing rests on this plane yet.</p>' : ''}</section>`;
  }).join('') || '<p class="muted">Every layer is hidden. Turn one on under Layers.</p>';
  return `<section class="strata-page" aria-labelledby="strata-title">
    <div class="cosmos-intro"><p class="eyebrow"><span class="tiny-star">✦</span> THE CANON · FOUR PLANES OF ONE RECORD</p><h1 id="strata-title">Every thread rises <em>to where it belongs.</em></h1><p>Works rest on the record. Links, readings and symbols rise to their own light.</p></div>
    <nav class="strata-way" aria-label="Palace scales"><a href="#/">◎ Cosmos</a><span>/</span><a href="#/systems">Systems</a><span>/</span><span aria-current="page">Four planes</span></nav>
    <div class="strata-place-picker"><label for="strata-record">Find your place</label><select id="strata-record" aria-describedby="strata-status"><option value="">The whole palace</option>${options}${other.length ? `<optgroup label="Shared records & contributors">${other.map(option).join('')}</optgroup>` : ''}</select><p id="strata-status" class="strata-status" role="status"></p><nav class="strata-place-actions" aria-label="Selected record actions"></nav></div>
    <div class="strata-observatory">
      <figure class="strata-figure">
        <div class="strata-lenses" role="group" aria-label="Emphasize a plane"><button data-plane="all" aria-pressed="true">All planes</button>${model.planes.map(p => `<button data-plane="${p.layer}" aria-pressed="false" style="--ink:rgb(${INK[p.layer]})"><span>${NUMERAL[p.layer]}</span> ${p.layer}</button>`).join('')}</div>
        <div class="strata-stage"><canvas id="strata-canvas" tabindex="0" aria-label="The four planes. Arrow keys turn and tilt; plus and minus zoom; Home resets. Choose a record in the navigator to follow its threads." aria-describedby="strata-instructions"></canvas><p id="strata-hover" class="strata-hover" role="status"></p></div>
        <div class="strata-controls" role="group" aria-label="View controls"><button data-turn="-1" aria-label="Turn left">⟲</button><button data-turn="0" aria-label="Reset the view">Reset</button><button data-turn="1" aria-label="Turn right">⟳</button><span class="control-divider"></span><button data-zoom="-1" aria-label="Zoom out">−</button><output id="strata-zoom" aria-label="Zoom level">100%</output><button data-zoom="1" aria-label="Zoom in">+</button></div>
        <figcaption>${['DOCUMENTARY', 'METHODOLOGICAL', 'STRUCTURAL_ANALOGY', 'CONTRAST', 'ORIGINAL_INTERPRETATION', 'MOTIF'].map(f => `<span class="dash-${FAMILY[f].dash.length ? (FAMILY[f].dash[0] < 1 ? 'dot' : 'dash') : 'solid'}" style="--ink:rgb(${FAMILY[f].c})">${FAMILY[f].name}</span>`).join('')}<span class="dash-faint" style="--ink:rgb(${FAMILY.CONTRIBUTION.c})">authorship · on the record</span></figcaption>
      </figure>
      <aside class="strata-navigator" aria-label="Thread navigator"><p class="eyebrow">道 · FOLLOW A THREAD</p>${loreModel(visible).motifs.some(m => m.echoes.length) ? '<button type="button" class="strata-wander" data-wander><span aria-hidden="true">✧</span> Wander an echo<small>Follow one piece of lore to the groves it touches</small></button>' : ''}<div id="strata-focus" class="strata-focus"></div></aside>
    </div>
    <p id="strata-instructions" class="strata-note">Height names the kind of claim, never its truth or importance. Choose a plane to bring it into light; the others stay in view. Select a star to follow its threads.</p>
    ${lorePage(visible, sources)}
    <details class="strata-words"><summary>The planes in words</summary>${words}</details><p class="endnote">Positions are editorial. A thread is a recorded relation, not a proof. Authorship stays on the record floor.</p>
  </section>`;
}

function focusContents(visible, id) {
  const n = visible.nodes.find(n => n.id === id);
  if (!n) return `<div class="strata-invitation"><span aria-hidden="true">≣</span><h2>One palace.<br>Many ways through.</h2><p>Choose a work or a star. Its system stays in view while you follow the connections.</p><div class="strata-starts">${['sidus', 'schrodingers-civilization', 'rushi'].map(id => visible.nodes.find(n => n.id === id)).filter(Boolean).map(n => `<button data-focus="${esc(n.id)}">${esc(name(n))}<span aria-hidden="true">↗</span></button>`).join('')}</div><a class="strata-ariela" href="#/realm/ariela">❋ Ariela · the open art room</a></div>`;
  const context = strataFocus(visible, id), byId = new Map(visible.nodes.map(n => [n.id, n]));
  const realm = realmFor(context.root.id);
  const endpoint = id => `<button data-focus="${esc(id)}" ${id === n.id ? 'aria-current="true"' : ''}>${esc(name(byId.get(id)))}</button>`;
  const threads = items => items.map(r => `<li data-thread="${esc(r.id)}" style="--ink:rgb(${FAMILY[r.family].c})"><p class="thread-kind">${REGISTERS[relationRegister(r)]?.glyph || ''} ${esc(FAMILY[r.family].name)} · ${esc(say(r.subtype))}</p><div class="thread-endpoints">${endpoint(r.from)}<span aria-label="to">→</span>${endpoint(r.to)}</div>${r.caveat ? `<details><summary>Read the caveat</summary><p>${esc(r.caveat)}</p></details>` : ''}</li>`).join('');
  const members = visible.nodes.filter(n => context.members.has(n.id));
  return `<div class="strata-selection"><p class="eyebrow">${n.kind === 'motif' ? 'IV · MYTH · A PIECE OF LORE' : shared(n) ? (n.kind === 'contributor' ? 'CONTRIBUTOR' : 'SHARED ACROSS WORKS') : esc(realm.title.toUpperCase())} · ${esc(n.kind)}</p><h2>${n.glyph ? `<span class="lore-glyph" lang="zh-Hant" title="${esc(n.glyph.gloss)}">${esc(n.glyph.text)}</span>` : ''}${esc(name(n))}</h2>${n.summary ? `<p>${esc(n.summary)}</p>` : ''}${n.kind === 'motif' ? `${verse(n)}<p class="lore-standing">${registerChip('imagined')}${standingNote(n, byId)}</p>` : ''}${projectDoor({ nodes: [...byId.values()] }, n.id, { compact: true })}<a class="strata-enter" href="${link(n.id)}">Enter the record <span aria-hidden="true">↗</span></a>${chamberDoor(visible, n.id)}<button class="strata-clear" data-focus="">Show the whole palace</button></div>
    ${members.length > 1 ? `<section class="strata-members"><h3>Within ${esc(name(context.root))}</h3>${members.map(n => endpoint(n.id)).join('')}</section>` : ''}
    <section class="strata-connections"><h3>Threads of ${context.root.kind === 'work' ? 'this system' : 'this record'} <span>${context.relations.length}</span></h3><ul>${threads(context.relations) || '<li class="context-empty">No semantic connections recorded in the visible layers.</li>'}</ul></section>
    ${context.contributions.length ? `<details class="strata-credits"><summary>Authorship & contributions · ${context.contributions.length}</summary><ul>${threads(context.contributions)}</ul></details>` : ''}`;
}

// A record inside a deep chamber offers the way into its room.
function chamberDoor(visible, id) {
  const deep = chamberOf(visible, chamberList, id);
  if (!deep) return '';
  const room = roomFor(visible, deep, id);
  return `<a class="strata-enter strata-chamber" href="${chamberLink(deep.work, room?.id)}">Walk the chamber${room ? ` · ${esc(room.label)}` : ''} <span aria-hidden="true">⟶</span></a>`;
}

const verse = n => Array.isArray(n.lore) && n.lore.length ? `<div class="lore-verse">${n.lore.map(line => `<p>${esc(line)}</p>`).join('')}</div>` : '';

// The upper planes, read aloud: III readings (inferred, caveated) and IV lore
// (imagined). Everything comes from the active view through loreModel().
function lorePage(visible, sources) {
  const { readings, motifs } = loreModel(visible);
  if (!readings.length && !motifs.length) return '';
  const byId = new Map(visible.nodes.map(n => [n.id, n])), source = new Map(sources.map(x => [x.key, x]));
  const to = id => `<button type="button" data-focus="${esc(id)}">${esc(name(byId.get(id)))}</button>`;
  const cite = e => { const x = source.get(e.source); return x?.url && /^https?:\/\//.test(x.url) ? `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)} ↗</a>` : esc(x?.title || e.source); };
  const reading = r => `<li style="--ink:rgb(${FAMILY[r.family].c})"><p class="thread-kind">${registerChip(relationRegister(r))} <span>${esc(FAMILY[r.family].name)} · ${esc(say(r.subtype))}</span></p><p class="thread-endpoints">${to(r.from)}<span aria-label="to">→</span>${to(r.to)}</p><p class="lore-note">${esc(r.note)}</p><p class="lore-caveat"><span>Caveat</span> ${esc(r.caveat)}</p>${standingNote(r, byId)}</li>`;
  const card = ({ node: n, echoes }) => `<article class="lore-card" id="lore-${esc(n.id)}">${n.glyph ? `<span class="lore-glyph" lang="zh-Hant" title="${esc(n.glyph.gloss)}">${esc(n.glyph.text)}</span><span class="lore-gloss">${esc(n.glyph.gloss)}</span>` : ''}<h4>${esc(name(n))}</h4>${n.summary ? `<p class="lore-summary">${esc(n.summary)}</p>` : ''}${verse(n)}${n.epigraph ? `<blockquote>“${esc(n.epigraph.text)}”<cite>${cite(n.epigraph)} · ${esc(n.epigraph.locator)}</cite></blockquote>` : ''}${echoes.length ? `<div class="lore-echoes"><span>Echoes in</span>${echoes.map(r => to(r.from === n.id ? r.to : r.from)).join('')}</div><button type="button" class="lore-light" data-focus="${esc(n.id)}" data-light><span aria-hidden="true">✧</span> Light its echoes</button>` : '<p class="lore-note">No echo is visible in the current layers.</p>'}<footer>${registerChip('imagined')}${standingNote(n, byId)}</footer></article>`;
  return `<section class="strata-lore" aria-labelledby="lore-title">
    <header><p class="eyebrow">III · IV · THE UPPER PLANES, READ ALOUD</p><h2 id="lore-title">Where the forest <em>begins to dream.</em></h2><p>Works are groves, records are clearings, shared ideas are paths. Above them, readings compare and lore imagines. A reading is inferred and carries its caveat. Lore asserts nothing about the record. <span class="standing">Author acceptance applies to the English record. Translations have their own review status.</span></p></header>
    <div class="lore-columns">
      ${readings.length ? `<section class="lore-readings" aria-labelledby="lore-readings-title"><h3 id="lore-readings-title"><span>III</span> Readings &amp; analogies <small>${readings.length}</small></h3><ul>${readings.map(reading).join('')}</ul></section>` : ''}
      ${motifs.length ? `<section class="lore-myth" aria-labelledby="lore-myth-title"><h3 id="lore-myth-title"><span>IV</span> Lore of the groves <small>${motifs.length}</small></h3><div class="lore-grove">${motifs.map(card).join('')}</div></section>` : ''}
    </div>
  </section>`;
}

function glow(c, x, y, radius, color, alpha) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, `rgba(${color},${alpha})`); g.addColorStop(.15, `rgba(${color},${alpha * .38})`);
  g.addColorStop(.5, `rgba(${color},${alpha * .07})`); g.addColorStop(1, `rgba(${color},0)`);
  c.fillStyle = g; c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}
function flare(c, x, y, length, color, alpha = .8) {
  c.save(); c.translate(x, y); c.rotate(.13);
  const g = c.createLinearGradient(-length, 0, length, 0);
  g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(.5, `rgba(${color},${alpha})`); g.addColorStop(1, `rgba(${color},0)`);
  c.fillStyle = g; c.fillRect(-length, -.35, length * 2, .7); c.rotate(Math.PI / 2); c.fillRect(-length, -.35, length * 2, .7);
  c.restore();
}

// Deterministic dust for each plane, cached per model. Points live in plane space.
function dust(model, visible, budget) {
  const rand = random(20261206), out = [];
  for (const plane of model.planes) {
    const ink = INK[plane.layer];
    if (plane.layer === 'record') {
      // A faint two-armed disc, then a small cloud in its realm colour around every record.
      for (let i = 0; i < budget * .45; i++) {
        const r = Math.pow(rand(), .6) * RIM, a = Math.floor(rand() * 2) * Math.PI + r * 1.9 + gaussian(rand) * .32;
        out.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: plane.z, c: i % 5 ? '233,225,208' : i % 2 ? '158,191,232' : '220,190,146', a: .1 + rand() * .28 });
      }
      const homes = visible.nodes.filter(n => model.points.get(n.id)?.z === plane.z && n.kind !== 'contributor');
      const per = Math.floor(budget * .3 / Math.max(1, homes.length));
      for (const n of homes) {
        const p = model.points.get(n.id), tint = shared(n) ? '234,242,255' : rgb(realmFor(n.parent || n.id).color), spread = n.kind === 'work' ? .21 : .08;
        for (let i = 0; i < (n.kind === 'work' ? per * 1.6 : per * .5); i++) out.push({ x: p.x + gaussian(rand) * spread, y: p.y + gaussian(rand) * spread, z: plane.z, c: tint, a: .12 + rand() * .4 });
      }
    } else {
      const share = budget * .09;
      for (let i = 0; i < share; i++) {
        const a = rand() * Math.PI * 2, r = RIM * (.97 + gaussian(rand) * .025);
        out.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: plane.z, c: ink, a: .08 + rand() * .3 });
      }
      for (let i = 0; i < share * .6; i++) {
        const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * RIM;
        out.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: plane.z, c: ink, a: .05 + rand() * .14 });
      }
    }
  }
  return out;
}

export function mountStrata(visible, layers, { still = false, go = () => {}, focus: initial = null, chambers = [] } = {}) {
  chamberList = chambers;
  const canvas = document.getElementById('strata-canvas');
  if (!canvas) return;
  const model = strataModel(visible, realms, layers);
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, hover = null, selected = null, projected = [], grains = [];
  let frame = 0, entrance = 0, disposed = false, emphasis = 'all', activeThread = null;
  // A finite pulse of light travelling each focused thread in its recorded direction.
  let pulse = 0, pulseU = null, calm = still;
  const lifetime = new AbortController();
  let orbit = 0, lastOrbit = 0, orbitPhase = 0, inView = false, pointerInside = false, keyboardInside = false;
  const stage = canvas.closest('.strata-stage');
  function stopOrbit() { cancelAnimationFrame(orbit); orbit = 0; lastOrbit = 0; }
  function syncOrbit() {
    stopOrbit();
    if (disposed || calm || document.hidden || !inView || pointerInside || keyboardInside) return;
    const step = now => {
      if (!lastOrbit) lastOrbit = now;
      const elapsed = now - lastOrbit;
      // 24 fps ceiling, elapsed-time speed, no catch-up after a suspended tab.
      if (elapsed >= 1000 / 24) {
        state.yaw = (state.yaw + Math.min(elapsed,100) * Math.PI / 90000) % (Math.PI * 2);
        orbitPhase = (orbitPhase + Math.min(elapsed,100) / 6500) % 1;
        if (!entrance && !pulse) draw();
        lastOrbit = now;
      }
      orbit = requestAnimationFrame(step);
    };
    orbit = requestAnimationFrame(step);
  }
  const lore = loreModel(visible);
  const contexts = new Map(visible.nodes.map(n => [n.id, strataFocus(visible, n.id)]));
  const proj = (p, rise = 1) => {
    const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw), cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    const x = p.x * cy - p.y * sy, y = p.x * sy + p.y * cy, z = p.z * rise * .8;
    const depth = y * cp + z * sp, up = z * cp - y * sp;
    const s = state.zoom * Math.min(W / 6.9, H / 5.7) / (1 + depth * .06);
    return { x: W / 2 + x * s, y: H * .52 - (up - 1.2 * cp) * s * .95, d: depth, s };
  };
  function size() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    grains = dust(model, visible, W < 650 ? 2500 : 6000);
  }
  // A bowed path in the floor, with a bounded rise to its claim's plane.
  // Focusing a work lights its whole system: the work and every record it contains.
  const familyOf = id => contexts.get(id)?.members || new Set();
  function threadPath(t, rise) {
    const a = model.points.get(t.from), b = model.points.get(t.to), lifted = t.kind !== 'authorship' && t.kind !== 'containment';
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, span = Math.hypot(b.x - a.x, b.y - a.y), out = Math.hypot(mx, my) || 1;
    const bow = t.kind === 'containment' ? 0 : t.kind === 'authorship' ? .06 * span : .2 * span;
    const ctrl = { x: mx + mx / out * bow, y: my + my / out * bow, z: lifted ? 2 * t.apex - (a.z + b.z) / 2 : (a.z + b.z) / 2 };
    const pts = [];
    for (let k = 0; k <= 40; k++) {
      const u = k / 40, a0 = (1 - u) ** 2, a1 = 2 * (1 - u) * u, a2 = u * u;
      pts.push(proj({ x: a0 * a.x + a1 * ctrl.x + a2 * b.x, y: a0 * a.y + a1 * ctrl.y + a2 * b.y, z: lifted ? threadHeight(a.z, b.z, t.apex, u) : a0 * a.z + a1 * ctrl.z + a2 * b.z }, rise));
    }
    return pts;
  }
  function stroke(pts) { ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.stroke(); }
  function draw(rise = 1) {
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round'; ctx.setLineDash([]);
    ctx.globalCompositeOperation = 'screen';
    for (const g of grains) {
      ctx.globalAlpha = emphasis === 'all' || model.planes.find(p => p.z === g.z)?.layer === emphasis ? 1 : .2;
      const q = proj(g, rise); ctx.fillStyle = `rgba(${g.c},${g.a})`; ctx.fillRect(q.x, q.y, .9, .9);
    }
    ctx.globalAlpha = 1;
    for (const plane of model.planes) {
      const ink = INK[plane.layer];
      ctx.strokeStyle = `rgba(${ink},${plane.layer === 'record' ? .18 : .13})`; ctx.lineWidth = .6;
      const ring = []; for (let k = 0; k <= 96; k++) { const a = k / 96 * Math.PI * 2; ring.push(proj({ x: Math.cos(a) * RIM, y: Math.sin(a) * RIM, z: plane.z }, rise)); }
      if (plane.layer === emphasis) { ctx.strokeStyle = `rgba(${ink},.55)`; ctx.lineWidth = 1; }
      stroke(ring);
      const tag = ring.reduce((m, q) => q.x < m.x ? q : m);
      ctx.font = `600 ${W < 560 ? 8 : 9.5}px ${SANS}`; ctx.fillStyle = `rgba(${ink},.82)`;
      ctx.letterSpacing = '2.5px';
      const text = W < 560 ? NUMERAL[plane.layer] : `${NUMERAL[plane.layer]} · ${tr(plane.layer).toUpperCase()}`;
      ctx.fillText(text, Math.max(10, tag.x - ctx.measureText(text).width - 14), tag.y + 3);
      ctx.letterSpacing = '0px';
    }
    const focus = selected || hover, family = familyOf(focus);
    const near = t => focus && (family.has(t.from) || family.has(t.to));
    const curveLabels = [], packets = [];
    for (const t of model.threads) {
      if (!model.points.get(t.from) || !model.points.get(t.to)) continue;
      const on = near(t), inspecting = t.id === activeThread;
      if (!focus && (t.kind === 'authorship' || t.kind === 'containment')) continue;
      // Selection removes unrelated routes, leaving their stars as landmarks.
      if (focus && !on) continue;
      const threadPlane = t.kind === 'authorship' || t.kind === 'containment' ? 'record' : t.kind;
      if (emphasis !== 'all' && threadPlane !== emphasis) continue;
      const pts = threadPath(t, rise), f = FAMILY[t.family] || FAMILY.CONTAINS;
      // Quiet at rest; a chosen system carries only its own connections.
      // Lore outnumbers the record's links; at rest it whispers unless its plane is chosen.
      let alpha = t.kind === 'authorship' ? .045 : t.kind === 'containment' ? .07 : t.kind === 'myth' && emphasis !== 'myth' ? .1 : .26;
      if (focus) alpha = t.kind === 'authorship' || t.kind === 'containment' ? .18 : .65;
      if (activeThread) alpha *= inspecting ? 1.4 : .22;
      ctx.lineCap = 'round'; ctx.setLineDash(f.dash);
      if (t.kind !== 'authorship' && t.kind !== 'containment') { ctx.strokeStyle = `rgba(${f.c},${alpha * .16})`; ctx.lineWidth = inspecting ? 5 : 3; stroke(pts); }
      ctx.strokeStyle = `rgba(${f.c},${alpha})`; ctx.lineWidth = inspecting ? 1.4 : on ? 1 : .65; stroke(pts);
      ctx.setLineDash([]);
      if (t.kind === 'authorship' || t.kind === 'containment') continue;
      if (on || (!focus && packets.length < 3)) packets.push({ pts, c: f.c });
      const peak = pts[20];
      if (inspecting) glow(ctx, peak.x, peak.y, 10, f.c, alpha * .35);
      if (inspecting) curveLabels.push({ text: say(t.subtype), q: peak, c: f.c, alpha, on });
    }
    for (const [i, { pts, c }] of packets.entries()) {
      const u = pulseU ?? (!calm && i < 3 ? (orbitPhase + i / 3) % 1 : null);
      if (u === null) continue;
      const q = pts[Math.round(u * (pts.length - 1))], fade = Math.sin(u * Math.PI) * (pulseU === null ? .65 : 1);
      glow(ctx, q.x, q.y, 16, c, .55 * fade); glow(ctx, q.x, q.y, 3.5, '255,248,232', .9 * fade);
    }
    projected = visible.nodes.map(n => ({ n, q: proj(model.points.get(n.id), rise) })).sort((a, b) => b.q.d - a.q.d);
    const litNodes = new Set(family);
    for (const t of model.threads) if (near(t)) { litNodes.add(t.from); litNodes.add(t.to); }
    for (const { n, q } of projected) {
      ctx.globalAlpha = focus && !litNodes.has(n.id) ? .25 : 1;
      const author = n.id === model.author, work = n.kind === 'work', hot = n.id === hover;
      const tint = author || n.kind === 'contributor' ? INK.authorship : n.kind === 'motif' ? INK.myth : shared(n) ? '234,242,255' : rgb(realmFor(n.parent || n.id).color);
      if (n.id === selected) { ctx.strokeStyle = `rgba(${tint},.75)`; ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(q.x, q.y, 15, 0, Math.PI * 2); ctx.stroke(); }
      if (author) { glow(ctx, q.x, q.y, hot ? 54 : 44, tint, .5); flare(ctx, q.x, q.y, hot ? 30 : 24, '255,236,205', .9); glow(ctx, q.x, q.y, 6, '255,240,215', 1); continue; }
      const r = work ? 3.2 : 1.8;
      glow(ctx, q.x, q.y, (work ? 26 : 12) * (hot ? 1.6 : 1), tint, work ? .55 : .4);
      if (n.kind === 'motif' && n.glyph) {
        // A piece of lore is drawn as its character, small, in the myth plane's ink.
        ctx.font = `${hot || n.id === selected ? 17 : 13}px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = `rgba(${tint},.95)`; ctx.fillText(n.glyph.text, q.x, q.y); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        continue;
      }
      ctx.fillStyle = work ? 'rgba(255,240,215,.95)' : `rgba(${tint},.95)`; ctx.beginPath(); ctx.arc(q.x, q.y, r * (hot ? 1.4 : 1), 0, Math.PI * 2); ctx.fill();
      if (work) flare(ctx, q.x, q.y, hot ? 20 : 11, tint, .7);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    // Names: works in serif, the author in spaced capitals; skip a label that would collide.
    const placed = [];
    const label = (text, x, y, font, color, force) => {
      text = tr(text);
      if (x < 0 || x > W || y < 0 || y > H) return;
      ctx.font = font;
      const maxWidth = Math.min(250, W - 28);
      if (ctx.measureText(text).width > maxWidth) {
        while (text.length && ctx.measureText(text + '…').width > maxWidth) text = text.slice(0, -1);
        text += '…';
      }
      const w = ctx.measureText(text).width;
      x = Math.max(w / 2 + 10, Math.min(W - w / 2 - 10, x));
      const box = [x - w / 2 - 6, y - 15, x + w / 2 + 6, y + 6];
      if (!force && placed.some(b => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) return;
      placed.push(box); ctx.shadowColor = '#000'; ctx.shadowBlur = 8; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.fillText(text, x, y); ctx.shadowBlur = 0; ctx.textAlign = 'left';
    };
    const named = projected.slice().reverse().filter(({ n }) => n.id === hover || n.id === selected || (focus && model.threads.some(t => near(t) && (t.from === n.id || t.to === n.id))) || (!focus && n.id === model.author) || (!focus && n.kind === 'work' && W >= 560));
    const first = named.find(({ n }) => n.id === (selected || hover));
    for (const { n, q } of [first, ...named.filter(x => x !== first)].filter(Boolean)) {
      if (n.id === model.author) { ctx.letterSpacing = '3px'; label(name(n).toUpperCase(), q.x, q.y + 24, `600 9px ${SANS}`, 'rgba(228,212,175,.9)', n.id === hover); ctx.letterSpacing = '0px'; continue; }
      const lit = n.id === hover || n.id === selected, full = name(n); label(W < 560 && full.length > 26 && !lit ? full.slice(0, 24) + '…' : full, q.x, q.y - 12, `${lit ? 15 : 13}px ${SERIF}`, lit ? '#fffaf0' : focus ? 'rgba(238,232,219,.7)' : 'rgba(238,232,219,.88)', lit);
    }
    // Connections are named on the curve itself, at its crest, in their own colour.
    for (const l of curveLabels.sort((x, y) => y.on - x.on)) {
      if (!l.on && (W < 560 || (focus && !l.on))) continue;
      ctx.letterSpacing = '.6px';
      label(l.text, l.q.x, l.q.y - 7, `${l.on ? 11 : 10}px ${SANS}`, `rgba(${l.c},${l.on ? 1 : Math.min(.85, l.alpha * 1.4)})`, false);
      ctx.letterSpacing = '0px';
    }
  }
  const canvasStatus = document.getElementById('strata-hover');
  const status = document.getElementById('strata-status');
  const card = document.getElementById('strata-focus');
  const picker = document.getElementById('strata-record');
  const zoomOutput = document.getElementById('strata-zoom');
  function redraw() {
    cancelAnimationFrame(entrance); entrance = 0;
    if (pulse || frame || disposed) return; // A running pulse draws every frame itself.
    frame = requestAnimationFrame(() => { frame = 0; if (!disposed) draw(); });
  }
  function updateZoom() {
    zoomOutput.value = `${Math.round(state.zoom * 100)}%`;
    document.querySelector('[data-zoom="-1"]').disabled = state.zoom <= .75;
    document.querySelector('[data-zoom="1"]').disabled = state.zoom >= 1.75;
  }
  function zoom(delta) { state.zoom = Math.max(.75, Math.min(1.75, Math.round((state.zoom + delta) * 100) / 100)); updateZoom(); redraw(); }
  function reset() { state = homeCamera(); updateZoom(); redraw(); }
  function stopLight() { cancelAnimationFrame(pulse); pulse = 0; pulseU = null; }
  function light() {
    stopLight();
    if (calm || disposed || !selected) return; // Still and reduced motion: the static focus is the whole message.
    cancelAnimationFrame(entrance); entrance = 0; cancelAnimationFrame(frame); frame = 0;
    const start = performance.now();
    const step = now => {
      if (disposed) return;
      const u = Math.min(1, (now - start) / 1400);
      pulseU = u < 1 ? u : null; draw();
      pulse = u < 1 ? requestAnimationFrame(step) : 0;
    };
    pulse = requestAnimationFrame(step);
  }
  function select(n, { route = true } = {}) {
    stopLight();
    selected = n?.id || null; hover = null; activeThread = null;
    if (route) history.replaceState(history.state, '', selected ? `#/strata/${encodeURIComponent(selected)}` : '#/strata');
    if (route) document.dispatchEvent(new Event('palace-plane-changed'));
    picker.value = selected || '';
    document.querySelector('.strata-place-actions').innerHTML = n ? `<a href="${recordLink(n.id)}">Read this record ↗</a>${n.kind !== 'contributor' ? `<a href="#/reading/${encodeURIComponent(n.id)}">Trace connections ↗</a>` : ''}` : '';
    card.innerHTML = focusContents(visible, selected);
    card.style.setProperty('--realm', n && !shared(n) ? realmFor(contexts.get(n.id).root.id).color : '#d8bf8c');
    status.textContent = n ? `${name(n)} selected. ${contexts.get(n.id).relations.length} semantic threads in view.` : `${visible.nodes.length} records · ${visible.relations.length} recorded connections`;
    canvasStatus.textContent = '';
    redraw();
    if (selected && route) light();
  }
  const inspectThread = e => {
    const id = e.target.closest('[data-thread]')?.dataset.thread || null;
    if (activeThread !== id) { activeThread = id; redraw(); }
  };
  card.addEventListener('pointerover', inspectThread);
  card.addEventListener('focusin', inspectThread);
  card.addEventListener('pointerleave', () => { activeThread = null; redraw(); });
  card.addEventListener('focusout', e => { if (!card.contains(e.relatedTarget)) { activeThread = null; redraw(); } });
  picker.addEventListener('change', () => select(visible.nodes.find(n => n.id === picker.value)));
  // Discovery: step through the lore, one echo at a time, in data order.
  const wander = document.querySelector('[data-wander]');
  wander?.addEventListener('click', () => {
    const id = nextEcho(lore, selected), stops = lore.motifs.filter(m => m.echoes.length);
    const m = stops.find(x => x.node.id === id); if (!m) return;
    select(m.node);
    status.textContent = `Echo ${stops.indexOf(m) + 1} of ${stops.length}: ${name(m.node)}. Imagined lore; it asserts nothing about the record. ${m.echoes.length} ${m.echoes.length === 1 ? 'echo' : 'echoes'} lit.`;
  });
  const lorePanel = document.querySelector('.strata-lore');
  lorePanel?.addEventListener('click', e => {
    const b = e.target.closest('[data-focus]'); if (!b) return;
    const n = visible.nodes.find(x => x.id === b.dataset.focus); if (!n) return;
    document.querySelector('.strata-stage').scrollIntoView({ block: 'center', behavior: calm ? 'instant' : 'smooth' });
    select(n);
    picker.focus({ preventScroll: true });
  });
  card.addEventListener('click', e => {
    const b = e.target.closest('[data-focus]'); if (!b) return;
    select(visible.nodes.find(n => n.id === b.dataset.focus));
    // The triggering button was replaced. Keep keyboard users at the navigator.
    picker.focus({ preventScroll: true });
  });
  document.querySelector('.strata-lenses').addEventListener('click', e => {
    const b = e.target.closest('[data-plane]'); if (!b) return;
    emphasis = b.dataset.plane;
    document.querySelectorAll('[data-plane]').forEach(button => button.setAttribute('aria-pressed', String(button === b)));
    status.textContent = emphasis === 'all' ? 'All visible planes in balance.' : `${say(emphasis)} plane emphasized. Other visible layers remain in view.`;
    redraw();
  });
  const nearest = (x, y) => { let best = null, bd = 24 ** 2; for (const { n, q } of projected) { const d = (q.x - x) ** 2 + (q.y - y) ** 2; if (d < bd) { bd = d; best = n; } } return best; };
  let drag = null;
  canvas.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button !== 0) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, mouse: e.pointerType === 'mouse' }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    if (drag && drag.id === e.pointerId) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
      state.yaw += dx * .008; if (drag.mouse) state.pitch = Math.max(.15, Math.min(1.2, state.pitch + dy * .005));
      redraw(); return;
    }
    if (e.pointerType !== 'mouse') return;
    const n = nearest(e.clientX - r.left, e.clientY - r.top);
    if ((n?.id || null) !== hover) { hover = n?.id || null; canvas.style.cursor = hover ? 'pointer' : 'grab'; canvasStatus.textContent = n && n.id !== selected ? name(n) : ''; redraw(); }
  });
  canvas.addEventListener('pointerleave', () => { if (hover) { hover = null; canvasStatus.textContent = ''; redraw(); } });
  canvas.addEventListener('pointerup', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const r = canvas.getBoundingClientRect();
    if (drag.moved < 6) {
      const n = nearest(e.clientX - r.left, e.clientY - r.top);
      if (n && n.id === selected) go(link(n.id)); else select(n);
    }
    drag = null;
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
  });
  for (const type of ['pointercancel', 'lostpointercapture']) canvas.addEventListener(type, () => { drag = null; });
  canvas.addEventListener('keydown', e => {
    const turn = { ArrowLeft: -.12, ArrowRight: .12 }[e.key], tilt = { ArrowUp: .06, ArrowDown: -.06 }[e.key];
    if (e.key === 'Escape' && selected) { e.preventDefault(); select(null); return; }
    if (e.key === 'Enter' && selected) { e.preventDefault(); go(link(selected)); return; }
    if (['+', '=', '-', 'Home'].includes(e.key)) { e.preventDefault(); e.key === 'Home' ? reset() : zoom(e.key === '-' ? -.25 : .25); return; }
    if (turn || tilt) { e.preventDefault(); state.yaw += turn || 0; state.pitch = Math.max(.15, Math.min(1.2, state.pitch + (tilt || 0))); redraw(); }
  });
  document.querySelector('.strata-controls').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.zoom) { zoom(Number(b.dataset.zoom) * .25); return; }
    const v = Number(b.dataset.turn); if (v) state.yaw += v * Math.PI / 6; else reset();
    redraw();
  });
  size(); updateZoom();
  select(visible.nodes.find(n => n.id === initial), { route: false });
  if (initial && !selected) status.textContent = 'That record is unavailable in the visible layers. Choose another record or adjust Layers.';
  cancelAnimationFrame(frame); frame = 0;
  const animate = !still && !visited && !initial;
  visited = true;
  draw(animate ? 0 : 1);
  if (animate) {
    const start = performance.now();
    const step = now => {
      if (disposed) return;
      const u = Math.min(1, (now - start) / 1100); draw(1 - (1 - u) ** 3);
      entrance = u < 1 ? requestAnimationFrame(step) : 0;
    };
    entrance = requestAnimationFrame(step);
  }
  const observer = new ResizeObserver(() => {
    if (disposed) return;
    const bounds = canvas.getBoundingClientRect();
    if (bounds.width !== W || bounds.height !== H) { size(); redraw(); }
  });
  observer.observe(canvas);
  const viewport = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; syncOrbit(); });
  viewport.observe(canvas);
  const on = (target, type, fn) => target.addEventListener(type, fn, {signal:lifetime.signal});
  on(stage, 'pointerenter', () => { pointerInside = true; syncOrbit(); });
  on(stage, 'pointerleave', () => { pointerInside = false; syncOrbit(); });
  on(stage, 'focusin', () => { keyboardInside = true; syncOrbit(); });
  on(stage, 'focusout', e => { keyboardInside = stage.contains(e.relatedTarget); syncOrbit(); });
  on(document, 'visibilitychange', () => {
    if (document.hidden) { stopLight(); cancelAnimationFrame(entrance); entrance = 0; cancelAnimationFrame(frame); frame = 0; }
    syncOrbit();
  });
  return {
    setStill(value) { calm = value; if (value) { stopLight(); redraw(); } syncOrbit(); },
    destroy() { disposed = true; lifetime.abort(); viewport.disconnect(); stopOrbit(); observer.disconnect(); cancelAnimationFrame(frame); cancelAnimationFrame(entrance); stopLight(); },
  };
}
