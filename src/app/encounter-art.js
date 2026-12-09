// Original vector scenery. Fixed geometry, no external assets or animation loop.
export function sanctumSky() {
  let seed = 117;
  const next = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const stars = Array.from({ length: 180 }, () => `<circle cx="${(next() * 1440).toFixed(1)}" cy="${(next() * 570).toFixed(1)}" r="${(.3 + next() * 1.2).toFixed(1)}" opacity="${(.2 + next() * .6).toFixed(2)}"/>`).join('');
  const city = Array.from({ length: 55 }, (_, i) => {
    const x = i * 28, h = 12 + next() * 72;
    return `<path d="M${x} 570v-${h.toFixed(1)}h12v-8h5v8h7V570"/><path class="sanctum-signal" d="M${x + 6} ${(570 - h + 7).toFixed(1)}v${(h * .4).toFixed(1)}"/>`;
  }).join('');
  return `<svg class="sanctum-sky" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="sanctum-space" x2="0" y2="1"><stop stop-color="#03070f"/><stop offset=".52" stop-color="#131426"/><stop offset=".77" stop-color="#7c4934"/><stop offset="1" stop-color="#0a0c13"/></linearGradient>
    <radialGradient id="sanctum-corona"><stop offset=".45" stop-color="#f4bd76" stop-opacity="0"/><stop offset=".55" stop-color="#f4bd76" stop-opacity=".65"/><stop offset=".64" stop-color="#da6c3c" stop-opacity=".19"/><stop offset="1" stop-color="#da6c3c" stop-opacity="0"/></radialGradient>
    <linearGradient id="sanctum-sand" x2=".2" y2="1"><stop stop-color="#a77952"/><stop offset=".22" stop-color="#624333"/><stop offset="1" stop-color="#0b1018"/></linearGradient>
    <linearGradient id="sanctum-path" x2="0" y2="1"><stop stop-color="#dcac6f" stop-opacity=".8"/><stop offset="1" stop-color="#a77848" stop-opacity="0"/></linearGradient>
    <linearGradient id="sanctum-stone"><stop stop-color="#111821"/><stop offset=".48" stop-color="#232a30"/><stop offset=".5" stop-color="#050a10"/><stop offset="1" stop-color="#10151d"/></linearGradient>
  </defs>
  <path fill="url(#sanctum-space)" d="M0 0h1440v900H0z"/>
  <g fill="#d5e5f5">${stars}</g>
  <g class="sanctum-eclipse"><circle cx="980" cy="285" r="246" fill="url(#sanctum-corona)"/><circle cx="980" cy="285" r="136" fill="#060a12" stroke="#edba7c" stroke-width="1.5"/><path d="M845 278a136 136 0 0 1 238-80" fill="none" stroke="#fff1ce" stroke-width="2"/></g>
  <g fill="none" stroke="#b78b67" opacity=".33"><ellipse cx="980" cy="285" rx="360" ry="46" transform="rotate(-24 980 285)"/><ellipse cx="980" cy="285" rx="367" ry="49" transform="rotate(-24 980 285)"/><path d="M720 285h520M980 28v514" opacity=".35"/></g>
  <circle cx="1250" cy="100" r="19" fill="#928d92" opacity=".5"/>
  <path d="M0 561Q280 436 515 534T1030 508T1440 525V680H0Z" fill="#2d2630"/>
  <g fill="#11151e" stroke="#c5996540" stroke-width=".7">${city}</g>
  <path d="M0 668Q260 494 623 614T1440 560V900H0Z" fill="url(#sanctum-sand)"/>
  <path d="M0 669Q260 494 623 615T1440 560" fill="none" stroke="#d6a471" stroke-opacity=".55"/>
  <path d="M0 767Q340 611 738 731T1440 655V900H0Z" fill="#151a23"/>
  <path d="M0 768Q340 611 738 732T1440 655" fill="none" stroke="#b08259" stroke-opacity=".4"/>
  <path d="M1000 584 1250 900H750Z" fill="url(#sanctum-path)" opacity=".25"/>
  <g class="sanctum-monolith"><path d="m915 585 20-251 134-16 17 267-39-6-10-210-60 6-12 210Z" fill="url(#sanctum-stone)" stroke="#b8a58a" stroke-opacity=".4"/><path d="m936 334 133-16 17 267M967 375l-12 210" fill="none" stroke="#dfb17c" stroke-opacity=".7"/><path d="m980 388 46-4 8 191h-65Z" fill="#071016"/><path d="m989 386-7 184M1018 385l7 185" stroke="#87d5d9" opacity=".7"/><path d="M1003 417v115M984 474h38" stroke="#c7ebef" opacity=".65"/></g>
  <path d="M0 860Q450 760 1440 866V900H0Z" fill="#050910"/>
  <g fill="#d3c0a3"><circle cx="1004" cy="622" r="3"/><path d="m1001 627-3 17h13l-4-17Z"/></g>
  </svg>`;
}
