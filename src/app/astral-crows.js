// Four original generated crow poses, composed as a decorative astral flock.
// CSS sprite positions retain the source artwork; there is no animation loop.
export function astralCrows(region = 'cast') {
  const cast = [
    [6,12,11,17,72,-18],[17,7,25,8,44,12],[29,17,13,42,66,-8],
    [39,5,38,6,28,5],[62,6,66,7,30,-12],[76,12,78,11,42,12],
    [93,13,89,25,72,18],[95,44,90,49,60,-14],[4,60,8,83,52,15],
    [92,70,93,83,58,-8]
  ];
  const sea = [
    [9,12,10,14,60,-12],[23,7,24,8,30,12],[37,17,39,15,34,-4],
    [51,5,54,7,24,16],[65,12,69,12,26,-8],[82,8,85,9,42,7],
    [94,28,92,29,48,-12],[6,44,8,44,44,18],[15,85,12,83,58,-8],
    [32,93,32,91,34,7],[73,91,74,90,42,-15],[91,73,92,76,66,10]
  ];
  return `<div class="astral-crows astral-crows-${region}" aria-hidden="true">${(region === 'sea' ? sea : cast).map(([x,y,mx,my,w,angle],i) => `<i class="astral-crow crow-pose-${i%4}" style="--crow-x:${x}%;--crow-y:${y}%;--crow-mx:${mx}%;--crow-my:${my}%;--crow-width:${w}px;--crow-angle:${angle}deg;--crow-opacity:${i%3===0?'.95':'.7'}"></i>`).join('')}</div>`;
}
