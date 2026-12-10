// Original 94 BPM synthesis. No samples, artist recordings, network or saved preference.
export function createDojoSound({createContext=()=>new (window.AudioContext||window.webkitAudioContext)(),onError=()=>{}}={}) {
  let context=null,master=null,noise=null,enabled=false,active=false,timer=null,next=0,beat=0,dead=false,epoch=0;
  const nodes=new Set();
  function stop(){clearInterval(timer);timer=null;for(const n of nodes){try{n.stop();}catch{}}nodes.clear();if(master&&context)master.gain.setValueAtTime(0,context.currentTime);}
  function attach(source,volume,at,duration){
    const g=context.createGain();g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(volume,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+duration);
    source.connect(g);g.connect(master);nodes.add(source);source.onended=()=>{nodes.delete(source);source.disconnect();g.disconnect();};source.start(at);source.stop(at+duration+.02);return source;
  }
  function tone(hz,at,duration,volume,slide=hz){const o=context.createOscillator();o.type='sine';o.frequency.setValueAtTime(hz,at);o.frequency.exponentialRampToValueAtTime(slide,at+duration);attach(o,volume,at,duration);}
  function hiss(at,duration,volume,frequency){const source=context.createBufferSource(),filter=context.createBiquadFilter();source.buffer=noise;filter.type='highpass';filter.frequency.value=frequency;source.connect(filter);const g=context.createGain();g.gain.setValueAtTime(volume,at);g.gain.exponentialRampToValueAtTime(.0001,at+duration);filter.connect(g);g.connect(master);nodes.add(source);source.onended=()=>{nodes.delete(source);source.disconnect();filter.disconnect();g.disconnect();};source.start(at);source.stop(at+duration);}
  function schedule(){
    if(!enabled||!active||dead)return;
    const now=context.currentTime;if(next<now-.1)next=now+.03;
    while(next<now+.12){
      const step=beat%16;
      if([0,6,8,14].includes(step)){tone(115,next,.16,.4,43);tone(step<8?55:65.406,next,.42,.16);}
      if(step===4||step===12){hiss(next,.11,.15,1300);tone(185,next,.08,.09,125);}
      if([2,3,6,10,11,14,15].includes(step))hiss(next,.035,step%2?.025:.045,6500);
      if(step===0){const chord=beat%32===0?[146.832,174.614,220]:[130.812,164.814,196];for(const hz of chord)tone(hz,next,1.7,.025);}
      beat++;next+=60/94/2;
    }
  }
  async function setEnabled(value){
    const token=++epoch;enabled=!!value;
    if(!enabled){stop();return false;}
    try{
      if(!context){context=createContext();master=context.createGain();master.gain.value=0;master.connect(context.destination);noise=context.createBuffer(1,Math.ceil(context.sampleRate*.2),context.sampleRate);const d=noise.getChannelData(0);let seed=37;for(let i=0;i<d.length;i++){seed=(seed*16807)%2147483647;d[i]=seed/1073741824-1;}}
      await context.resume();if(dead||token!==epoch||!enabled)return false;
      sync(active);return true;
    }catch{enabled=false;stop();onError();return false;}
  }
  function sync(playing){
    active=!!playing;
    if(!active||!enabled||!context||dead){stop();return;}
    if(timer!==null)return;
    master.gain.setValueAtTime(.25,context.currentTime);next=context.currentTime+.035;beat=0;schedule();timer=setInterval(schedule,25);
  }
  function cue(kind){
    if(!enabled||!active||!context||dead)return;
    const at=context.currentTime+.005;
    if(kind==='release'){tone(65.406,at,.55,.24);tone(523.25,at,.24,.10,261.625);hiss(at,.12,.12,1700);}
    else if(kind==='parry'){tone(880,at,.16,.13);tone(1320,at+.035,.1,.06);}
    else if(kind==='hit'){tone(145,at,.1,.2,50);hiss(at,.035,.08,2000);}
    else if(kind==='hurt')tone(90,at,.18,.15,38);
  }
  return {setEnabled,sync,cue,get enabled(){return enabled;},destroy(){dead=true;enabled=false;epoch++;stop();context?.close().catch(()=>{});}};
}
