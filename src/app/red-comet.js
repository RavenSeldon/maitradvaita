// Original vector light: gradients carry the glow without bitmap filters or a new loop.
export function redComet(id) {
  return `<svg class="author-comet" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="${id}-tail" x1="0" y1="0" x2="1" y2=".15">
        <stop stop-color="#b90835" stop-opacity="0"/><stop offset=".35" stop-color="#ef1747" stop-opacity=".3"/>
        <stop offset=".8" stop-color="#ff3757" stop-opacity=".85"/><stop offset="1" stop-color="#ffc6a8"/>
      </linearGradient>
      <radialGradient id="${id}-heat"><stop stop-color="#ff5a53" stop-opacity=".6"/><stop offset=".28" stop-color="#f92446" stop-opacity=".28"/><stop offset="1" stop-color="#bf1135" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}-core"><stop stop-color="#fff9e4"/><stop offset=".18" stop-color="#ffe4c0"/><stop offset=".4" stop-color="#ff6b62" stop-opacity=".9"/><stop offset="1" stop-color="#f91442" stop-opacity="0"/></radialGradient>
    </defs>
    <g class="author-comet-flight">
      <ellipse cx="817" cy="104" rx="225" ry="126" fill="url(#${id}-heat)"/>
      <path d="M-120 -35 Q360 -15 840 104 Q475 67 -90 42Z" fill="url(#${id}-tail)" opacity=".22"/>
      <path d="M-70 5 Q380 4 840 104" stroke="url(#${id}-tail)" stroke-width="34" opacity=".12" fill="none"/>
      <path d="M-70 5 Q380 4 840 104" stroke="url(#${id}-tail)" stroke-width="12" opacity=".48" fill="none"/>
      <path d="M-70 5 Q380 4 840 104" stroke="url(#${id}-tail)" stroke-width="3" fill="none"/>
      <path d="M25 40 Q420 27 835 108 M160 -5 Q540 25 840 100 M220 63 Q560 54 828 111" stroke="url(#${id}-tail)" stroke-width="1" fill="none"/>
      <path d="M655 65 Q759 84 840 104" stroke="#ffe4c6" stroke-width="2" fill="none"/>
      <ellipse cx="840" cy="104" rx="42" ry="27" fill="url(#${id}-core)"/>
      <ellipse cx="841" cy="104" rx="10" ry="4.5" transform="rotate(12 841 104)" fill="#fff4d8"/>
      <path d="M841 83V125 M817 104H865" stroke="#ffe2c8" stroke-width=".8" opacity=".65"/>
      <circle cx="746" cy="89" r="1.6" fill="#ffb398"/><circle cx="694" cy="91" r="1" fill="#ff6570"/>
      <circle cx="615" cy="69" r="1" fill="#ff5365"/><circle cx="784" cy="110" r="1.1" fill="#ff9d82"/>
    </g>
  </svg>`;
}


// A continuous orbit around the portrait field, separate from the portrait alpha.
export function redCometOrbit(){
  const track='M500 34 C730 34 940 95 940 200 C940 305 730 366 500 366 C270 366 60 305 60 200 C60 95 270 34 500 34Z';
  return `<svg class="author-comet-orbit" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path class="comet-orbit-haze" d="${track}" pathLength="100"/>
    <path class="comet-orbit-tail" d="${track}" pathLength="100"/>
    <path class="comet-orbit-core" d="${track}" pathLength="100"/>
  </svg>`;
}
