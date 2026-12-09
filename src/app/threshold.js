// The Threshold (Baracus, 2026-12-09 †): a first visit is greeted by the Author, asked one question,
// and placed somewhere that answers it. Shown once per browser; "How to enter" brings it back.
// No loop, no tracking: the only thing remembered is that this browser has been welcomed.
const KEY = 'palace-welcomed-v1';
const welcomed = () => { try { return localStorage.getItem(KEY) === 'yes'; } catch { return true; } };
const remember = () => { try { localStorage.setItem(KEY, 'yes'); } catch { /* optional */ } };

const DOORS = [
  { href: '#/node/seventh-seat', mark: 'VII', title: 'The work', line: 'Six districts, one river, and a seventh community downstream with no seat at the table. Start with the question I keep asking.' },
  { href: '#/chamber/schrodingers-civilization/tale', mark: '◇', title: 'A story', line: 'How an incident became a record, the record became a story, and a research project grew a language of its own.' },
  { href: '#/node/motif-council-threshold', mark: '☸', title: 'To play', line: 'Your inner council argues at a door. Fail, learn, grow older, go round the wheel. No scores; only what you carry.' },
  { href: null, mark: '✧', title: 'Just to wander', line: 'Stay in the cosmos. Every galaxy is a door, and the centre, 不二, opens all of them.' },
];

function html() {
  return `<div class="threshold" role="dialog" aria-modal="true" aria-labelledby="threshold-title" lang="en" translate="no"><div class="threshold-card">
  <p class="threshold-kicker">A first visit · from the Author †</p>
  <h2 id="threshold-title">You’ve arrived somewhere <em>unfinished, on purpose.</em></h2>
  <p class="threshold-lede">I’m Ben Amuwo: researcher, writer, solo developer. This is my mind palace, that is to say my research, my care work, my play and the myths that hold them together, laid out as a cosmos you can walk through. Nothing here asks you to believe it. Every claim carries its source; every myth is marked as one.</p>
  <p class="threshold-ask">What did you come for?</p>
  <div class="threshold-doors">${DOORS.map((d, i) => `<button type="button" data-threshold="${i}"><span class="threshold-mark" aria-hidden="true">${d.mark}</span><span><strong>${d.title}</strong><small>${d.line}</small></span><span aria-hidden="true">↗</span></button>`).join('')}</div>
  <p class="threshold-foot">Per Aspera, Ad Astra. <span>You can find this again under “How to enter”.</span></p>
</div></div>`;
}

export function openThreshold({ force = false } = {}) {
  if ((!force && welcomed()) || document.querySelector('.threshold')) return;
  const before = document.activeElement;
  document.body.insertAdjacentHTML('beforeend', html());
  document.body.classList.add('threshold-open');
  const root = document.querySelector('.threshold');
  const close = href => {
    remember(); root.remove(); document.body.classList.remove('threshold-open');
    document.removeEventListener('keydown', keys, true);
    if (href) location.hash = href; else (before && before.focus ? before : document.querySelector('.sanctum'))?.focus?.({ preventScroll: true });
  };
  const buttons = () => [...root.querySelectorAll('button')];
  function keys(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(null); }
    if (e.key === 'Tab') { const b = buttons(), i = b.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); b.at(-1).focus(); } else if (!e.shiftKey && i === b.length - 1) { e.preventDefault(); b[0].focus(); } }
  }
  document.addEventListener('keydown', keys, true);
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-threshold]');
    if (b) return close(DOORS[+b.dataset.threshold]?.href || null);
    if (e.target === root) close(null);
  });
  buttons()[0].focus({ preventScroll: true });
}
