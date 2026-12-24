// Twelve hours, each drawn as two crossed petals around one star.
export function dial(T,size=1536){
 const tau=2*Math.PI
 const shell=document.createElement('canvas');shell.width=shell.height=size
 const c=shell.getContext('2d')
 c.scale(size/1536,size/1536)
 c.translate(768,768)
 c.strokeStyle='#fff2ca';c.lineWidth=2
 c.shadowColor='#cd8aff';c.shadowBlur=12*size/1536
 function stroke(r,w,a){
  c.globalAlpha=a;c.lineWidth=Math.max(w,1536/size);c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
 }
 for(const r of [405,419,529,537,617,638,647])stroke(r,r===537?5:2,r===405?.51:.9)
 for(let i=0;i<120;i++){
  c.rotate(tau/120)
  c.fillStyle=i%5?'#d4ccff':'#fff9d8'
  c.fillRect(-2,-637,4,i%5?12:24)
  if(i%10)continue
  c.lineWidth=2.8
  for(const s of [-1,1]){
   c.beginPath();c.moveTo(0,-694)
   c.bezierCurveTo(s*94,-542,s*144,-546,0,-430)
   c.bezierCurveTo(-s*72,-490,-s*54,-532,0,-602)
   c.stroke()
  }
  c.beginPath();c.moveTo(0,-663);c.lineTo(-13,-569);c.lineTo(0,-478);c.lineTo(13,-569);c.closePath();c.fill()
  c.save();c.translate(0,-571);stroke(33,3,.89);stroke(40,1,.8);c.restore()
  c.beginPath();c.moveTo(0,-531);c.bezierCurveTo(-213,-572,-198,-326,0,-311);c.stroke()
 }
 const texture=new T.CanvasTexture(shell);texture.colorSpace=T.SRGBColorSpace
 const o=new T.Mesh(new T.PlaneGeometry(2.57,2.57),new T.MeshBasicMaterial({map:texture,transparent:true,blending:T.AdditiveBlending,toneMapped:false,depthWrite:false}))
 return o
}

// A single pooled landing mark per city, drawn only for the third step.
// Use simulation time so the mark freezes when play is paused.
export function landingDial(T,scene,reduced){
 let mark
 return (age,x,y,z)=>{
  if(reduced || age<0 || age>=.6){
   if(mark)mark.visible=false
   return
  }
  if(!mark){
   mark=dial(T,384)
   mark.name='Violet Hour · third step'
   scene.add(mark)
  }
  const f=age/.6
  mark.visible=true
  mark.position.set(x,y+.065,z)
  mark.rotation.set(-Math.PI/2,0,.34*f)
  mark.scale.setScalar(1.16+.95*(1-(1-f)**3))
  mark.material.opacity=.84*(1-f*f)
 }
}
