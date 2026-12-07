// Editorial navigation marks, not official logos or additions to the CANON.
// Each silhouette is drawn on the same 40-unit field, without font dependencies.
export const projectSigils = Object.freeze({
  'schrodingers-civilization': { ports:[[-7,-13],[6,-7],[19,-12]], name:'Open box', drawing:'<path d="M-14-3 0 3 14-3M0 3V17M-14-3V11L0 17 14 11V-3M-14-3-7-13 6-7 0 3M0 3 7-7 19-12 14-3"/>' },
  'sidus': { ports:[[-13,-13],[0,-18],[13,-13]], name:'Eight-point star', drawing:'<path d="M0-18 4-5 13-13 5-4 18 0 5 4 13 13 4 5 0 18-4 5-13 13-5 4-18 0-5-4-13-13-4-5Z"/>' },
  'seventh-seat': { ports:[[-10,-16],[0,-16],[10,-16]], name:'Empty chair', drawing:'<path d="M-10 3V-16H10V3M-13 3H13V8H-13ZM-10 8V17M10 8V17M-5-10H5"/>' },
  'rushi': { ports:[[-13,-10],[1,-15],[13,-10]], name:'Language seal', drawing:'<path d="M-1-17 3-14M-13-10H13M-9-4H9M-9 2H9M-9 8H9V17H-9Z"/>' },
  'huma-n': { ports:[[-17,0],[0,-9],[17,0]], name:'Held heart', drawing:'<path d="M0 3C-18-7-10-18-3-12L0-9 3-12C10-18 18-7 0 3ZM-17 0V7L-7 16H7L17 7V0M-17 5-8 9M17 5 8 9"/>' },
  'bookworm': { ports:[[-17,-12],[0,-9],[17,-12]], name:'Open book', drawing:'<path d="M0-9C-5-14-12-14-17-12V13C-11 11-5 12 0 16 5 12 11 11 17 13V-12C12-14 5-14 0-9V16M-12-5-5-3M5-3 12-5M-12 2-5 4M5 4 12 2"/>' },
  'the-hatchery': { ports:[[-13,-2],[0,-18],[13,-2]], name:'Hatching egg', drawing:'<path d="M-13-2C-13-10-5-18 0-18S13-10 13-2L6-5 1 1-5-4-13-2ZM-14 4-7 1-1 7 6 2 14 5C17 22-18 22-14 4Z"/>' },
  'dark-microcosmos': { ports:[[5,-17],[12,-12]], name:'Crescent world', drawing:'<path d="M5-17A18 18 0 1 0 14 13C-5 19-16-7 5-17ZM12-12V-4M8-8H16M16 2V6M14 4H18"/>' },
  'neurascape': { ports:[[-14,-14],[0,-5],[14,-14]], name:'Branching neuron', drawing:'<circle r="5"/><path d="M-4-4-12-12M4-4 12-12M5 2 14 7M-4 3-13 10M0 5V15"/><circle cx="-14" cy="-14" r="3"/><circle cx="14" cy="-14" r="3"/><circle cx="16" cy="8" r="3"/><circle cx="-15" cy="12" r="3"/><circle cy="18" r="2"/>' },
  'first-notice': { ports:[[-14,-15],[0,-19],[14,-15]], name:'Attentive eye', drawing:'<path d="M-19 0Q0-23 19 0Q0 23-19 0Z"/><circle r="6"/><path d="M0-19V-15M-14-15-11-12M14-15 11-12"/>' },
  'quiet-signal': { ports:[[-8,-7],[3,-15],[12,0]], name:'Quiet waveform', drawing:'<path d="M-19 0H-12L-8-7-3 12 3-15 8 5 12 0H19"/>' },
  'stillpoint': { ports:[[-13,-17],[0,-17],[13,-17]], name:'Chess rook', drawing:'<path d="M-13-17H-6V-10H-3V-17H3V-10H6V-17H13V-4L8 0V10H-8V0L-13-4ZM-11 10H11L14 17H-14ZM-6-1H6"/>' },
  'maitradvaita': { ports:[[-17,-1],[0,-18],[17,-1]], name:'Palace doorway', drawing:'<path d="M-17 17V-1A17 17 0 0 1 17-1V17M-10 17V-1A10 10 0 0 1 10-1V17M-19 17H19M0-6V6M-5 0H5"/>' },
});

// Branches meet actual points of the drawing, rather than disappearing under a badge.
export const projectSigilScale = 1.65;
export function projectPort(id, origin, neighbor) {
  const sigil = Object.hasOwn(projectSigils, id) ? projectSigils[id] : null;
  if (!sigil) return origin;
  const dx = neighbor.x - origin.x;
  const index = dx < -35 ? 0 : dx > 35 ? sigil.ports.length - 1 : Math.floor((sigil.ports.length - 1) / 2);
  const [x,y] = sigil.ports[index];
  return { x:origin.x + x * projectSigilScale, y:origin.y + y * projectSigilScale, index };
}
export function projectSigil(id, x, y, connected = []) {
  const sigil = Object.hasOwn(projectSigils, id) ? projectSigils[id] : null;
  if (!sigil) return '';
  const stars = [...new Set(connected)].map(i => {
    const [sx,sy] = sigil.ports[i];
    return `<circle class="project-sigil-port" cx="${sx}" cy="${sy}" r="1.25"/>`;
  }).join('');
  return `<g class="project-sigil" transform="translate(${x} ${y}) scale(${projectSigilScale})" aria-hidden="true"><ellipse class="project-sigil-aura" rx="25" ry="19"/><g class="project-sigil-ink">${sigil.drawing}</g>${stars}</g>`;
}

// The same silhouette as a small inline icon, inked in currentColor, for lists,
// links and headings wherever the project recurs. '' when a project has none.
export function sigilIcon(id, cls = '') {
  const sigil = Object.hasOwn(projectSigils, id) ? projectSigils[id] : null;
  if (!sigil) return '';
  return `<svg class="sigil-icon${cls ? ' ' + cls : ''}" viewBox="-22 -22 44 44" aria-hidden="true" focusable="false"><g>${sigil.drawing}</g></svg>`;
}
