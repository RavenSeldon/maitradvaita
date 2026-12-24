// A painted indigo sky behind a fine openwork lotus. Sized to the height
// of the head rather than the window width, even on narrow portrait screens.
export function portraitLight(stage,scene){
 const glass=document.createElement('canvas')
 glass.id='lotus';glass.width=2850;glass.height=1500
 glass.setAttribute('aria-hidden','true')
 stage.insertBefore(glass,document.getElementById('model'))
 const c=glass.getContext('2d')
 c.scale(1.5,1.5);c.translate(950,480)
 let seed=874
 const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function wash(x,y,r,colors){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 c.fillStyle='#0e1024';c.fillRect(-950,-480,1900,1000)
 wash(-178,-70,700,['#41376e','#222a50','#0e102400'])
 wash(160,-96,470,['#e8a279','#885260','#46345788','#120e2400'])
 wash(-219,95,280,['#506fb6','#32467388','#16224500'])
 for(let i=0;i<220;i++){
  const x=(R()-.5)*1600,y=R()*900-430,r=42+R()*140
  wash(x,y,r,[R()<.45?'#6a8cca0f':'#cc858d0c','#22224000'])
 }
 for(const side of [-1,1]){
  for(let i=0;i<68;i++){
   const x=side*(180+R()*560),y=(R()+R()-1)*464+151,r=R()**3*48+4
   const tint=R()>.32?'#efb379':'#aea9ff'
   wash(x,y,r,[tint+'26',tint+'2a',tint+'00'])
   wash(x,y,2.2*r,[tint+'12',tint+'00'])
  }
 }
 const arc=(r,w,col)=>{
  c.strokeStyle=col;c.lineWidth=w
  c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
 }
 c.save()
 c.translate(0,-7)
 c.shadowColor='#ffe2a3';c.shadowBlur=6
 for(const [r,w,a] of [[322,1,'80'],[327,.6,'60'],[355,.84,'67'],[371,.6,'3a']])arc(r,w,'#ffc98b'+a)
 for(let j=0;j<24;j++){
  c.rotate(Math.PI/12)
  c.save()
  c.strokeStyle='#f7c7856b';c.lineWidth=.75
  c.beginPath();c.moveTo(0,-310)
  c.bezierCurveTo(-19,-328,-15,-341,0,-358)
  c.bezierCurveTo(15,-341,19,-328,0,-310);c.stroke()
  c.strokeStyle='#ffdaa063';c.lineWidth=.87
  c.beginPath();c.moveTo(0,-317)
  c.bezierCurveTo(-38,-358,-18,-366,0,-399)
  c.bezierCurveTo(18,-366,38,-358,0,-317);c.stroke()
  c.fillStyle='#ffe5a6c4'
  c.beginPath();c.moveTo(0,-363);c.lineTo(-2,-371);c.lineTo(0,-381);c.lineTo(2,-371);c.fill()
  c.restore()
 }
 c.restore()
 wash(0,0,441,['#dda36851','#ffd6784d','#f9ac6333','#ffac5b00'])
 for(let j=0;j<520;j++){
  const x=(R()-.5)*1400,y=R()*870-445,r=.24+R()**4*1.55
  c.fillStyle=R()>.33?'#f7d4959e':'#e7e6fe80';c.beginPath()
  c.arc(x,y,r,0,Math.PI*2);c.fill()
  if(r>1.5)wash(x,y,10*r,['#ffc1894e','#ffc17500'])
 }
 const lamps=scene.children.filter(o=>o.isLight),normal=lamps.map(l=>l.intensity)
 const studio=[1.21,3.98,4.46,3.03,.86]
 const key=lamps[1],pos=key.position.clone()
 let last
 return mix=>{
  const on=mix>.001
  if(mix===last)return
  last=mix;glass.style.opacity=mix
  stage.classList.toggle('portrait',on)
  lamps.forEach((l,i)=>l.intensity=normal[i]+(studio[i]-normal[i])*mix)
  key.position.set(-4.55,4.1,4.4).lerp(pos,1-mix)
 }
}
