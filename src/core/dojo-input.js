import {act,vowFor} from './dojo.js';

// One deliberate follow-up near the end of recovery, never a combo macro.
export const DOJO_INPUT_WINDOW=.10;
export function createDojoInput(){
  let queued=null;
  return {
    get queuedAction(){return queued?.action||null;},
    clear(){queued=null;},
    request(s,action,direction={}){
      queued=null;
      if(act(s,action,direction))return 'performed';
      if(s.phase!=='playing'||s.stepped||s.transition>0||s.player.exposed>0||!['strike','dodge'].includes(action))return 'ignored';
      const p=s.player,v=vowFor(s.vow),remaining=Math.max(p.cooldown,p.dodge);
      const cost=action==='strike'?15:v.dodge;
      if(remaining<=0||remaining>DOJO_INPUT_WINDOW||cost===null||p.breath<cost||(action==='strike'&&s.vow==='echo'&&!p.token))return 'ignored';
      queued={action,direction:{x:Number(direction.x)||0,y:Number(direction.y)||0},round:s.round,expires:s.time+DOJO_INPUT_WINDOW+1/60};
      return 'queued';
    },
    flush(s){
      if(!queued)return false;
      if(s.phase!=='playing'||s.stepped||s.transition>0||s.round!==queued.round||s.time>queued.expires){queued=null;return false;}
      if(s.player.cooldown>0||s.player.dodge>0)return false;
      const intent=queued;queued=null;
      return act(s,intent.action,intent.direction);
    }
  };
}
