// Four original generated crow poses, composed as a decorative astral flock.
// CSS sprite positions retain the source artwork; there is no animation loop.
export function astralCrows() {
  const cast = [
    [6,12,11,17,72,-18],[17,7,25,8,44,12],[29,17,13,42,66,-8],
    [39,5,38,6,28,5],[62,6,66,7,30,-12],[76,12,78,11,42,12],
    [93,13,89,25,72,18],[95,44,90,49,60,-14],[4,60,8,83,52,15],
    [92,70,93,83,58,-8]
  ];
  const distant = [
    [11,29,4,30,24,-9],[23,31,20,27,20,14],[35,8,31,9,18,-5],
    [46,5,46,5,18,12],[56,9,59,7,20,-9],[68,27,77,31,22,9],
    [84,31,96,36,22,-8],[10,82,19,89,20,6],[26,87,28,95,18,-12],
    [71,86,76,93,20,8],[83,89,83,85,18,-16],[98,64,97,65,20,11]
  ];
  return `<div class="astral-crows astral-crows-cast" aria-hidden="true">${[...cast, ...distant].map(([x,y,mx,my,w,angle],i) => `<i class="astral-crow crow-pose-${i%4}" style="--crow-x:${x}%;--crow-y:${y}%;--crow-mx:${mx}%;--crow-my:${my}%;--crow-width:${w}px;--crow-angle:${angle}deg;--crow-opacity:${i%3===0?'.95':'.7'}"></i>`).join('')}</div>`;
}
