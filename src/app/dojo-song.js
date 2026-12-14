export function dojoSong() {
  return `<section class="dojo-song" data-dojo-song aria-label="Frank Ocean — In My Room">
    <div class="dojo-song-heading"><div><p class="wakanda-kicker">BEN’S SELECTION / LISTEN</p><h2>In My Room</h2><p>Frank Ocean</p></div><span class="dojo-song-glyph" aria-hidden="true">♫</span></div>
    <div class="dojo-song-actions"><button type="button" data-load-dojo-song>Load YouTube player ↗</button><button type="button" data-close-dojo-song hidden>Close player</button><a href="https://www.youtube.com/watch?v=PtvlmOsNV4E" target="_blank" rel="noopener noreferrer">Open on YouTube ↗</a></div>
    <div class="dojo-song-player" hidden></div><p class="dojo-song-note" role="status">YouTube loads only when you choose. Press play inside the player.</p>
  </section>`;
}
export function mountDojoSong(root) {
  if (!root) return { destroy() {} };
  const lifetime = new AbortController();
  const slot = root.querySelector('.dojo-song-player'), load = root.querySelector('[data-load-dojo-song]'), close = root.querySelector('[data-close-dojo-song]'), note = root.querySelector('.dojo-song-note');
  function unload({ focus = false } = {}) {
    slot.replaceChildren(); slot.hidden = true; close.hidden = true; load.hidden = false;
    note.textContent = 'YouTube loads only when you choose. Press play inside the player.';
    if (focus) load.focus();
  }
  load.addEventListener('click', () => {
    if (slot.firstChild) return;
    document.dispatchEvent(new Event('palace-room-audio'));
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/PtvlmOsNV4E?autoplay=0&playsinline=1';
    frame.title = 'Frank Ocean — In My Room · YouTube player';
    frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true; frame.referrerPolicy = 'strict-origin-when-cross-origin';
    slot.hidden = false; slot.append(frame); load.hidden = true; close.hidden = false;
    note.textContent = 'Use YouTube’s play controls. If embedding is unavailable, open the song on YouTube.';
    close.focus({ preventScroll:true });
  }, { signal:lifetime.signal });
  close.addEventListener('click', () => unload({ focus:true }), { signal:lifetime.signal });
  document.addEventListener('palace-soundtrack-play', () => unload(), { signal:lifetime.signal });
  return { destroy() { lifetime.abort(); slot.replaceChildren(); } };
}
