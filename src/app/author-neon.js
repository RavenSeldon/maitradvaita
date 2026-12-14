// Ben’s Vancouver Redlight: personal expression in the palace’s shared night sky.
// The original Nigerian Orca artwork is reused locally; no extra animation or service.
export function authorNeon() {
  const symbols = ['🤡', '♾️', '🇺🇸', '✝️', '🖤', '🥸', '✨', '🎱', '🕉️', '🌈', '😈'];
  const still = typeof document === 'undefined' || document.body.classList.contains('still');
  return `<section class="author-neon" aria-label="Cyberwakanda dojo — Vancouver Redlight" translate="no">
    <header class="author-night-header"><p class="author-neon-edition">Raven Twilight <span>Midnight Edition</span></p><h2 class="author-dojo-title">Cyberwakanda</h2><p class="author-dojo-subtitle">DOJO / VANCOUVER REDLIGHT</p></header>
    <figure class="author-night-orca"><img src="./public/artwork/nigerian-galactic-orca-astral.jpg" width="1672" height="941" decoding="async" fetchpriority="high" alt="The Nigerian Galactic Orca: a complete killer-whale constellation of cyan, ivory and lavender stars, with green–white–green light across its flank."><figcaption><span class="author-orca-origin"><i aria-hidden="true"></i>Nigeria · Naija</span><span>Galactic Orca · Astral Tides</span></figcaption></figure>
    <div class="author-night-copy"><p class="author-dojo-invitation">Room to think.<br>Space to be.</p><p class="author-dojo-note">Stay a while. Nothing here needs an answer.</p>
    <button type="button" class="author-dojo-still" data-dojo-still aria-pressed="${still}">${still ? 'Stillness on' : 'Turn on stillness'}</button>
    <details class="author-dojo-personal"><summary>Personal signatures <span aria-hidden="true">+</span></summary><div class="author-dojo-personal-content">
    <p class="author-night-location">Vancouver Redlight 😈</p><div class="author-neon-symbols" role="img" aria-label="Ben Amuwo’s symbols: clown, infinity, United States flag, cross, black heart, disguised face, sparkles, eight ball, Om, rainbow, smiling devil.">${symbols.map(symbol => `<span aria-hidden="true">${symbol}</span>`).join('')}</div>
    <p class="author-neon-statement">I love <span>420</span></p><div class="author-neon-dedications"><span>I love FKA twigs</span><span>I love Esdeekid</span><span>I love Z3than</span></div><p class="author-neon-signoff"><span>swerve...4raws</span><strong>SDZ</strong></p></div></details></div>
  </section>`;
}
