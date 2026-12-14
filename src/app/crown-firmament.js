// Quiet celestial engraving behind the two featured portraits; no pixels over faces.
export function crownFirmament() {
  const stars=[[31,54],[15,117],[29,178],[58,211],[142,211],[171,178],[185,117],[169,54]];
  return `<svg class="crown-firmament" viewBox="0 0 200 240" aria-hidden="true" focusable="false">
    <g class="crown-engraving">
      <path d="M53 31A83 99 0 0 0 16 114M16 135a83 99 0 0 0 45 72M147 31a83 99 0 0 1 37 83M184 135a83 99 0 0 1-45 72"/>
      <path class="crown-orbit-inner" d="M40 51A73 91 0 0 0 35 181M160 51a73 91 0 0 1 5 130M71 219q29 10 58 0"/>
      <path d="m31 54-16 63 14 61 29 33m84 0 29-33 14-61-16-63M7 117h9m168 0h9M96 227h8"/>
    </g>
    <g class="crown-satellites">${stars.map(([x,y],i)=>`<g transform="translate(${x} ${y})"><circle class="crown-star-halo" r="${i%3===0?5:3}"/><circle r="${i%3===0?1.5:1}"/>${i%3===0?'<path d="M-4 0H4M0-4V4"/>':''}</g>`).join('')}</g>
    <path class="crown-keystone" d="m100 216 3 4-3 4-3-4Z"/>
  </svg>`;
}
