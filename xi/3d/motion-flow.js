// Shared presentation only. The caller's simulation clock owns every transition.
// Shortest-angle velocity avoids a false flourish when a heading crosses ±π.
export function createTurnFlow() {
  let previous=null,heading=0,turn=0;
  return ({time,yaw=0,reduced=false})=>{
    if(previous===null||time<previous||reduced){previous=time;heading=yaw;turn=0;return turn;}
    const elapsed=time-previous;if(elapsed<=0)return turn;
    const delta=Math.atan2(Math.sin(yaw-heading),Math.cos(yaw-heading));
    const target=Math.max(-1,Math.min(1,delta/elapsed/4));
    turn+=(target-turn)*(1-Math.exp(-Math.min(.1,elapsed)*10));
    previous=time;heading=yaw;return turn;
  };
}
