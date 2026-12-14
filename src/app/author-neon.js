// Ben’s explicitly requested front-door signature, 13 December 2026.
// Decorative expression, with one readable accessibility label and no animation.
export function authorNeon() {
  const symbols = ['🤡', '♾️', '🇺🇸', '✝️', '🖤', '🥸', '✨', '🎱', '🕉️', '🌈', '😈'];
  return `<div class="author-neon" role="img" aria-label="Ben Amuwo’s symbols: clown, infinity, United States flag, cross, black heart, disguised face, sparkles, eight ball, Om, rainbow, smiling devil." translate="no"><div class="author-neon-symbols" aria-hidden="true">${symbols.map(symbol => `<span>${symbol}</span>`).join('')}</div></div>`;
}
