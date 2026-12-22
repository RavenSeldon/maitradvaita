import { recordHref } from '../core/room-routes.js';
import { random, gaussian } from './stellar-model.js';

// Editorial order only. Questions belong to the walk, never to the source records.
const walk = [
  ['empty-seat', 'Who would you leave a light on for?', '#ffd598'],
  ['river-downstream', 'Who feels the weight of a choice made upstream?', '#74e4ff'],
  ['manjushri', 'What can you cut away without wounding the witness?', '#c0afff'],
  ['stillpoint-dojo', 'How much strength does it take to stop a blow?', '#ff765e'],
  ['still-point', 'What comes into focus when you let the world go quiet?', '#c8adff'],
  ['unguaranteed-love', 'What can you offer if the answer might be no?', '#ffc3c9'],
  ['star-road', 'Whose hand would you take into the long night?', '#a0d8ff']
];

// Small line engravings, in the order of the walk. The outer orbit tells time.
const seals = {
  'empty-seat': '<path d="M45 18 A28 28 0 1 0 55 18 M50 12 V55 M50 41 Q50 55 32 64 M50 46 Q51 62 67 68 M50 54 L47 80 M50 54 L55 73"/>',
  'river-downstream': '<path d="M16 42 Q33 27 50 42 T84 42 M16 50 Q33 35 50 50 T84 50 M16 58 Q33 43 50 58 T84 58 M50 15 V32 M50 67 V85"/>',
  manjushri: '<path d="M50 9 L56 28 L52 61 H48 L44 28 Z M50 20 V85 M33 55 Q50 67 67 55 M46 76 H54"/>',
  'stillpoint-dojo': '<circle cx="50" cy="50" r="30" stroke-width="4" stroke-dasharray="0.5 9.97"/><path d="M48 72 C15 54 55 39 46 21 Q68 36 58 51 L69 43 Q73 64 53 72 Q60 59 50 50 Q41 60 48 72" fill="currentColor"/>',
  'still-point': [0,45,90,135].map(a=>`<ellipse cx="50" cy="50" rx="9" ry="32" transform="rotate(${a} 50 50)"/>`).join(''),
  'unguaranteed-love': '<path d="M21 47 Q50 47 50 18 Q50 47 79 47 Q50 47 50 76 Q50 47 21 47 M56 66 Q70 66 70 52 Q70 66 84 66 Q70 66 70 80 Q70 66 56 66"/>',
  'star-road': '<path d="M59 18 A32 32 0 1 0 81 58 A29 29 0 0 1 59 18 Z M57 39 H81 M69 27 V51"/><circle cx="69" cy="39" r="3"/>'
};

export function moonWalk(byId, current) {
  const stops = walk.flatMap(([key, question, color]) => {
    const id = 'motif-' + key;
    const node = byId.get(id);
    return node ? [{id, seal:seals[key], title:node.title, question, color, href:recordHref(id)}] : [];
  });
  const start = stops.findIndex(stop => stop.id === current) + 1;
  return [...stops.slice(start), ...stops.slice(0,start)].filter(stop => stop.id !== current);
}

export const moonPanel = `<section class="moon-walk" aria-label="Under the Dark Moon">
  <button type="button" class="moon-sky" aria-label="Transcendental Ball · Show next passage" title="Show next passage">
    <canvas width="1200" height="540" aria-hidden="true"></canvas>
    <span class="moon-body" aria-hidden="true"><svg viewBox="0 0 100 100"></svg><i></i></span>
  </button>
  <div class="moon-copy">
    <span class="moon-caption">Astral Tides　/　Dark Moon</span>
    <div class="moon-pages" aria-live="polite" aria-atomic="true"></div>
    <div class="moon-controls">
      <button type="button" aria-label="Previous passage">←</button>
      <span></span>
      <button type="button" aria-label="Next passage">→</button>
      <a>Enter ↗</a>
    </div>
  </div>
</section>`;

// A fixed, seeded sky and a broken reflection. Paint once, only on first opening.
function drawTide(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const rand = random(1729);
  const horizon = 380;
  ctx.globalCompositeOperation = 'lighter';
  for (let i=0; i<12500; i++) {
    const x = rand()*1200;
    const y = i<2500 ? rand()*horizon : 310 - .22*x + gaussian(rand)*41 + 21*Math.sin(x/92);
    if (y>horizon) continue;
    const size = .4 + rand()**9*2;
    ctx.fillStyle = i%5 ? '#acccff' : '#ffe0c7';
    ctx.globalAlpha = i<2500 ? rand()*.9 : rand()*.28;
    ctx.fillRect(x,y,size,size);
    if (size>2.25 && i<2500) {
      ctx.fillRect(x-6,y+.7,14,.8);
      ctx.fillRect(x+.7,y-7,.8,16);
    }
  }
  for (let i=0; i<4800; i++) {
    const d = rand()**2;
    const x = i<2000 ? rand()*1200 : 600 + gaussian(rand)*(42+d*98);
    const width = 2+rand()*(9+49*d);
    ctx.fillStyle = i%8 ? '#81b7ff' : '#f6c1fa';
    ctx.globalAlpha = rand()*.32*(1-d*.75);
    ctx.fillRect(x-width/2,horizon+d*160,width,.45+d*2);
  }
}

export function mountMoon(nav, stops) {
  const trigger = nav.querySelector('.moon-trigger');
  if (!trigger) return;
  const details = nav.querySelector('.guide-details');
  const panel = details.querySelector('.moon-walk');
  const sky = panel.querySelector('.moon-sky');
  const [back, next] = panel.querySelectorAll('.moon-controls button');
  let index = 0, painted = false;
  // Stack the previews so controls never jump under a finger or pointer.
  const pages = panel.querySelector('.moon-pages');
  const previews = stops.map(stop => {
    const page = document.createElement('div');
    page.innerHTML = '<h2><a></a></h2><p></p>';
    page.querySelector('a').href = stop.href;
    page.querySelector('a').textContent = stop.title;
    page.querySelector('p').textContent = stop.question;
    pages.append(page);
    return page;
  });
  function show(delta) {
    index = (index + delta + stops.length) % stops.length;
    const stop = stops[index];
    panel.style.setProperty('--tide',stop.color);
    panel.querySelector('svg').innerHTML = stop.seal;
    previews.forEach((page,i) => { page.style.visibility = i === index ? 'visible' : 'hidden'; });
    panel.querySelector('.moon-controls span').textContent = (index+1) + ' / ' + stops.length;
    panel.querySelector('.moon-controls a').href = stop.href;
    if (delta) {
      panel.classList.remove('moon-strike');
      void panel.offsetWidth;
      panel.classList.add('moon-strike');
    }
  }
  show(0);
  for (const button of [back, next, sky]) {
    button.onclick = () => {
      // WebKit leaves clicked buttons unfocused. Keep Escape within this panel.
      button.focus({preventScroll:true});
      show(button === back ? -1 : 1);
    };
  }
  trigger.onclick = () => {
    details.open = !details.open;
    if (details.open) sky.focus({preventScroll:true});
  };
  const sync = () => {
    trigger.setAttribute('aria-expanded',String(details.open));
    if (details.open && !painted) {
      drawTide(sky.querySelector('canvas'));
      painted = true;
    }
  };
  details.addEventListener('toggle',sync);
  sync();
  panel.addEventListener('keydown',event=>{
    if (event.key === 'Escape') {
      details.open = false;
      trigger.focus();
    }
  });
}
