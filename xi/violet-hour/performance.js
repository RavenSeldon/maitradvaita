import {beat as stride,rush} from './step.js'
// A single eight-second take. The gaze lands before the head, and weight
// and cloth arrive after it. All channels depend on sample time alone.
const ramp=(x,a,b)=>{const f=Math.max(0,Math.min(1,(x-a)/(b-a)));return f*f*(3-2*f)}
const pulse=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))
const bell=(x,w)=>Math.exp(-((x/w)**2))
export function performanceAt(time,role,hib,action=0,yaw=-.19){
 const t=((time%8)+8)%8
 const beat=(a,b,c,d)=>pulse(t,a,b,c,d)
 const blinkAt=x=>beat(x-.077,x,x+.022,x+.154)
 const breath=Math.sin(t*Math.PI/2-.4)*.76+.24*Math.sin(t*Math.PI*.75)
 const step=stride(t),{u,sign,gather,drive,wind}=step
 const regard=beat(.29,.49,1.22,1.84)
 const scan=sign*pulse(u,-.8,-.702,-.04,.216)
 const shift=sign*pulse(u,-.718,-.42,.04,.42)
 const reach=beat(3.015,3.76,4.325,4.77)
 const elbow=beat(3.085,3.77,4.21,4.66)
 const hand=beat(3.25,3.9,4.19,4.55)
 const meet=beat(6.08,6.53,7.23,7.95)
 const smile=.12+.27*regard+.28*reach+.57*meet
 const focus=.06+.83*pulse(u,-.54,-.17,.16,.535)
 const blink=Math.max(blinkAt(.975),blinkAt(3.135),blinkAt(5.90),.83*blinkAt(7.39))
 const home=Math.max(-.2,Math.min(.2,-.74*Math.sin(yaw+.097*regard-.092*meet)))
 const gaze=home*(1-gather)*(1-reach)+.3*scan-.14*shift+.11*reach-.034*meet
 const down=.69*reach-.1*regard+.19*gather-.12*meet
 return {step,smile,focus,blink,gaze,down,breath,reach,elbow,hand,lean:.45*reach,
  turn:regard*.56-.55*meet+.5*reach,dip:.27*meet,lift:.42*regard+.17*reach+.26*meet,
  part:.058+.028*breath+.1*regard+.21*drive+.30*meet,
  tilt:.038*regard-.04*reach-.065*meet,nod:-.041*regard+.044*bell(t-6.54,.25),
  sway:.034*regard-.32*wind+.048*meet}
}
export function gesture(p,chest,head,arms,rig,legs){
 const {breath,turn,lean,tilt,dip,nod,reach,elbow,hand}=p
 rig.position.y=0
 chest.rotation.set(.042*lean+.013*dip-.009*breath,-.086+.053*turn-.068*reach,-.019+.013*turn+.016*reach)
 head.rotation.set(.014+.096*dip+.212*lean-.046*turn+nod-.005*breath+.024*p.focus,
  .09+.125*turn+.064*reach-.028*dip,tilt+.016)
 for(const [i,arm] of arms.entries()){
  const side=i?1:-1
  arm.shoulder.position.y=.405+.005*breath+.013*(i?reach:-lean*.32)
  arm.shoulder.rotation.set(.062-.02*breath-(i?.609*reach:-.08*lean),i?-.213*reach:0,side*(.146+.02*breath+(i?.136*reach:.022*dip)))
  arm.elbow.rotation.set(-.22-(i?.99*elbow:.093*lean),0,i?-.094+.10*elbow:.018)
  arm.hand.rotation.set(-.05+(i?.527*hand:0),i?-1.18+1.49*hand:1.18,i?-.366*hand:0)
 }
 for(const f of chest.children)if(f.userData.train)f.rotation.set(.05*lean+.02*breath,0,f.userData.train*.029*lean)
 head.userData.express(p)
 for(const end of chest.getObjectByName('scarf tail').children){
  const s=end.userData.trail
  if(s)end.rotation.set(.055+breath*.018+lean*.067,0,.019*breath+.5*p.sway+s*.025*lean)
 }
 rush(p,chest,head,arms,rig,legs)
}

// Portrait take. Gaze shifts lead the brow and head by a few frames. All
// envelopes decay before the loop closes, including the half smile.
export function portraitAt(time,yaw){
 const t=time%8,b=(...a)=>pulse(t,...a)
 const lean=b(.31,1.43,2.06,3.16),surprise=b(.47,.84,1.24,1.94)
 const look=b(2.3,2.44,3.75,3.95),turn=b(2.43,3.23,3.78,4.92)
 const grin=b(4.15,5.43,6.03,7.75),soft=b(5.63,6.29,6.63,7.66)
 const blink=x=>b(x-.083,x,x+.037,x+.192)
 const breath=Math.sin(t*Math.PI/2-.4)*.76+.24*Math.sin(t*Math.PI*.75)
 const p=performanceAt(0)
 const angle=.42*lean-1.27*turn+.38*grin
 const home=Math.max(-.185,Math.min(.185,-.78*Math.sin(yaw+.18*angle)))
 return {...p,step:{...p.step,t},breath,lean:.22*lean,dip:.29*lean+.35*soft,
  nod:.018*lean-.063*turn-.034*grin+.06*soft,tilt:-.063*lean+.044*turn+.087*grin,
  turn:angle,sway:.04*angle,blink:Math.max(blink(2.068),blink(4.015),blink(6.615)),
  gaze:home-.28*look+.032*surprise-.038*soft,
  down:-.19*lean+.29*look+.15*soft+.03*breath,
  lift:.12+.64*surprise+.26*look+.28*grin-.21*soft,focus:.06+.16*turn,
  smile:.16+.24*lean-.14*surprise+.55*grin+.083*soft,
  part:.053+.026*breath+.234*surprise+.082*look+.38*grin-.15*soft}
}
