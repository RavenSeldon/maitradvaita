// One round, two footfalls. A tap consumes exactly one approach, including
// an early tap. Feed the same scene clock to the cue and the scoring rule.
export const targets=[2.62,5.39]
export function grade(t,i){
 const delta=Math.round((t-targets[i])*1000)
 const a=Math.abs(delta)
 const points=a<=55?100:a<=155?70:0
 return {delta,points,text:points===100?'Perfect':points?'In step':delta<0?'Early':'Late'}
}
export function trial(start,stop){
 const $=id=>document.getElementById(id)
 const panel=$('trial'),tap=$('tap'),label=$('call'),tick=$('tick'),score=$('score')
 let running=false,marks=[],last=0,round=0,best=0,time=0
 function display(){
  score.textContent=round+' / 200'
  if(!running)return
  const i=marks.length
  const due=targets[i]
  if(i===2){
   tick.style.left='100%'
   return
  }
  const show=Math.max(0,Math.min(1,(time-due+1.12)/1.44))
  tick.style.left=100*show+'%'
  if(time>=due-1.12)label.textContent=i?'II  ·  Return':'I  ·  Step'
  panel.classList.toggle('aligned',Math.abs(time-due)<=.155)
 }
 function record(hit){
  marks.push(hit)
  round+=hit.points
  last=time
  label.textContent=hit.text+(hit.delta==null?'':'  ·  '+(hit.delta>0?'+':'')+hit.delta+' ms')
  panel.classList.remove('aligned')
  display()
 }
 function reset(){
  running=false;panel.hidden=true;$('begin').hidden=false
  document.body.classList.remove('round')
 }
 function begin(){
  marks=[];round=0;last=-2;time=0;running=true
  $('begin').hidden=true;panel.hidden=false
  document.body.classList.add('round')
  label.textContent='Tap as the diamond meets gold'
  tap.textContent='Tap  ·  Space'
  display();tap.focus({preventScroll:true});start()
 }
 function update(t){
  if(!running)return 0
  time=t
  if(t>targets[marks.length]+.32)record({text:'Miss',points:0})
  display()
  if(t>=6.55){
   best=Math.max(best,round)
   running=false
   tap.textContent='Retry'
   label.textContent=(round===200?'Perfect pair':'Best  '+best)+'  ·  '+marks.map(m=>m.text).join(' / ')
   stop()
  }
  return marks.at(-1)?.points?Math.max(0,1-(t-last)/.67):0
 }
 function hit(){
  if(!running){begin();return}
  if(marks.length===2||time<targets[marks.length]-1.12)return
  record(grade(time,marks.length))
 }
 $('begin').onclick=begin
 $('quit').onclick=()=>{reset();stop()}
 tap.onclick=hit
 window.addEventListener('keydown',e=>{
  if(panel.hidden)return
  if(e.key==='Escape'){$('quit').click();return}
  if(e.code==='Space'&&e.target!==$('quit')){
   e.stopImmediatePropagation();e.preventDefault()
   if(!e.repeat)hit()
  }
 },true)
 return {update,reset,active:()=>!panel.hidden}
}
