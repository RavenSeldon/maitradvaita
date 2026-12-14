// Original folded-light study. Decorative geometry, not a CANON symbol or borrowed artwork.
export function innerSculpture() {
  const ribs=Array.from({length:27},(_,i)=>{
    const t=i/26,angle=-54+t*108;
    return `<path d="M 180 45 C 337 56 330 259 180 295 C 83 273 109 108 180 45 Z" transform="rotate(${angle} 180 170) scale(${.66+t*.34} 1)" opacity="${.3+t*.65}"/>`;
  }).join('');
  return `<div class="inner-sculpture" aria-hidden="true"><svg viewBox="0 0 360 340" fill="none" focusable="false"><defs><linearGradient id="inner-silver" x1="50" y1="40" x2="300" y2="290" gradientUnits="userSpaceOnUse"><stop stop-color="#f3ded6"/><stop offset=".23" stop-color="#665568"/><stop offset=".44" stop-color="#e7f1f2"/><stop offset=".56" stop-color="#5e6474"/><stop offset=".8" stop-color="#dda8ac"/><stop offset="1" stop-color="#3c1b30"/></linearGradient></defs><ellipse cx="180" cy="310" rx="87" ry="8" stroke="#e0b5c5" opacity=".13"/><g stroke="url(#inner-silver)" stroke-width="1.2">${ribs}</g><path d="M180 115 C208 146 208 195 180 226 C152 195 152 146 180 115Z" fill="#12040b" stroke="#b3546d" stroke-width=".8"/><path d="M180 131 Q196 171 180 210 Q165 171 180 131" stroke="#f4b0b9" stroke-width="1.5"/><circle cx="180" cy="171" r="3" fill="#fff0df"/></svg><span>01 / FOLDED LIGHT</span></div>`;
}
