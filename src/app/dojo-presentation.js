// Interpolate presentation between fixed combat ticks. Authoritative state is never
// written here; input, damage, timing and the HUD still use the actual bout.
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=n=>Math.max(0,Math.min(1,Number.isFinite(n)?n:1));
const countdown=(a,b,t)=>b<=a?mix(a,b,t):b;
export function createDojoPresentation(){
  let previous=null,lastTime=null,lastRound=null;
  return {
    reset(){previous=null;lastTime=null;lastRound=null;},
    capture(s){previous={...s,player:{...s.player},enemy:{...s.enemy}};},
    sample(s,alpha=1){
      const continuous=previous&&previous.phase==='playing'&&s.phase==='playing'&&!s.stepped
        &&previous.round===s.round&&previous.time<s.time;
      let time=continuous?mix(previous.time,s.time,clamp(alpha)):s.time;
      // An input may have painted contact immediately. Do not rewind the rig on
      // the next interpolated frame; wait for its next simulation interval.
      if(lastRound===s.round&&lastTime!==null&&s.time>=lastTime)time=Math.max(time,lastTime);
      lastTime=time;lastRound=s.round;
      if(!continuous||time>=s.time)return s;
      const t=clamp((time-previous.time)/(s.time-previous.time));
      const player={...s.player},enemy={...s.enemy};
      for(const key of ['x','y']){
        player[key]=mix(previous.player[key],player[key],t);
        enemy[key]=mix(previous.enemy[key],enemy[key],t);
      }
      player.face=previous.player.face+Math.atan2(Math.sin(player.face-previous.player.face),Math.cos(player.face-previous.player.face))*t;
      for(const key of ['dodge','cooldown','hurt','slash','exposed','laughCooldown','release'])player[key]=countdown(previous.player[key],player[key],t);
      enemy.flash=countdown(previous.enemy.flash,enemy.flash,t);
      if(enemy.phase===previous.enemy.phase)enemy.timer=countdown(previous.enemy.timer,enemy.timer,t);
      return {...s,time,player,enemy};
    }
  };
}
