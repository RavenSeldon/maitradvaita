import * as T from '../vendor/three.min.js'

// Bent acetate with an inset gold liner. The hinges sit just above the pupil.
export function makeFrames(unit){
 const frame=new T.Group()
 frame.name='Raven spectacles'
 unit.add(frame)
 const acetate=new T.MeshStandardMaterial({color:'#1d1822',metalness:.19,roughness:.24})
 const brass=new T.MeshStandardMaterial({color:'#edbd77',metalness:.53,roughness:.29})
 const pad=new T.MeshStandardMaterial({color:'#b77e55',roughness:.46})
 const place=(geo,mat)=>{
  const o=new T.Mesh(geo,mat)
  frame.add(o)
  return o
 }
 const V=(...xyz)=>new T.Vector3(...xyz)
 function wire(path,r,mat,closed=false,n=32){
  const curve=new T.CatmullRomCurve3(path,closed)
  return place(new T.TubeGeometry(curve,n,r,9,closed),mat)
 }
 function bead(x,y,z,a,b,c,mat){
  const o=place(new T.SphereGeometry(1,16,10),mat)
  o.position.set(x,y,z);o.scale.set(a,b,c)
  return o
 }
 const lens=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`varying vec3 reflection;varying vec2 q;
  void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   reflection=reflect(normalize(p.xyz),normalize(normalMatrix*normal));
   q=uv*2.-1.;
   gl_Position=projectionMatrix*p;
  }`,
  fragmentShader:`varying vec3 reflection;varying vec2 q;
   void main(){
    vec3 r=normalize(reflection);
    float edge=smoothstep(.83,1.,length(q));
    float sky=smoothstep(.14,.58,r.y);
    float sweep=exp(-pow(abs(r.x+.38*r.y+.39)*15.,2.));
    float stripe=exp(-pow(abs(r.x+.38*r.y+.45)*41.,2.));
    float lamp=(sweep+.6*stripe)*smoothstep(-.27,.48,r.y);
    float alpha=.016+.055*sky+.045*edge+.117*lamp;
    gl_FragColor=vec4(mix(vec3(.19,.32,.58),vec3(.91,.89,.78),lamp),alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 for(const s of [-1,1]){
  const face=(u,v,d=0)=>{
   const x=40+31.6*u*(1+.083*v),y=-3.3+25.7*v+1.94*u+1.8*u*u
   return V(s*x,y,102.8-9.2*u-3.25*(u*u+v*v)+.034*y+d)
  }
  const rim=(r,d)=>Array.from({length:72},(_,i)=>{
   const a=2*Math.PI*i/72
   return face(r*Math.cos(a),r*Math.sin(a),d)
  })
  wire(rim(1,0),1.87,acetate,true,100)
  wire(rim(.955,1.08),.42,brass,true,100)
  wire(rim(1.012,-1.07),.42,brass,true,100)
  const g=new T.BufferGeometry()
  // Subdivide radially so the reflection follows a continuous lens dome.
  const pos=[],uv=[],idx=[]
  for(let j=0;j<=10;j++)for(let i=0;i<72;i++){
   const a=2*Math.PI*i/72,u=j/10*Math.cos(a),v=j/10*Math.sin(a)
   pos.push(...face(u,v,-.48).toArray());uv.push((u+1)*.5,(v+1)*.5)
   if(j){
    const k=(j-1)*72+i,l=(j-1)*72+(i+1)%72
    idx.push(k,l,l+72,k,l+72,k+72)
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  place(g,lens).renderOrder=4
  const at=(x,y,z)=>V(s*x,y,z)
  wire([at(11,4,109),at(13,-2,104),at(13,-7,96),at(12,-9,92)],.73,brass)
  bead(s*12,-9,92,1.76,4.2,2.8,pad).rotation.z=.27*s
  const lug=face(.93,.37)
  wire([lug,at(77,7,90),at(79,7,86)],2.22,acetate)
  wire([lug.clone().add(V(0,0,1.87)),at(76,7.6,92),at(79,7.3,87)],.78,brass)
  wire([at(79,7,87),at(89,8,55),at(94,9,26),at(97,10,8),at(98,9,-6)],1.21,brass)
  wire([at(94,9,26),at(97,11,9),at(98,9,-6),at(98,4,-17),at(96,-8,-22)],1.97,acetate)
  bead(lug.x,lug.y,lug.z+1.63,1.46,.83,.75,brass)
 }
 wire([V(-12,4.8,108.5),V(-9,6.1,110),V(0,7,111),V(9,6.1,110),V(12,4.8,108.5)],1.17,brass)
 return frame
}
