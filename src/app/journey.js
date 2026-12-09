import { createSavedPlaces, createReadingPlaces, placeKey } from './journey-model.js';
import { esc, recordName, recordLink } from './constellation.js';

const storage = kind => { try { return window[kind]; } catch { return null; } };
export function mountJourney(main) {
  const saved = createSavedPlaces(storage('localStorage'));
  const places = createReadingPlaces(storage('sessionStorage'));
  let key = null, visible = { nodes: [] }, active = null, frame = 0, pending = null;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const disclosures = () => [...main.querySelectorAll('details')].map((el, i) => [el.dataset.place || el.id || `detail-${i}`, el]);
  function capture() {
    if (key) places.put(key, pending || { y: window.scrollY, details: disclosures().map(([id, el]) => [id, el.open]) });
    cancelAnimationFrame(frame); pending = null;
  }
  function saveButton() {
    return `<button type="button" data-save-place="${esc(active)}" aria-pressed="${saved.has(active)}">${saved.has(active) ? 'Saved for later' : 'Save this place'}</button>`;
  }
  function shelf() {
    const nodes = saved.visible(visible);
    return `<div class="saved-heading"><h2 id="saved-places-title">Saved places</h2><button type="button" data-clear-places>Clear saved places</button></div><p>${saved.persistent ? 'Kept in this browser. Yours to return to.' : 'Browser storage is unavailable. Places last only while this page stays open.'}</p><ul>${nodes.map(n => `<li><a href="${recordLink(n.id)}"><span translate="no">${esc(recordName(n))}</span><small>${esc(n.kind)}</small></a><button type="button" data-save-place="${esc(n.id)}" aria-label="Remove ${esc(recordName(n))} from saved places">×</button></li>`).join('')}</ul>${nodes.length ? '' : '<p class="saved-empty">No saved places in the current layers. Open a record and choose “Save this place”.</p>'}`;
  }
  function refresh() {
    const button = main.querySelector('.place-actions [data-save-place]');
    if (button) { button.setAttribute('aria-pressed', String(saved.has(active))); button.textContent = saved.has(active) ? 'Saved for later' : 'Save this place'; }
    const host = main.querySelector('.saved-places');
    if (host) host.innerHTML = shelf();
  }
  main.addEventListener('click', event => {
    const button = event.target.closest('[data-save-place], [data-clear-places], [data-read-start]');
    if (!button) return;
    if (button.hasAttribute('data-read-start')) {
      cancelAnimationFrame(frame); pending = null;
      main.querySelector('h1')?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' }); capture(); return;
    }
    const shelfButton = !!button.closest('.saved-places');
    if (button.hasAttribute('data-clear-places')) saved.clear();
    else if (!saved.toggle(button.dataset.savePlace, visible)) {
      document.getElementById('announcement').textContent = 'Saved places is full. Remove a place before adding another.'; return;
    }
    refresh();
    if (shelfButton) main.querySelector('[data-clear-places]')?.focus({ preventScroll: true });
    document.getElementById('announcement').textContent = button.hasAttribute('data-clear-places') ? 'Saved places cleared.' : saved.persistent ? 'Saved places updated in this browser.' : 'Saved places updated for this page only; browser storage is unavailable.';
  });
  window.addEventListener('pagehide', capture);
  return {
    capture,
    restore(view, screen, id, layers) {
      visible = view; active = screen === 'node' && view.nodes.some(n => n.id === id) ? id : null;
      key = placeKey(location.hash, layers);
      if (screen === 'node' && !active) key = null;
      if (active) {
        const heading = main.querySelector('h1');
        heading.tabIndex = -1;
        main.querySelector('.chamber-heading')?.insertAdjacentHTML('afterend', `<nav class="place-actions" aria-label="Your reading place">${saveButton()}<a href="#/reading">Saved places ↗</a><button type="button" data-read-start>Read from the start ↑</button></nav>`);
      }
      if (screen === 'reading') main.querySelector('.atlas-heading')?.insertAdjacentHTML('afterend', `<section class="saved-places" aria-labelledby="saved-places-title">${shelf()}</section>`);
      const place = key && places.get(key);
      if (!place) return;
      const states = new Map(place.details);
      for (const [id, el] of disclosures()) if (states.has(id)) el.open = states.get(id);
      // Let translated copy, dock measurement and disclosure layout settle first.
      pending = place;
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => { window.scrollTo({ top: place.y, behavior: 'instant' }); pending = null; });
      });
    },
  };
}
