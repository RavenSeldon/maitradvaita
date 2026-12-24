import {act,vowFor} from './dojo.js';

// One deliberate follow-up near the end of recovery, never a combo macro.
export const DOJO_INPUT_WINDOW=.10;
// The button and keyboard share the same live window. A one-beat
// action must be possible on this beat, never deferred.
export function canRequestRelease(s){
  const p=s.player;
  return s.phase==='playing'&&s.transition<=0&&p.exposed<=0&&p.charge>=3&&p.breath>=30
    &&Math.max(p.cooldown,p.dodge)<=(s.stepped?0:DOJO_INPUT_WINDOW);
}
export function createDojoInput(){
  let queued=null;
  return {
    get queuedAction(){return queued?.action||null;},
    clear(){queued=null;},
    cancelGuard(){if(queued?.action==='guard')queued=null;},
    request(s,action,direction={},held=false){
      queued=null;
      if(act(s,action,direction))return 'performed';
      if(s.phase!=='playing'||s.stepped||s.transition>0||s.player.exposed>0)return 'ignored';
      const p=s.player;
      // A deliberate held Guard can catch the tail of a dodge. Unlike a strike,
      // it can start during ordinary recovery; release cancels it before landing.
      if(action==='guard'&&held&&p.dodge>0&&p.dodge<=DOJO_INPUT_WINDOW){
        queued={action,round:s.round,expires:s.time+DOJO_INPUT_WINDOW+1/60};return 'queued';
      }
      if(action==='release'){
        if(!canRequestRelease(s))return 'ignored';
        queued={action,direction:{x:0,y:0},round:s.round,expires:s.time+DOJO_INPUT_WINDOW+1/60};
        return 'queued';
      }
      if(!['strike','dodge'].includes(action))return 'ignored';
      const v=vowFor(s.vow),remaining=Math.max(p.cooldown,p.dodge);
      const cost=action==='strike'?15:v.dodge;
      if(remaining<=0||remaining>DOJO_INPUT_WINDOW||cost===null||p.breath<cost||(action==='strike'&&s.vow==='echo'&&!p.token))return 'ignored';
      queued={action,direction:{x:Number(direction.x)||0,y:Number(direction.y)||0},round:s.round,expires:s.time+DOJO_INPUT_WINDOW+1/60};
      return 'queued';
    },
    flush(s){
      if(!queued)return false;
      if(s.phase!=='playing'||s.stepped||s.transition>0||s.round!==queued.round||s.time>queued.expires){queued=null;return false;}
      if(s.player.dodge>0||(queued.action!=='guard'&&s.player.cooldown>0))return false;
      const intent=queued;queued=null;
      return act(s,intent.action,intent.direction);
    }
  };
}
