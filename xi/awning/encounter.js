import { AWNING, freshStory, choose, sceneFor } from './story.js';
import { rainSound } from './sound.js';
export function mountAwning({ getPosition, available, onOpen, onClose }) {
  let state = freshStory(), opened = false;
  const sound = rainSound();
  const invite = document.createElement('button'); invite.className = 'awning-invite'; invite.hidden = true; invite.innerHTML = '<small>THE LONG STREET · A WARM WINDOW</small><span>Step under the awning ↗</span>'; document.body.append(invite);
  const dialog = document.createElement('dialog'); dialog.className = 'awning-dialog'; dialog.setAttribute('aria-labelledby', 'awning-title');
  dialog.innerHTML = `<button class="awning-close" aria-label="Return to the city">×</button>
    <div class="awning-art" aria-hidden="true"><div class="awning-rain"></div>
    <svg viewBox="0 0 460 680" role="presentation"><defs><radialGradient id="aw-light"><stop stop-color="#f4a65c" stop-opacity=".78"/><stop offset="1" stop-color="#7d3431" stop-opacity="0"/></radialGradient><linearGradient id="aw-window" x2="0" y2="1"><stop stop-color="#ae653c"/><stop offset="1" stop-color="#2d1322"/></linearGradient></defs>
    <rect width="460" height="680" fill="#0a080e"/><ellipse cx="240" cy="340" rx="250" ry="350" fill="url(#aw-light)"/>
    <path d="M60 580V210Q60 90 230 90T400 210V580" fill="url(#aw-window)" stroke="#bd8960" stroke-width="3"/><path d="M230 98V580M64 290H397" stroke="#37202a" stroke-width="12"/>
    <path d="M20 80H440L410 153H49Z" fill="#4c2134"/><path d="M42 111H423" stroke="#b26c5d" stroke-width="2"/>
    <text x="230" y="202" text-anchor="middle" fill="#ffd7a7" font-family="Georgia,serif" font-style="italic" font-size="35">After the rain.</text>
    <g fill="#e8aa6c"><circle cx="110" cy="258" r="4"/><circle cx="175" cy="258" r="4"/><circle cx="285" cy="258" r="4"/><circle cx="350" cy="258" r="4"/></g>
    <path d="M15 535Q225 493 445 535L460 680H0Z" fill="#08070c"/><ellipse cx="230" cy="495" rx="117" ry="24" fill="#3b2330" stroke="#ac7957"/><path d="M230 515V630" stroke="#895a40" stroke-width="10"/>
    <g class="awning-person-you"><path d="M66 566Q64 428 119 405Q177 404 184 544L160 613H71Z" fill="#171a28"/><path d="M102 404L100 366H140L144 407" fill="#6e402d"/><ellipse cx="119" cy="346" rx="31" ry="43" fill="#794936"/><path d="M87 355Q70 292 124 293Q165 292 148 350L137 317Q111 322 87 355" fill="#0b0a10"/><path d="M87 324L79 397M99 312L90 395M111 309L101 390" stroke="#0b0a10" stroke-width="9"/><path d="M146 347L154 356L143 361" fill="#794936"/><path d="M146 425Q169 458 206 476" stroke="#232535" stroke-width="22" stroke-linecap="round"/><ellipse cx="210" cy="476" rx="13" ry="7" fill="#794936"/><path d="M91 416L130 444L158 416" fill="none" stroke="#b2684d" stroke-width="3"/></g>
    <g class="awning-person-rae"><path d="M286 557Q272 425 327 408Q384 413 397 575L377 623H294Z" fill="#431d32"/><path d="M306 411L307 368H343L350 415" fill="#8f583c"/><ellipse cx="326" cy="350" rx="30" ry="42" fill="#9b6345"/><path d="M296 352Q281 299 329 302Q376 301 356 364L347 330Q319 331 296 352" fill="#130d13"/><circle cx="349" cy="306" r="19" fill="#130d13"/><path d="M299 348L289 359L300 363" fill="#9b6345"/><circle cx="350" cy="369" r="6" fill="none" stroke="#ecc58b" stroke-width="3"/><path d="M307 427Q291 460 261 475" stroke="#57243d" stroke-width="22" stroke-linecap="round"/><ellipse cx="256" cy="476" rx="13" ry="7" fill="#9b6345"/></g>
    <g fill="#dfbc92"><path d="M176 459H201L197 483H181Z"/><path d="M259 453H286L282 480H264Z"/></g><g fill="none" stroke="#ffe5c7" stroke-opacity=".35" stroke-width="2"><path d="M188 452Q178 440 189 427Q197 419 190 410"/><path d="M273 446Q261 432 273 420Q281 410 274 400"/></g>
    <path d="M25 639Q230 601 435 640" stroke="#784339" fill="none"/><text x="230" y="663" text-anchor="middle" fill="#bd987e" font-family="monospace" font-size="10" letter-spacing="4">ONE AWNING. NO HURRY.</text></svg>
    <span class="awning-art-caption">A Vancouver rain story, dreaming in ÌLÚ.</span></div>
    <div class="awning-copy"><p class="awning-kicker"></p><h2 id="awning-title" tabindex="-1"></h2><div class="awning-paragraphs"></div><div class="awning-choices"></div><div class="awning-quiet-note" hidden><h3>No hurry.</h3><p>The rain can do the talking.</p></div><footer><button class="awning-reset">Start again</button><button class="awning-sound" aria-pressed="false">Rain sound: off</button><button class="awning-quiet">Sit a moment</button><button class="awning-return">Back into ÌLÚ ↗</button><small>Original fiction · choices stay in this visit.</small></footer></div>`;
  document.body.append(dialog);
  function render(focus = true) {
    const scene = sceneFor(state); dialog.dataset.tone = state.tone || 'arrival'; dialog.dataset.stage = state.stage; dialog.dataset.plan = state.plan || 'arrival';
    dialog.querySelector('.awning-kicker').textContent = scene.kicker; dialog.querySelector('h2').textContent = scene.title;
    const paragraphs = dialog.querySelector('.awning-paragraphs'); paragraphs.replaceChildren(...scene.paragraphs.map(t => { const p = document.createElement('p'); p.textContent = t; return p; }));
    const choices = dialog.querySelector('.awning-choices'); choices.replaceChildren(...scene.options.map(o => { const button = document.createElement('button'); button.textContent = o.label; button.dataset.choice = o.id; button.addEventListener('click', () => { state = choose(state, o.id); render(); }); return button; }));
    dialog.querySelector('.awning-quiet').hidden = state.stage !== 3;
    if (focus) { dialog.querySelector('h2').focus({ preventScroll: true }); dialog.querySelector('.awning-copy').scrollTop = 0; dialog.scrollTop = 0; }
  }
  function open() { if (opened || !available()) return; opened = true; onOpen(); render(false); dialog.showModal(); document.body.classList.add('under-awning'); dialog.querySelector('h2').focus(); }
  function close() { if (!opened) return; dialog.close(); }
  invite.addEventListener('click', open);
  dialog.querySelector('.awning-close').addEventListener('click', close); dialog.querySelector('.awning-return').addEventListener('click', close);
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dialog.addEventListener('close', () => { if (!opened) return; opened = false; void sound.stop(); updateSound(); document.body.classList.remove('under-awning'); onClose(); invite.focus({ preventScroll: true }); });
  dialog.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Tab') {
      const buttons = [...dialog.querySelectorAll('button:not([disabled]),a[href],[tabindex="0"]')].filter(el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
      const index = buttons.indexOf(document.activeElement);
      if (index === -1 || (!e.shiftKey && index === buttons.length - 1) || (e.shiftKey && index === 0)) { e.preventDefault(); buttons[e.shiftKey ? buttons.length - 1 : 0]?.focus(); }
    }
  });
  dialog.addEventListener('keyup', e => e.stopPropagation());
  dialog.querySelector('.awning-reset').addEventListener('click', () => { state = freshStory(); dialog.querySelector('.awning-quiet').textContent = 'Sit a moment'; dialog.classList.remove('quiet'); dialog.querySelector('.awning-quiet-note').hidden = true; render(); });
  dialog.querySelector('.awning-quiet').addEventListener('click', () => { const quiet = dialog.classList.toggle('quiet'); dialog.querySelector('.awning-quiet-note').hidden = !quiet; dialog.querySelector('.awning-quiet').textContent = quiet ? 'Return to the story' : 'Sit a moment'; });
  function updateSound() { const button = dialog.querySelector('.awning-sound'); button.textContent = sound.on ? 'Rain sound: on' : 'Rain sound: off'; button.setAttribute('aria-pressed', String(sound.on)); }
  dialog.querySelector('.awning-sound').addEventListener('click', async () => { try { await sound.toggle(); if (!opened || document.hidden) await sound.stop(); } catch { await sound.stop(); } updateSound(); });
  const onVisibility = () => { if (document.hidden) { void sound.stop(); updateSound(); } };
  document.addEventListener('visibilitychange', onVisibility);
  const onPageHide = () => { void sound.stop(); updateSound(); }; addEventListener('pagehide', onPageHide);
  render(false);
  return { open, close, get opened() { return opened; }, get state() { return { ...state }; }, get audio() { return { on: sound.on, state: sound.state }; },
    tick() { if (opened) return; const p = getPosition(); invite.hidden = !available() || Math.hypot(p.x - AWNING.x, p.y - AWNING.y) > AWNING.reach; },
    dispose() { if (opened) close(); document.removeEventListener('visibilitychange', onVisibility); removeEventListener('pagehide', onPageHide); void sound.dispose(); invite.remove(); dialog.remove(); },
  };
}
