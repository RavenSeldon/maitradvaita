// Rushi's camera-orbit + perspective-label approach, expressed for Canvas 2D.
// No graph positions or claims are changed by this display projection.
export function projectDepth({x,y,z}, yaw, distance = 4) {
  const c=Math.cos(yaw), s=Math.sin(yaw), depth=-x*s+z*c;
  const scale=distance/(distance+depth);
  return {x:(x*c+z*s)*scale,y:y*scale,z:depth,scale};
}

// A view through a spatial star shell. Nearby points have stronger parallax.
export function projectStar(p, yaw, time) {
  const c=Math.cos(yaw), s=Math.sin(yaw), z=-p.x*s+p.z*c;
  if(z<=.3) return null;
  return {x:(p.x*c+p.z*s-Math.sin(time*.035)*.22)/z,
    y:(p.y-Math.sin(time*.027)*.13)/z,z,scale:1/z};
}

// Keep complete, upright door labels readable as depth brings galaxies together.
// Candidate boundaries follow their neighbours continuously; no grid snapping.
export function placeDepthDoors(doors,width,height,obstacle) {
  const indexed=doors.map((door,order)=>({...door,order}));
  function arrange(sequence){
    let budget=600;
    function search(index,placed,result){
      if(index===sequence.length)return result.sort((a,b)=>a.order-b.order);
      if(--budget<0)return null;
      const door=sequence[index],{w,h}=door;
      const clampX=x=>Math.max(w/2,Math.min(width-w/2,x)),clampY=y=>Math.max(h/2,Math.min(height-h/2,y));
      const xs=[clampX(door.x),w/2,width-w/2],ys=[clampY(door.y),h/2,height-h/2];
      for(const p of placed){xs.push(clampX(p.x-(p.w+w)/2-4),clampX(p.x+(p.w+w)/2+4));ys.push(clampY(p.y-(p.h+h)/2-4),clampY(p.y+(p.h+h)/2+4));}
      const candidates=[];
      for(const x of new Set(xs))for(const y of new Set(ys)){
        if(placed.some(p=>Math.abs(x-p.x)<(w+p.w)/2+2&&Math.abs(y-p.y)<(h+p.h)/2+2))continue;
        candidates.push({...door,x,y,cost:(x-door.x)**2+(y-door.y)**2});
      }
      for(const candidate of candidates.sort((a,b)=>a.cost-b.cost).slice(0,12)){
        const solution=search(index+1,[...placed,candidate],[...result,candidate]);if(solution)return solution;
      }
      return null;
    }
    return search(0,obstacle?[obstacle]:[],[]);
  }
  // Narrow screens can need a different packing order; seven doors bound this work.
  for(const sequence of [indexed,[...indexed].reverse()])for(let shift=0;shift<sequence.length;shift++){
    const result=arrange([...sequence.slice(shift),...sequence.slice(0,shift)]);if(result)return result;
  }
  return indexed;
}
