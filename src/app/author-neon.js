// Ben’s explicitly requested front-door signature, 13 December 2026.
// Personal expression; static, selectable type and one readable symbol label.
export function authorNeon() {
  const symbols = ['🤡', '♾️', '🇺🇸', '✝️', '🖤', '🥸', '✨', '🎱', '🕉️', '🌈', '😈'];
  return `<section class="author-neon" aria-label="Raven Twilight — Midnight Edition" translate="no">
    <p class="author-neon-edition">Raven Twilight <span>Midnight Edition</span></p>
    <div class="author-neon-symbols" role="img" aria-label="Ben Amuwo’s symbols: clown, infinity, United States flag, cross, black heart, disguised face, sparkles, eight ball, Om, rainbow, smiling devil.">${symbols.map(symbol => `<span aria-hidden="true">${symbol}</span>`).join('')}</div>
    <p class="author-neon-statement">I love <span>420</span></p>
    <div class="author-neon-dedications"><span>I love FKA twigs</span><span>I love Esdeekid</span><span>I love Z3than</span></div>
    <p class="author-neon-signoff"><span>swerve...4raws</span><strong>SDZ</strong></p>
  </section>`;
}
